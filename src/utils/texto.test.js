import {
  repararCodificacion, normalizarNombre, normalizarDireccion, normalizarTelefonos, normalizarCampos, CAMPOS_TEXTO, CAMPOS_FORMULARIO,
} from './texto';

test('repara codificación simple y doble, y no toca texto correcto', () => {
  expect(repararCodificacion('MUÃ‘OZ')).toBe('MUÑOZ');
  expect(repararCodificacion('PeÃ±a GarcÃ­a')).toBe('Peña García');
  expect(repararCodificacion('ConcepciÃ³n')).toBe('Concepción');
  expect(repararCodificacion('â€˜LOS ALAMOSâ€™')).toBe('‘LOS ALAMOS’');
  expect(repararCodificacion('MUÃƒâ€˜OZ')).toBe('MUÑOZ'); // daño doble
  expect(repararCodificacion('GarcÃ£Â­a')).toBe('García'); // variante del daño doble con £ en lugar de ƒ
  expect(repararCodificacion('NÃ¢Â°10')).toBe('N°10'); // misma variante: ¢ en lugar de ‚
  expect(repararCodificacion('ZaldumbideÃ¡')).toBe('Zaldumbideá'); // daño simple al final, sin variante
  expect(repararCodificacion('MuÃ±oz´ PÃ©rez')).toBe('Muñoz´ Pérez'); // un carácter suelto (´) no impide reparar el resto
  expect(repararCodificacion('MUÑOZ José')).toBe('MUÑOZ José');
  expect(repararCodificacion('Ã')).toBe('Ã'); // no decodifica a UTF-8 válido: se deja
  expect(repararCodificacion(null)).toBeNull();
});

test('normalizarNombre: mayúsculas con tildes y Ñ, símbolos y espacios', () => {
  expect(normalizarNombre('  peña   garcía josé ')).toBe('PEÑA GARCÍA JOSÉ');
  expect(normalizarNombre('MuÃ±oz´ PÃ©rez')).toBe('MUÑOZ PÉREZ');
  expect(normalizarNombre('de la Torre S.A.')).toBe('DE LA TORRE S.A.');
  expect(normalizarNombre("O'Brien & Cía. (Ltda)")).toBe("O'BRIEN & CÍA. (LTDA)");
  expect(normalizarNombre('O’Brien François')).toBe("O'BRIEN FRANÇOIS"); // apóstrofo tipográfico y letras extranjeras
  expect(normalizarNombre('PE´REZ')).toBe('PEREZ'); // el símbolo suelto se elimina sin partir la palabra
  expect(normalizarNombre('Mª José')).toBe('M. JOSÉ'); // ª como abreviatura, igual que º
  expect(normalizarNombre('')).toBe('');
  expect(normalizarNombre(undefined)).toBeUndefined();
});

test('normalizarDireccion: permite # / y convierte º/° en punto', () => {
  expect(normalizarDireccion('Av. Amazonas NÂº 34-12 y Juan PÃ­o')).toBe('AV. AMAZONAS N. 34-12 Y JUAN PÍO');
  expect(normalizarDireccion('calle 5 #12 / bloque “A”')).toBe('CALLE 5 #12 / BLOQUE A');
});

test('normalizarTelefonos: dígitos y + por elemento, conserva cantidad', () => {
  expect(normalizarTelefonos('099 123 456&(02) 255-1234')).toBe('099123456&022551234');
  expect(normalizarTelefonos('+593 99 123´4567')).toBe('+593991234567');
  expect(normalizarTelefonos('099&&02')).toBe('099&&02');
  expect(normalizarTelefonos(' N/A ')).toBe('N/A'); // sin dígitos: se conserva, nunca queda vacío
  expect(normalizarTelefonos('099-123-4567 / 02-2345678')).toBe('099-123-4567 / 02-2345678'); // dos números: no se unen
  expect(normalizarTelefonos('099 123Â´4567')).toBe('0991234567'); // el carácter dañado no cuenta como letra
  expect(normalizarTelefonos('02 2345678 ext 12&099')).toBe('02 2345678 ext 12&099'); // extensión: se conserva
  expect(normalizarTelefonos('099 1&no tiene')).toBe('0991&no tiene');
});

test('normalizarCampos devuelve solo lo que cambia', () => {
  const r = { acc_nombre_completo: 'ana pérez', acc_direccion: 'AV. 6 DE DICIEMBRE', acc_pais: 'Ecuador', acc_cuenta_bancaria: '00123' };
  expect(normalizarCampos(r, CAMPOS_TEXTO.Accionista)).toEqual({ acc_nombre_completo: 'ANA PÉREZ' });
  expect(normalizarCampos({ acc_direccion: '   ' }, CAMPOS_TEXTO.Accionista)).toEqual({}); // solo espacios: se deja igual
  expect(Object.keys(CAMPOS_TEXTO.Accionista)).not.toContain('acc_pais');
  expect(Object.keys(CAMPOS_FORMULARIO)).toEqual(expect.arrayContaining(['pn_primer_nombre', 'pj_razon_social', 'con_nombre', 'acc_telefonos']));
});
