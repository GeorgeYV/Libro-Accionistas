/*
 * Completa con 0 inicial las cédulas de 9 dígitos de accionistas persona natural (norma: 10 dígitos).
 * La identificación es el id del accionista: se crea el accionista (y su ficha y cónyuge) con el id nuevo, se mueve todo lo
 * que apunta al id anterior y, al final, se borra el registro anterior.
 *
 *   node scripts/completar-cedulas.js            -> SIMULACIÓN: muestra qué cambiaría
 *   node scripts/completar-cedulas.js --aplicar  -> respalda los registros afectados y migra
 *
 * Usa el entorno de src/aws-exports.js (el que indique amplify/.config/local-env-info.json).
 */
const fs = require('fs');
const path = require('path');
const https = require('https');

const RAIZ = path.join(__dirname, '..');
const SISTEMA = ['createdAt', 'updatedAt', '__typename', '_version', '_deleted', '_lastChangedAt'];
const sinSistema = (r) => Object.fromEntries(Object.entries(r).filter(([k]) => !SISTEMA.includes(k)));
// Referencias al id del accionista: tabla -> campos.
const REFERENCIAS = {
  Titulo: ['tit_accionista_id'],
  AccionistaOperacion: ['acc_ope_accionista_id'],
  DividendosTitulos: ['div_tit_accionista_id'],
  AccionistasxJunta: ['accionistaID', 'identificacion'],
  TituloxJunta: ['accionistaID'],
  Certificado: ['cer_accionista_id'],
  Heredero: ['her_id_accionisa', 'her_identificacion'],
};
// Tablas cuyo id es el del accionista (se recrean con el id nuevo).
const MISMO_ID = ['PersonaNatural', 'Conyuge'];

// Cédula ecuatoriana: provincia 01–24 (o 30), tercer dígito < 6 y dígito verificador módulo 10.
function cedulaValida(c) {
  if (!/^\d{10}$/.test(c)) return false;
  const prov = Number(c.slice(0, 2));
  if (!((prov >= 1 && prov <= 24) || prov === 30) || Number(c[2]) >= 6) return false;
  const suma = [...c.slice(0, 9)].reduce((s, d, i) => { let v = Number(d) * (i % 2 === 0 ? 2 : 1); if (v > 9) v -= 9; return s + v; }, 0);
  return (10 - (suma % 10)) % 10 === Number(c[9]);
}

/**
 * datos: { Accionista, PersonaNatural, Conyuge, Asamblea, ...REFERENCIAS } (filas completas).
 * Devuelve { objetivos: [{anterior, nuevo, valida}], crear: [{tabla, input}], actualizar: [{tabla, id, cambios}],
 *            borrar: [{tabla, id}], problemas: [texto] }.
 */
function planMigracion(datos) {
  const ids = new Set(datos.Accionista.map((a) => a.id));
  const problemas = [];
  const objetivos = datos.Accionista
    .filter((a) => a.acc_tipo_persona === 0 && Number(a.acc_tipo_identificacion) === 0 && /^\d{9}$/.test(a.id))
    .map((a) => ({ anterior: a.id, nuevo: `0${a.id}`, fila: a }))
    .filter((o) => {
      if (!ids.has(o.nuevo)) return true;
      problemas.push(`${o.anterior}: ya existe un accionista con la identificación ${o.nuevo}; no se migra.`);
      return false;
    });
  const mapa = new Map(objetivos.map((o) => [o.anterior, o.nuevo]));
  const crear = [];
  const borrar = [];
  objetivos.forEach((o) => {
    crear.push({ tabla: 'Accionista', input: { ...sinSistema(o.fila), id: o.nuevo, acc_identificacion: o.nuevo } });
    MISMO_ID.forEach((tabla) => (datos[tabla] || []).filter((r) => r.id === o.anterior)
      .forEach((r) => crear.push({ tabla, input: { ...sinSistema(r), id: o.nuevo } })));
  });
  objetivos.forEach((o) => {
    borrar.push({ tabla: 'Accionista', id: o.anterior });
    MISMO_ID.forEach((tabla) => (datos[tabla] || []).filter((r) => r.id === o.anterior).forEach(() => borrar.push({ tabla, id: o.anterior })));
  });
  const actualizar = [];
  Object.entries(REFERENCIAS).forEach(([tabla, campos]) => (datos[tabla] || []).forEach((r) => {
    const cambios = {};
    campos.forEach((c) => { if (mapa.has(r[c])) cambios[c] = mapa.get(r[c]); });
    if (Object.keys(cambios).length) actualizar.push({ tabla, id: r.id, cambios });
  }));
  (datos.Asamblea || []).forEach((a) => {
    let lista;
    try { lista = JSON.parse(a.dividendoBeneficiarios || 'null'); } catch (e) { return; }
    if (!Array.isArray(lista) || !lista.some((i) => mapa.has(String(i)))) return;
    actualizar.push({ tabla: 'Asamblea', id: a.id, cambios: { dividendoBeneficiarios: JSON.stringify(lista.map((i) => mapa.get(String(i)) || i)) } });
  });
  return { objetivos: objetivos.map((o) => ({ anterior: o.anterior, nuevo: o.nuevo, valida: cedulaValida(o.nuevo) })), crear, actualizar, borrar, problemas };
}

module.exports = { planMigracion, cedulaValida };

// ---- Ejecución ---------------------------------------------------------------------------------
if (require.main === module) {
  const APLICAR = process.argv.includes('--aplicar');
  const env = JSON.parse(fs.readFileSync(path.join(RAIZ, 'amplify/.config/local-env-info.json'), 'utf8')).envName;
  const exportsTxt = fs.readFileSync(path.join(RAIZ, 'src/aws-exports.js'), 'utf8');
  const leer = (clave) => (new RegExp(`"${clave}":\\s*"([^"]+)"`).exec(exportsTxt) || [])[1];
  const ENDPOINT = leer('aws_appsync_graphqlEndpoint');
  const API_KEY = leer('aws_appsync_apiKey');

  const gql = (query, variables) => new Promise((resolve, reject) => {
    const body = JSON.stringify({ query, variables });
    const req = https.request(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-api-key': API_KEY, 'Content-Length': Buffer.byteLength(body) },
    }, (res) => {
      let datos = '';
      res.on('data', (x) => { datos += x; });
      res.on('end', () => {
        try {
          const j = JSON.parse(datos);
          if (j.errors) reject(new Error(JSON.stringify(j.errors).slice(0, 400))); else resolve(j.data);
        } catch (e) { reject(new Error(`Respuesta inválida del API: ${datos.slice(0, 200)}`)); }
      });
    });
    req.on('error', reject);
    req.write(body);
    req.end();
  });
  const base = (x) => (x.kind === 'NON_NULL' || x.kind === 'LIST' ? base(x.ofType) : x);
  let tipos = null;
  const camposDe = (tabla) => tipos.get(tabla).fields.filter((f) => ['SCALAR', 'ENUM'].includes(base(f.type).kind)).map((f) => f.name);
  const listar = async (tabla) => {
    const campo = `list${tabla}${tabla.endsWith("s") ? "" : "s"}`;
    const filas = [];
    let token = null;
    do {
      const d = await gql(`query($t: String) { ${campo}(limit: 1000, nextToken: $t) { items { ${camposDe(tabla).join(' ')} } nextToken } }`, { t: token });
      filas.push(...d[campo].items.filter(Boolean));
      token = d[campo].nextToken;
    } while (token);
    return filas;
  };
  const enLotes = async (lista, n, fn) => { for (let i = 0; i < lista.length; i += n) await Promise.all(lista.slice(i, i + n).map(fn)); };

  (async () => {
    console.log(`Entorno: ${env} · ${APLICAR ? 'APLICAR' : 'SIMULACIÓN'}\n`);
    const intro = (await gql('{ __schema { types { name fields { name type { kind name ofType { kind name ofType { kind name } } } } } } }')).__schema;
    tipos = new Map(intro.types.map((x) => [x.name, x]));
    const tablas = ['Accionista', ...MISMO_ID, 'Asamblea', ...Object.keys(REFERENCIAS)];
    const datos = {};
    for (const tabla of tablas) datos[tabla] = await listar(tabla);
    const plan = planMigracion(datos);

    console.log(`Cédulas de 9 dígitos a completar: ${plan.objetivos.length}`);
    const invalidas = plan.objetivos.filter((o) => !o.valida);
    if (invalidas.length) console.log(`  Con el 0 no es una cédula válida (revisar el documento): ${invalidas.map((o) => o.nuevo).join(', ')}`);
    plan.problemas.forEach((p) => console.log(`  ${p}`));
    const porTabla = (lista) => lista.reduce((m, x) => (m[x.tabla] = (m[x.tabla] || 0) + 1, m), {});
    console.log('Registros a crear:', porTabla(plan.crear));
    console.log('Registros a actualizar:', porTabla(plan.actualizar));
    console.log('Registros a borrar al final:', porTabla(plan.borrar));
    if (!APLICAR || !plan.objetivos.length) { if (!APLICAR) console.log('\nSimulación: no se modificó nada. Ejecute con --aplicar.'); return; }

    // Respaldo: registros completos que se borran y valores anteriores de las referencias.
    const ids = new Set(plan.objetivos.map((o) => o.anterior));
    const respaldo = {
      objetivos: plan.objetivos,
      borrados: Object.fromEntries(['Accionista', ...MISMO_ID].map((t) => [t, datos[t].filter((r) => ids.has(r.id))])),
      actualizados: plan.actualizar.map((u) => ({ ...u, antes: Object.fromEntries(Object.keys(u.cambios).map((c) => [c, datos[u.tabla].find((r) => r.id === u.id)[c]])) })),
    };
    const dir = path.join(RAIZ, 'scripts', 'respaldos');
    fs.mkdirSync(dir, { recursive: true });
    const archivo = path.join(dir, `cedulas-${env}-${new Date().toISOString().replace(/[:.]/g, '-')}.json`);
    fs.writeFileSync(archivo, JSON.stringify(respaldo, null, 1));
    console.log(`\nRespaldo: ${path.relative(RAIZ, archivo)}`);

    // Orden: crear lo nuevo, mover las referencias y recién entonces borrar lo anterior.
    for (const c of plan.crear) await gql(`mutation($input: Create${c.tabla}Input!) { create${c.tabla}(input: $input) { id } }`, { input: c.input });
    console.log(`Creados: ${plan.crear.length}`);
    await enLotes(plan.actualizar, 20, (u) => gql(`mutation($input: Update${u.tabla}Input!) { update${u.tabla}(input: $input) { id } }`, { input: { id: u.id, ...u.cambios } }));
    console.log(`Actualizados: ${plan.actualizar.length}`);
    for (const b of plan.borrar) await gql(`mutation($input: Delete${b.tabla}Input!) { delete${b.tabla}(input: $input) { id } }`, { input: { id: b.id } });
    console.log(`Borrados: ${plan.borrar.length}`);
  })().catch((e) => { console.error('Error:', e.message); process.exit(1); });
}
