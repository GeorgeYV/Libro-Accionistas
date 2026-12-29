/*
 * Datos FICTICIOS para el clon de ensayo de la migración (nunca staging ni prod).
 *
 *   node scripts/generar-datos-prueba.js            -> SIMULACIÓN: muestra qué crearía (no llama al API)
 *   node scripts/generar-datos-prueba.js --aplicar  -> crea los registros
 *
 * Solo corre si el entorno (ver conexion.js) empieza por "gen2test". El entorno debe estar vacío:
 * se crea primero Parametro id '1' y, si ya existe, el API lo rechaza y no se escribe nada más.
 */
const { gql, nombreEntorno } = require('./conexion');

const RAIZ = 'IDTituloPadreDeTodos';

function validarEntornoPrueba(envName) {
  if (!String(envName).startsWith('gen2test')) {
    throw new Error(`Entorno "${envName}" no permitido: los datos de prueba solo se crean en entornos "gen2test*", nunca en staging ni prod.`);
  }
}

// 0 -> A, 25 -> Z, 26 -> AA (los nombres de persona natural solo admiten letras).
const letras = (i) => (i >= 26 ? letras(Math.floor(i / 26) - 1) : '') + String.fromCharCode(65 + (i % 26));

// El último accionista es persona jurídica y el penúltimo está bloqueado.
function generarDatos({ accionistas, acciones }) {
  const datos = {
    Parametro: { id: '1', cantidadEmitida: acciones, valorNominal: 1 },
    Accionista: [],
    PersonaNatural: [],
    PersonaJuridica: [],
    Titulo: [{ id: RAIZ, tit_acciones: 0, tit_estado: 1, tit_desde: 0, tit_hasta: acciones }],
  };
  // Un bloque por accionista; el sobrante es un segundo título del primero.
  const bloque = Math.floor(acciones / (accionistas + 1));
  const tramos = Array.from({ length: accionistas }, (_, i) => [i, bloque]);
  tramos.push([0, acciones - bloque * accionistas]);

  for (let i = 0; i < accionistas; i += 1) {
    const juridica = i === accionistas - 1;
    // Prefijo 99: no corresponde a ninguna provincia, así que la cédula es claramente ficticia.
    const id = `99${String(i + 1).padStart(8, '0')}${juridica ? '001' : ''}`;
    const nombre = juridica ? 'PRUEBA COMPAÑÍA FICTICIA S.A.' : `PRUEBA ${letras(i)} FICTICIO`;
    const cantidad = tramos.filter(([duenio]) => duenio === i).reduce((s, [, n]) => s + n, 0);
    datos.Accionista.push({
      id,
      acc_identificacion: id,
      acc_tipo_identificacion: juridica ? 1 : 0,
      acc_tipo_persona: juridica ? 1 : 0,
      acc_nombre_completo: nombre,
      acc_estado: i === accionistas - 2 ? 3 : 1,
      acc_nacionalidad: 'Ecuador',
      acc_residencia: 'Ecuador',
      acc_pais: 'Ecuador',
      acc_cantidad_acciones: cantidad,
      acc_participacion: cantidad / acciones,
      acc_tipo_acciones: 1,
      acc_tiene_herederos: false,
    });
    if (juridica) {
      datos.PersonaJuridica.push({ id, pj_razon_social: nombre });
    } else {
      datos.PersonaNatural.push({
        id, pn_primer_nombre: 'PRUEBA', pn_segundo_nombre: letras(i), pn_apellido_paterno: 'FICTICIO', pn_estado_civil: '0',
      });
    }
  }

  let desde = 1;
  tramos.forEach(([duenio, cantidad], n) => {
    datos.Titulo.push({
      id: `PRUEBA-T${String(n + 1).padStart(3, '0')}`,
      tit_accionista_id: datos.Accionista[duenio].id,
      tit_acciones: cantidad,
      tit_estado: datos.Accionista[duenio].acc_estado === 3 ? 0 : 1, // como deja la app un Bloqueo
      tit_desde: desde,
      tit_hasta: desde + cantidad - 1,
      tit_padre: RAIZ,
      tit_nivel: 1,
    });
    desde += cantidad;
  });
  return datos;
}

async function main() {
  const aplicar = process.argv.includes('--aplicar');
  const env = nombreEntorno();
  console.log(`Entorno: ${env} · ${aplicar ? 'APLICAR' : 'SIMULACIÓN'}\n`);
  validarEntornoPrueba(env); // antes de cualquier escritura

  const datos = generarDatos({ accionistas: 20, acciones: 10000 });
  // Parametro va primero: ver la cabecera.
  const tablas = ['Parametro', 'Accionista', 'PersonaNatural', 'PersonaJuridica', 'Titulo'];
  for (const tabla of tablas) {
    const filas = [].concat(datos[tabla]);
    console.log(`${tabla}: ${filas.length}`);
    if (!aplicar) continue;
    for (const input of filas) {
      try {
        await gql(`mutation($input: Create${tabla}Input!) { create${tabla}(input: $input) { id } }`, { input });
      } catch (err) {
        throw new Error(`${tabla} ${input.id}: ${err.message}`);
      }
    }
  }
  console.log(aplicar ? '\nDatos de prueba creados.' : '\nSimulación: no se modificó nada. Ejecute con --aplicar.');
}

if (require.main === module) {
  main().catch((e) => {
    console.error('Error:', e.message);
    process.exit(1);
  });
}

module.exports = { generarDatos, validarEntornoPrueba };
