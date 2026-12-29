// Conexión de los scripts al API: amplify_outputs.json (Gen 2) o src/aws-exports.js (Gen 1).
// La API key nunca se imprime.
const fs = require('fs');
const path = require('path');
const https = require('https');

const RAIZ = path.join(__dirname, '..');

function leerConexion(raiz) {
  const salidas = path.join(raiz, 'amplify_outputs.json');
  const exportaciones = path.join(raiz, 'src', 'aws-exports.js');
  let conexion;
  if (fs.existsSync(salidas)) {
    let data;
    try {
      ({ data = {} } = JSON.parse(fs.readFileSync(salidas, 'utf8')));
    } catch (e) { throw new Error('amplify_outputs.json no es JSON válido'); } // el error original cita el contenido
    conexion = { endpoint: data.url, apiKey: data.api_key, origen: 'amplify_outputs.json' };
  } else if (fs.existsSync(exportaciones)) {
    const texto = fs.readFileSync(exportaciones, 'utf8');
    const leer = (clave) => (new RegExp(`"${clave}":\\s*"([^"]+)"`).exec(texto) || [])[1];
    conexion = { endpoint: leer('aws_appsync_graphqlEndpoint'), apiKey: leer('aws_appsync_apiKey'), origen: 'aws-exports.js' };
  } else {
    throw new Error('Falta la configuración: no existe amplify_outputs.json ni src/aws-exports.js');
  }
  if (!conexion.endpoint || !conexion.apiKey) throw new Error(`${conexion.origen} no tiene el endpoint o la API key`);
  return conexion;
}

// Nombre del entorno para mensajes y respaldos. Solo Gen 1 lo tiene: con Gen 2 no se usa el local-env-info antiguo.
function nombreEntorno(raiz = RAIZ) {
  const { origen, endpoint } = leerConexion(raiz);
  // La primera etiqueta del host distingue un backend Gen 2 de otro; con '-' sirve en nombres de archivo.
  if (origen !== 'aws-exports.js') return `amplify_outputs-${new URL(endpoint).hostname.split('.')[0]}`;
  return JSON.parse(fs.readFileSync(path.join(raiz, 'amplify/.config/local-env-info.json'), 'utf8')).envName;
}

let conexionRaiz;
function gql(query, variables) {
  return new Promise((resolve, reject) => {
    conexionRaiz = conexionRaiz || leerConexion(RAIZ);
    const body = JSON.stringify({ query, variables });
    const req = https.request(conexionRaiz.endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-api-key': conexionRaiz.apiKey, 'Content-Length': Buffer.byteLength(body) },
    }, (res) => {
      let datos = '';
      res.setEncoding('utf8'); // sin esto una Ñ partida entre dos bloques llega corrupta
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
}

module.exports = { leerConexion, nombreEntorno, gql };
