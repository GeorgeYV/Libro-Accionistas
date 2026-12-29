/*
 * Normaliza los nombres de país guardados en accionistas, personas jurídicas y cónyuges: quita espacios sobrantes y
 * usa el nombre exacto del catálogo (scripts/datos/paises.json) cuando coincide sin mayúsculas/tildes ("Ecuador " -> "Ecuador").
 * En los campos de nacionalidad también reconoce el gentilicio del catálogo ("ECUATORIANA" -> "Ecuador"): la app guarda el
 * país, y las reglas de retención comparan la nacionalidad con "Ecuador".
 * Solo cambia esos campos de texto; no toca valores que no correspondan a un país del catálogo.
 *
 *   node scripts/normalizar-paises.js            -> SIMULACIÓN
 *   node scripts/normalizar-paises.js --aplicar  -> respalda y actualiza
 */
const fs = require('fs');
const path = require('path');
const { gql, nombreEntorno } = require('./conexion');

const APLICAR = process.argv.includes('--aplicar');
const RAIZ = path.join(__dirname, '..');
const env = nombreEntorno();
const normal = (t) => String(t || '').trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const PAISES = JSON.parse(fs.readFileSync(path.join(__dirname, 'datos', 'paises.json'), 'utf8'));
const catalogo = new Map(PAISES.map(([n]) => [normal(n), n]));
// Gentilicio -> país (solo para campos de nacionalidad), con erratas vistas en los datos.
const gentilicios = new Map([...PAISES.map(([n, , g]) => [normal(g), n]), ['estadoudinense', 'Estados Unidos']]);
const canonicoDe = (campo, valor) => catalogo.get(normal(valor)) || (/nacionalidad$/.test(campo) ? gentilicios.get(normal(valor)) : null);

const TABLAS = [
  { lista: 'listAccionistas', mutacion: 'updateAccionista', input: 'UpdateAccionistaInput', campos: ['acc_pais', 'acc_residencia', 'acc_nacionalidad'] },
  { lista: 'listPersonaJuridicas', mutacion: 'updatePersonaJuridica', input: 'UpdatePersonaJuridicaInput', campos: ['pj_rl_nacionalidad'] },
  { lista: 'listConyuges', mutacion: 'updateConyuge', input: 'UpdateConyugeInput', campos: ['con_nacionalidad'] },
];

async function todos(campo, campos) {
  const items = [];
  let token = null;
  do {
    const d = await gql(`query($t: String) { ${campo}(limit: 1000, nextToken: $t) { items { ${campos} } nextToken } }`, { t: token });
    items.push(...d[campo].items);
    token = d[campo].nextToken;
  } while (token);
  return items;
}

(async () => {
  console.log(`Entorno: ${env} · ${APLICAR ? 'APLICAR' : 'SIMULACIÓN'}\n`);
  const cambios = [];
  for (const t of TABLAS) {
    for (const r of await todos(t.lista, ['id', ...t.campos].join(' '))) {
      const input = { id: r.id };
      const antes = {};
      t.campos.forEach((c) => {
        const canonico = r[c] != null ? canonicoDe(c, r[c]) : null;
        if (canonico && canonico !== r[c]) { input[c] = canonico; antes[c] = r[c]; }
      });
      if (Object.keys(antes).length) cambios.push({ tabla: t, input, antes });
    }
  }
  const resumen = {};
  cambios.forEach(({ tabla, input, antes }) => Object.keys(antes).forEach((c) => {
    const k = `${tabla.lista}.${c}: "${antes[c]}" -> "${input[c]}"`;
    resumen[k] = (resumen[k] || 0) + 1;
  }));
  Object.entries(resumen).forEach(([k, n]) => console.log(`  ${k}  (${n})`));
  console.log(`\nRegistros a actualizar: ${cambios.length}`);
  if (!cambios.length || !APLICAR) { if (!APLICAR) console.log('Simulación: no se modificó nada. Ejecute con --aplicar.'); return; }

  const dir = path.join(__dirname, 'respaldos');
  fs.mkdirSync(dir, { recursive: true });
  const respaldo = path.join(dir, `paises-${env}-${new Date().toISOString().replace(/[:.]/g, '-')}.json`);
  fs.writeFileSync(respaldo, JSON.stringify(cambios.map(({ tabla, input, antes }) => ({ tabla: tabla.lista, id: input.id, antes })), null, 2));
  console.log(`Respaldo: ${path.relative(RAIZ, respaldo)}`);
  for (let i = 0; i < cambios.length; i += 20) {
    await Promise.all(cambios.slice(i, i + 20).map(({ tabla, input }) => gql(
      `mutation($input: ${tabla.input}!) { ${tabla.mutacion}(input: $input) { id } }`, { input },
    )));
  }
  console.log(`Actualizados: ${cambios.length}`);
})().catch((e) => {
  console.error('Error:', e.message);
  process.exit(1);
});
