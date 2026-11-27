// Prueba de scripts/normalizar-textos.js (Jest de CRA no corre scripts/): node scripts/normalizar-textos.test.js
const assert = require('assert');
const { planCambios, planReversion, enmascarar, separarDanados } = require('./normalizar-textos');

const cambios = planCambios('Accionista', [{ id: '1', acc_direccion: 'Av. NÂº 5', acc_pais: 'Ecuador', acc_cuenta_bancaria: '0012' }]);
assert.deepStrictEqual(cambios, [{ tabla: 'Accionista', id: '1', campo: 'acc_direccion', antes: 'Av. NÂº 5', despues: 'AV. N. 5' }]);

const rev = planReversion(
  [{ tabla: 'Accionista', id: '1', campo: 'acc_direccion', antes: 'x', despues: 'X' }, { tabla: 'Accionista', id: '2', campo: 'acc_direccion', antes: 'y', despues: 'Y' }],
  new Map([['Accionista|1', { acc_direccion: 'X' }], ['Accionista|2', { acc_direccion: 'EDITADO' }]]),
);
assert.deepStrictEqual(rev, [{ tabla: 'Accionista', id: '1', campo: 'acc_direccion', valor: 'x' }]); // no pisa lo editado

// Un valor que no estaba vacío nunca queda vacío: se reporta para abortar.
assert.throws(() => planCambios('Accionista', [{ id: '3', acc_direccion: '´´' }]), /quedaría vacío/);
// Los ejemplos de la simulación no muestran datos personales: letras y dígitos enmascarados.
assert.strictEqual(enmascarar('Av. Pío 34-12 tel 0991234567'), 'Xx. Xíx 99-99 xxx 9999999999');
// Lo que sigue dañado no se escribe: queda para corrección manual.
const mezcla = planCambios('Accionista', [{ id: '4', acc_nombre_completo: 'Ana PÃ©rez' }, { id: '5', acc_nombre_completo: 'LuÃƑÅ¡z' }]);
const { aplicables, manuales } = separarDanados(mezcla);
assert.deepStrictEqual(aplicables.map((c) => c.id), ['4']);
assert.deepStrictEqual(manuales.map((c) => c.id), ['5']);
console.log('ok');
