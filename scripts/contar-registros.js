/*
 * Conteo de registros por modelo e invariantes del libro, para comparar antes y después de la migración.
 * Solo lee. La salida estándar es JSON sin datos personales.
 *
 *   node scripts/contar-registros.js > antes.json
 */
const { gql, nombreEntorno } = require('./conexion');
// rangos.js es ESM: este require necesita Node >= 22.12 (require(esm)); .nvmrc fija la 24.
const { ID_TITULO_RAIZ, validarTitulos } = require('../src/utils/rangos.js');

// Modelo -> query list*. Va fija porque el esquema Gen 1 desaparece al migrar.
const MODELOS = Object.fromEntries([
  'AumentoCapital', 'AccionistaOperacion', 'TituloPorOperacion', 'Operacion', 'Titulo', 'PersonaNatural',
  'PersonaJuridica', 'Conyuge', 'DividendosTitulos', 'DetalleDividendo', 'DividendoNuevo', 'Pais', 'Provincia',
  'Ciudad', 'Accionista', 'Heredero', 'Parametro', 'ParametroArchive', 'Asamblea', 'TituloxJunta',
  'AccionistasxJunta', 'AccionistaArchive', 'Certificado',
].map((m) => [m, `list${m}s`]));
Object.assign(MODELOS, { DividendosTitulos: 'listDividendosTitulos', Pais: 'listPais' });

const CAMPOS = {
  Titulo: 'id tit_acciones tit_desde tit_hasta tit_accionista_id',
  Accionista: 'id acc_cantidad_acciones',
  Parametro: 'id cantidadEmitida',
};

function resumen(datos) {
  const { Titulo = [], Accionista = [], Parametro = [] } = datos;
  const tipos = new Set(validarTitulos(Titulo, Accionista).map((p) => p.tipo));
  const suma = Accionista.reduce((s, a) => s + (a.acc_cantidad_acciones || 0), 0);
  const raiz = Titulo.find((t) => t.id === ID_TITULO_RAIZ);
  const parametro = Parametro.find((p) => p.id === '1');
  return {
    conteos: Object.fromEntries(Object.entries(datos).map(([modelo, items]) => [modelo, items.length])),
    invariantes: {
      accionesTitulos: !tipos.has('Accionista descuadrado') && !tipos.has('Título huérfano'),
      totalEmitido: !!raiz && !!parametro && suma === raiz.tit_hasta && suma === parametro.cantidadEmitida,
      rangosSinSolape: !['Solape', 'Rango inconsistente', 'Rango vacío'].some((t) => tipos.has(t)),
    },
  };
}

async function listarTodos(campo, campos) {
  const query = `query ($limit: Int, $nextToken: String) { ${campo}(limit: $limit, nextToken: $nextToken) { items { ${campos} } nextToken } }`;
  const items = [];
  let nextToken = null;
  do {
    const data = await gql(query, { limit: 1000, nextToken });
    items.push(...data[campo].items);
    nextToken = data[campo].nextToken;
  } while (nextToken);
  return items;
}

async function main() {
  console.error(`Entorno: ${nombreEntorno()}`); // a stderr: stdout queda como JSON puro
  const datos = {};
  for (const [modelo, campo] of Object.entries(MODELOS)) {
    datos[modelo] = await listarTodos(campo, CAMPOS[modelo] || 'id');
  }
  console.log(JSON.stringify(resumen(datos), null, 2));
}

module.exports = { resumen, MODELOS };

if (require.main === module) {
  main().catch((e) => { console.error('Error:', e.message); process.exitCode = 1; });
}
