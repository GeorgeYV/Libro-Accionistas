// Prueba de scripts/generar-datos-prueba.js: node scripts/generar-datos-prueba.test.js
const assert = require('assert');
const { generarDatos, validarEntornoPrueba } = require('./generar-datos-prueba');

const datos = generarDatos({ accionistas: 20, acciones: 10000 });
const raiz = datos.Titulo.find((t) => t.id === 'IDTituloPadreDeTodos');
const titulos = datos.Titulo.filter((t) => t !== raiz);
const suma = (lista) => lista.reduce((s, t) => s + t.tit_acciones, 0);

assert.strictEqual(datos.Accionista.length, 20);
datos.Accionista.forEach((a) => {
  assert.strictEqual(suma(titulos.filter((t) => t.tit_accionista_id === a.id)), a.acc_cantidad_acciones, a.id);
  titulos.filter((x) => x.tit_accionista_id === a.id).forEach((x) => assert.strictEqual(x.tit_estado, a.acc_estado === 3 ? 0 : 1, x.id));
  assert.strictEqual(a.acc_participacion, a.acc_cantidad_acciones / 10000);
  assert.match(a.acc_nombre_completo, /^PRUEBA /);
  assert.strictEqual(a.acc_nombre_completo, a.acc_nombre_completo.toUpperCase());
  assert.match(a.id, a.acc_tipo_persona === 1 ? /^99\d{11}$/ : /^99\d{8}$/);
  assert.strictEqual(a.acc_identificacion, a.id);
  const fichas = a.acc_tipo_persona === 1 ? datos.PersonaJuridica : datos.PersonaNatural;
  assert.ok(fichas.some((f) => f.id === a.id), a.id);
});

assert.strictEqual(suma(titulos), 10000);
assert.strictEqual(datos.Parametro.id, '1');
assert.strictEqual(datos.Parametro.cantidadEmitida, 10000);
assert.strictEqual(raiz.tit_hasta, 10000);

let siguiente = 1;
[...titulos].sort((a, b) => a.tit_desde - b.tit_desde).forEach((t) => {
  assert.strictEqual(t.tit_desde, siguiente, t.id); // sin solapes ni huecos
  assert.strictEqual(t.tit_hasta - t.tit_desde + 1, t.tit_acciones, t.id);
  siguiente = t.tit_hasta + 1;
});

assert.strictEqual(datos.Accionista.filter((a) => a.acc_estado === 3).length, 1);
assert.strictEqual(datos.Accionista.filter((a) => a.acc_tipo_persona === 1).length, 1);
assert.deepStrictEqual(generarDatos({ accionistas: 20, acciones: 10000 }), datos); // determinista

['staging', 'prod', 'dev', 'ensayoprod', 'gen2test', 'amplify_outputs-abc123', undefined].forEach((e) => assert.throws(() => validarEntornoPrueba(e), /ensayo/));
assert.doesNotThrow(() => validarEntornoPrueba('ensayo'));

console.log('OK generar-datos-prueba');
