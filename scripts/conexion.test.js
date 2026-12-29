// Prueba de scripts/conexion.js (Jest de CRA no corre scripts/): node scripts/conexion.test.js
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { leerConexion, nombreEntorno } = require('./conexion');

const raiz = fs.mkdtempSync(path.join(os.tmpdir(), 'conexion-'));
const escribir = (ruta, texto) => {
  fs.mkdirSync(path.dirname(path.join(raiz, ruta)), { recursive: true });
  fs.writeFileSync(path.join(raiz, ruta), texto);
};

try {
  assert.throws(() => leerConexion(raiz), (e) => /amplify_outputs\.json/.test(e.message) && /aws-exports\.js/.test(e.message));

  escribir('src/aws-exports.js', 'const a = {\n  "aws_appsync_graphqlEndpoint": "https://gen1/graphql",\n  "aws_appsync_apiKey": "clave1"\n};\n');
  escribir('amplify/.config/local-env-info.json', '{"envName":"staging"}');
  assert.deepStrictEqual(leerConexion(raiz), { endpoint: 'https://gen1/graphql', apiKey: 'clave1', origen: 'aws-exports.js' });
  assert.strictEqual(nombreEntorno(raiz), 'staging');

  // Con ambos gana Gen 2, y el entorno Gen 1 local ya no describe el destino.
  escribir('amplify_outputs.json', '{"data":{"url":"https://gen2/graphql","api_key":"clave2"}}');
  assert.deepStrictEqual(leerConexion(raiz), { endpoint: 'https://gen2/graphql', apiKey: 'clave2', origen: 'amplify_outputs.json' });
  assert.strictEqual(nombreEntorno(raiz), 'amplify_outputs-gen2');

  escribir('amplify_outputs.json', '{"data":{"api_key":"secreto"');
  assert.throws(() => leerConexion(raiz), (e) => e.message === 'amplify_outputs.json no es JSON válido' && !e.message.includes('secreto'));

  // Un archivo sin datos de API no debe llegar a una petición.
  escribir('amplify_outputs.json', '{}');
  assert.throws(() => leerConexion(raiz), /amplify_outputs\.json/);
} finally {
  fs.rmSync(raiz, { recursive: true, force: true });
}
console.log('OK conexion');
