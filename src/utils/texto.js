// Normalización de textos (nombres, direcciones y teléfonos): MAYÚSCULAS con tildes y Ñ.
// Única fuente de reglas para los formularios y scripts/normalizar-textos.js, que evalúa este archivo:
// por eso no puede tener imports.

// Windows-1252 0x80–0x9F: carácter que muestra -> byte original.
const CP1252 = {
  '€': 0x80, '‚': 0x82, 'ƒ': 0x83, '„': 0x84, '…': 0x85, '†': 0x86, '‡': 0x87,
  'ˆ': 0x88, '‰': 0x89, 'Š': 0x8A, '‹': 0x8B, 'Œ': 0x8C, 'Ž': 0x8E, '‘': 0x91,
  '’': 0x92, '“': 0x93, '”': 0x94, '•': 0x95, '–': 0x96, '—': 0x97, '˜': 0x98,
  '™': 0x99, 'š': 0x9A, '›': 0x9B, 'œ': 0x9C, 'ž': 0x9E, 'Ÿ': 0x9F,
};
const CONT = `[\\u0080-\\u00BF${Object.keys(CP1252).join('')}]`;
// UTF-8 leído como Windows-1252: inicio de 2 bytes (Â Ã Å Æ = C2 C3 C5 C6) o de 3 bytes (â = E2) + continuaciones.
const TRAMO = new RegExp(`[\\u00C2\\u00C3\\u00C5\\u00C6]${CONT}|\\u00E2${CONT}${CONT}`, 'g');
const byte = (c) => (c.charCodeAt(0) <= 0xFF ? c.charCodeAt(0) : CP1252[c]);

function decodificarTramo(tramo) {
  try {
    return decodeURIComponent([...tramo].map((c) => `%${byte(c).toString(16).padStart(2, '0')}`).join(''));
  } catch (e) {
    return tramo; // no es UTF-8 válido: se deja como estaba
  }
}

// Repara el texto corrupto por mala codificación ("Ã±" -> "ñ"), hasta dos veces (daño doble). Cada tramo se repara por
// separado; un tramo que no decodifica queda igual. Texto sin tramos sospechosos no se toca.
export function repararCodificacion(texto) {
  if (typeof texto !== 'string') return texto;
  // Variante vista en los datos: en el daño doble, el carácter Windows-1252 0x80–0x9F que sigue a "Ã" llegó corrido a
  // 0xA0–0xBF ("Ãƒ" como "Ã£", "Ã‚" como "Ã¢"). Solo se corrige si le sigue otro tramo dañado.
  const BYTE_A_CP1252 = Object.fromEntries(Object.entries(CP1252).map(([c, b]) => [b, c]));
  let actual = texto.replace(/Ã([ -¿])(?=[ÂÃâ])/g, (m, c) => {
    const original = BYTE_A_CP1252[c.charCodeAt(0) - 0x20];
    return original ? `Ã${original}` : m;
  });
  for (let i = 0; i < 2; i++) {
    const siguiente = actual.replace(TRAMO, decodificarTramo);
    if (siguiente === actual) break;
    actual = siguiente;
  }
  return actual;
}

// Letras latinas con diacríticos (À–Þ sin ×): se conservan para no perder información en nombres extranjeros.
const LETRAS = 'A-Z\\u00C0-\\u00D6\\u00D8-\\u00DE0-9';
const NO_NOMBRE = new RegExp(`[^${LETRAS} .,\\-&'()]`, 'g');
const NO_DIRECCION = new RegExp(`[^${LETRAS} .,\\-&'()#/]`, 'g');
const espacios = (t) => t.replace(/\s+/g, ' ').trim();
// Apóstrofos tipográficos -> ' ("O’BRIEN"); el resto de símbolos no permitidos se elimina sin partir palabras.
const apostrofos = (t) => t.replace(/[‘’]/g, "'");

export function normalizarNombre(texto) {
  if (typeof texto !== 'string') return texto;
  return espacios(apostrofos(repararCodificacion(texto)).toLocaleUpperCase('es').replace(/[ºª°]/g, '.').replace(NO_NOMBRE, ''));
}

export function normalizarDireccion(texto) {
  if (typeof texto !== 'string') return texto;
  return espacios(apostrofos(repararCodificacion(texto)).toLocaleUpperCase('es').replace(/[ºª°]/g, '.').replace(NO_DIRECCION, ''));
}

// Teléfonos separados por "&": a cada uno le deja dígitos y "+" inicial; conserva cantidad y orden (las observaciones
// van en paralelo por posición).
export function normalizarTelefonos(lista) {
  if (typeof lista !== 'string') return lista;
  return lista.split('&').map((t) => {
    const s = repararCodificacion(t).trim(); // primero se repara: un carácter dañado ("Â") no es una letra
    // Sin dígitos ("N/A"), o con letras, "/" o "," (dos números, extensión): se conserva para no cambiar su significado.
    if (!/\d/.test(s) || /[A-Za-zÀ-ÿ/,]/.test(s)) return s;
    return (s.startsWith('+') ? '+' : '') + s.replace(/\D/g, '');
  }).join('&');
}

// Aplica las reglas {campo: función} y devuelve solo los campos que cambian (vacíos y no textos quedan igual).
export function normalizarCampos(registro, reglas) {
  const cambios = {};
  Object.entries(reglas).forEach(([campo, fn]) => {
    const valor = registro[campo];
    if (typeof valor !== 'string' || valor.trim() === '') return; // vacíos o solo espacios: se dejan igual
    const nuevo = fn(valor);
    if (nuevo !== valor) cambios[campo] = nuevo;
  });
  return cambios;
}

const ACCIONISTA = {
  acc_nombre_completo: normalizarNombre,
  acc_direccion: normalizarDireccion,
  acc_dir_numero: normalizarDireccion,
  acc_provincia: normalizarDireccion,
  acc_ciudad: normalizarDireccion,
  acc_banco: normalizarDireccion,
  acc_obs_telefonos: normalizarDireccion,
  acc_telefonos: normalizarTelefonos,
};
const PERSONA_NATURAL = {
  pn_primer_nombre: normalizarNombre,
  pn_segundo_nombre: normalizarNombre,
  pn_apellido_paterno: normalizarNombre,
  pn_apellido_materno: normalizarNombre,
};
const PERSONA_JURIDICA = { pj_razon_social: normalizarNombre, pj_rl_nombre: normalizarNombre, pj_rl_telefono: normalizarTelefonos };
const CONYUGE = { con_nombre: normalizarNombre };

// Campos por tabla (países, identificaciones, cuentas, correos y documentos quedan fuera a propósito).
export const CAMPOS_TEXTO = {
  Accionista: ACCIONISTA,
  PersonaNatural: PERSONA_NATURAL,
  PersonaJuridica: PERSONA_JURIDICA,
  Conyuge: CONYUGE,
  Heredero: { her_nombre: normalizarNombre },
  AccionistasxJunta: { nombre: normalizarNombre, representanteNombre: normalizarNombre },
};

// Formularios de persona natural y jurídica: un solo objeto con campos acc_*, pn_*, pj_* y con_*.
export const CAMPOS_FORMULARIO = { ...ACCIONISTA, ...PERSONA_NATURAL, ...PERSONA_JURIDICA, ...CONYUGE };
