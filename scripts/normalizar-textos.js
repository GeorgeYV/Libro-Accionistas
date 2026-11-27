/*
 * Normaliza nombres, direcciones y teléfonos guardados (MAYÚSCULAS con tildes y Ñ, codificación reparada, sin símbolos ni
 * espacios sobrantes) con las mismas reglas que los formularios: src/utils/texto.js.
 *
 *   node scripts/normalizar-textos.js                      -> SIMULACIÓN: cuenta cambios por tabla y campo, con ejemplos enmascarados
 *   node scripts/normalizar-textos.js --aplicar            -> respalda cada valor original y actualiza
 *   node scripts/normalizar-textos.js --revertir <archivo> -> vuelve al valor original solo donde no se editó después
 *
 * Usa el entorno de src/aws-exports.js (el que indique amplify/.config/local-env-info.json).
 */
const fs = require('fs');
const path = require('path');
const https = require('https');

const RAIZ = path.join(__dirname, '..');
const TABLAS = ['Accionista', 'PersonaNatural', 'PersonaJuridica', 'Conyuge', 'Heredero', 'AccionistasxJunta'];

// src/utils/texto.js es un módulo ES sin imports: se evalúa quitando los "export".
function cargarTexto() {
  const codigo = fs.readFileSync(path.join(RAIZ, 'src/utils/texto.js'), 'utf8').replace(/^export (const|function)/gm, '$1');
  return new Function(`${codigo}\nreturn { normalizarCampos, CAMPOS_TEXTO };`)(); // eslint-disable-line no-new-func
}
const { normalizarCampos, CAMPOS_TEXTO } = cargarTexto();

// Cambios de una tabla: [{ tabla, id, campo, antes, despues }]. Lanza si un valor no vacío quedaría vacío.
function planCambios(tabla, filas) {
  const cambios = [];
  filas.forEach((fila) => Object.entries(normalizarCampos(fila, CAMPOS_TEXTO[tabla])).forEach(([campo, despues]) => {
    if (!despues) throw new Error(`${tabla} ${fila.id}: ${campo} quedaría vacío; revise la regla antes de aplicar.`);
    cambios.push({ tabla, id: fila.id, campo, antes: fila[campo], despues });
  }));
  return cambios;
}

// Reversión: solo los campos que hoy siguen con el valor que puso la normalización. actuales: Map "Tabla|id" -> fila.
function planReversion(respaldo, actuales) {
  return respaldo
    .filter((c) => { const fila = actuales.get(`${c.tabla}|${c.id}`); return fila && fila[c.campo] === c.despues; })
    .map((c) => ({ tabla: c.tabla, id: c.id, campo: c.campo, valor: c.antes }));
}

// Ejemplo sin datos personales: a-z -> x, A-Z -> X, dígitos -> 9 (se ven mayúsculas, tildes, Ñ y caracteres dañados).
const enmascarar = (v) => String(v).replace(/[a-z]/g, 'x').replace(/[A-Z]/g, 'X').replace(/\d/g, '9').slice(0, 40);

// Caracteres que delatan codificación dañada. Lo que sigue dañado tras normalizar no se escribe: se corrige a mano.
const DANADO = /[ÃÂâÅÆ�]/;
const separarDanados = (cambios) => ({
  aplicables: cambios.filter((c) => !DANADO.test(c.despues)),
  manuales: cambios.filter((c) => DANADO.test(c.despues)),
});

module.exports = { planCambios, planReversion, enmascarar, separarDanados };

// ---- Ejecución ---------------------------------------------------------------------------------
if (require.main === module) {
  const APLICAR = process.argv.includes('--aplicar');
  const REVERTIR = process.argv[process.argv.indexOf('--revertir') + 1];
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
        const j = JSON.parse(datos);
        if (j.errors) reject(new Error(JSON.stringify(j.errors).slice(0, 400))); else resolve(j.data);
      });
    });
    req.on('error', reject);
    req.write(body);
    req.end();
  });
  const listar = async (tabla) => {
    const campo = `list${tabla}s`;
    const filas = [];
    let token = null;
    do {
      const d = await gql(`query($t: String) { ${campo}(limit: 1000, nextToken: $t) { items { id ${Object.keys(CAMPOS_TEXTO[tabla]).join(' ')} } nextToken } }`, { t: token });
      filas.push(...d[campo].items.filter(Boolean));
      token = d[campo].nextToken;
    } while (token);
    return filas;
  };
  const actualizar = async (lista) => {
    // Agrupa por registro: una mutación por fila con todos sus campos.
    const porFila = new Map();
    lista.forEach((c) => {
      const k = `${c.tabla}|${c.id}`;
      if (!porFila.has(k)) porFila.set(k, { tabla: c.tabla, input: { id: c.id } });
      porFila.get(k).input[c.campo] = c.valor !== undefined ? c.valor : c.despues;
    });
    const filas = [...porFila.values()];
    for (let i = 0; i < filas.length; i += 20) {
      await Promise.all(filas.slice(i, i + 20).map(({ tabla, input }) => gql(
        `mutation($input: Update${tabla}Input!) { update${tabla}(input: $input) { id } }`, { input },
      )));
    }
    return filas.length;
  };

  (async () => {
    console.log(`Entorno: ${env} · ${REVERTIR && process.argv.includes('--revertir') ? `REVERTIR ${REVERTIR}` : APLICAR ? 'APLICAR' : 'SIMULACIÓN'}\n`);
    const datos = new Map();
    for (const tabla of TABLAS) datos.set(tabla, await listar(tabla));

    if (process.argv.includes('--revertir')) {
      const respaldo = JSON.parse(fs.readFileSync(REVERTIR, 'utf8'));
      const actuales = new Map([...datos].flatMap(([tabla, filas]) => filas.map((f) => [`${tabla}|${f.id}`, f])));
      const plan = planReversion(respaldo, actuales);
      console.log(`Respaldo: ${respaldo.length} cambios · a revertir: ${plan.length} · editados después (se conservan): ${respaldo.length - plan.length}`);
      console.log(`Registros revertidos: ${await actualizar(plan)}`);
      return;
    }

    const cambios = TABLAS.flatMap((tabla) => planCambios(tabla, datos.get(tabla)));
    const resumen = new Map();
    cambios.forEach((c) => {
      const k = `${c.tabla}.${c.campo}`;
      if (!resumen.has(k)) resumen.set(k, { n: 0, ejemplos: [] });
      const r = resumen.get(k);
      r.n++;
      if (r.ejemplos.length < 3) r.ejemplos.push(`"${enmascarar(c.antes)}" -> "${enmascarar(c.despues)}"`);
    });
    TABLAS.forEach((tabla) => console.log(`${tabla}: ${datos.get(tabla).length} registros`));
    console.log('');
    resumen.forEach((r, k) => console.log(`  ${k.padEnd(38)} ${String(r.n).padStart(5)}   ${r.ejemplos.join('  |  ')}`));
    console.log(`\nValores a cambiar: ${cambios.length} en ${new Set(cambios.map((c) => `${c.tabla}|${c.id}`)).size} registros`);
    // Lo que la normalización no logra reparar queda a la vista para revisarlo a mano.
    const { aplicables, manuales: sinReparar } = separarDanados(cambios);
    console.log(`Valores que siguen con caracteres dañados (no se escriben; corregir a mano en la ficha): ${sinReparar.length}`);
    const fragmento = (v) => { const i = Math.max(0, String(v).search(DANADO) - 12); return enmascarar(String(v).slice(i)); };
    sinReparar.forEach((c) => console.log(`  ${c.tabla} ${c.id} ${c.campo}  "…${fragmento(c.antes)}"`));
    if (!APLICAR || !cambios.length) { if (!APLICAR) console.log('Simulación: no se modificó nada. Ejecute con --aplicar.'); return; }

    const dir = path.join(RAIZ, 'scripts', 'respaldos');
    fs.mkdirSync(dir, { recursive: true });
    const respaldo = path.join(dir, `textos-${env}-${new Date().toISOString().replace(/[:.]/g, '-')}.json`);
    fs.writeFileSync(respaldo, JSON.stringify(aplicables, null, 1));
    console.log(`Respaldo: ${path.relative(RAIZ, respaldo)}`);
    console.log(`Registros actualizados: ${await actualizar(aplicables)}`);
  })().catch((e) => { console.error('Error:', e.message); process.exit(1); });
}
