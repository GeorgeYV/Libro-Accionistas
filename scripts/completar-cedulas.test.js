// Prueba de scripts/completar-cedulas.js (Jest de CRA no corre scripts/): node scripts/completar-cedulas.test.js
const assert = require('assert');
const { planMigracion, cedulaValida } = require('./completar-cedulas');

const datos = {
  Accionista: [
    { id: '170123456', acc_identificacion: '170123456', acc_tipo_persona: 0, acc_tipo_identificacion: 0, acc_cantidad_acciones: 50, createdAt: 'x' },
    { id: '1790012345001', acc_identificacion: '1790012345001', acc_tipo_persona: 1, acc_tipo_identificacion: 1 }, // RUC: no se toca
    { id: '123456789', acc_identificacion: '123456789', acc_tipo_persona: 0, acc_tipo_identificacion: 2 }, // pasaporte: no se toca
  ],
  PersonaNatural: [{ id: '170123456', pn_primer_nombre: 'ANA' }],
  Conyuge: [],
  Titulo: [{ id: 'T1', tit_accionista_id: '170123456' }, { id: 'T2', tit_accionista_id: '1790012345001' }],
  AccionistaOperacion: [{ id: 'O1', acc_ope_accionista_id: '170123456' }],
  DividendosTitulos: [{ id: 'D1', div_tit_accionista_id: '170123456' }],
  AccionistasxJunta: [{ id: 'J1', accionistaID: '170123456', identificacion: '170123456' }],
  TituloxJunta: [{ id: 'F1', accionistaID: '170123456' }],
  Certificado: [],
  Heredero: [{ id: 'H1', her_id_accionisa: '999', her_identificacion: '170123456' }],
  Asamblea: [{ id: 'A1', dividendoBeneficiarios: JSON.stringify(['170123456', '1790012345001']) }],
};

const plan = planMigracion(datos);
assert.deepStrictEqual(plan.objetivos.map((o) => [o.anterior, o.nuevo]), [['170123456', '0170123456']]);
assert.deepStrictEqual(plan.crear.map((c) => [c.tabla, c.input.id]), [['Accionista', '0170123456'], ['PersonaNatural', '0170123456']]);
const accNuevo = plan.crear[0].input;
assert.strictEqual(accNuevo.acc_identificacion, '0170123456');
assert.strictEqual(accNuevo.acc_cantidad_acciones, 50); // copia todos los campos
assert.strictEqual(accNuevo.createdAt, undefined); // sin campos de sistema
const cambios = Object.fromEntries(plan.actualizar.map((u) => [`${u.tabla}|${u.id}`, u.cambios]));
assert.deepStrictEqual(cambios, {
  'Titulo|T1': { tit_accionista_id: '0170123456' },
  'AccionistaOperacion|O1': { acc_ope_accionista_id: '0170123456' },
  'DividendosTitulos|D1': { div_tit_accionista_id: '0170123456' },
  'AccionistasxJunta|J1': { accionistaID: '0170123456', identificacion: '0170123456' },
  'TituloxJunta|F1': { accionistaID: '0170123456' },
  'Heredero|H1': { her_identificacion: '0170123456' },
  'Asamblea|A1': { dividendoBeneficiarios: JSON.stringify(['0170123456', '1790012345001']) },
});
assert.deepStrictEqual(plan.borrar, [{ tabla: 'Accionista', id: '170123456' }, { tabla: 'PersonaNatural', id: '170123456' }]);

// Colisión: si la cédula con 0 ya existe, no se migra y se reporta.
const choque = planMigracion({ ...datos, Accionista: [...datos.Accionista, { id: '0170123456', acc_tipo_persona: 0, acc_tipo_identificacion: 0 }] });
assert.strictEqual(choque.objetivos.length, 0);
assert.deepStrictEqual(choque.problemas, ['170123456: ya existe un accionista con la identificación 0170123456; no se migra.']);

assert.strictEqual(cedulaValida('1710034065'), true);
assert.strictEqual(cedulaValida('1710034066'), false);
console.log('ok');
