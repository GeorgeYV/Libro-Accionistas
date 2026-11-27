import {
  repararCodificacion, normalizarNombre, normalizarDireccion, normalizarTelefonos, normalizarCampos, CAMPOS_TEXTO, CAMPOS_FORMULARIO,
} from './texto';

test('repara codificación simple y doble, y no toca texto correcto', () => {
  expect(repararCodificacion('MUÃ‘OZ')).toBe('MUÑOZ');
  expect(repararCodificacion('PeÃ±a GarcÃ­a')).toBe('Peña García');
  expect(repararCodificacion('ConcepciÃ³n')).toBe('Concepción');
  expect(repararCodificacion('â€˜LOS ALAMOSâ€™')).toBe('‘LOS ALAMOS’');
  expect(repararCodificacion('MUÃƒâ€˜OZ')).toBe('MUÑOZ'); // daño doble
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
});

test('normalizarCampos devuelve solo lo que cambia', () => {
  const r = { acc_nombre_completo: 'ana pérez', acc_direccion: 'AV. 6 DE DICIEMBRE', acc_pais: 'Ecuador', acc_cuenta_bancaria: '00123' };
  expect(normalizarCampos(r, CAMPOS_TEXTO.Accionista)).toEqual({ acc_nombre_completo: 'ANA PÉREZ' });
  expect(Object.keys(CAMPOS_TEXTO.Accionista)).not.toContain('acc_pais');
  expect(Object.keys(CAMPOS_FORMULARIO)).toEqual(expect.arrayContaining(['pn_primer_nombre', 'pj_razon_social', 'con_nombre', 'acc_telefonos']));
});
