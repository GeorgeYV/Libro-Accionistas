// node scripts/contar-registros.test.js
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { resumen, MODELOS } = require('./contar-registros');

const titulo = (id, dueno, desde, hasta, extra) => ({
  id, tit_accionista_id: dueno, tit_desde: desde, tit_hasta: hasta, tit_acciones: hasta - desde + 1, ...extra,
});
const libro = () => ({
  Accionista: [{ id: 'a', acc_cantidad_acciones: 50 }, { id: 'b', acc_cantidad_acciones: 30 }, { id: 'c', acc_cantidad_acciones: 20 }],
  Titulo: [
    titulo('IDTituloPadreDeTodos', null, 1, 100),
    titulo('t1', 'a', 1, 50),
    titulo('t2', 'b', 51, 80, { tit_estado: 0 }), // bloqueado: sigue siendo de su dueño
    titulo('t3', 'c', 81, 100),
    { id: 't0', tit_accionista_id: 'a', tit_desde: 1, tit_hasta: 0, tit_acciones: 0 }, // vacío: no cuenta
  ],
  Parametro: [{ id: '1', cantidadEmitida: 100 }],
});
const todoBien = { accionesTitulos: true, totalEmitido: true, rangosSinSolape: true };

const r = resumen(libro());
assert.deepStrictEqual(r.invariantes, todoBien);
assert.deepStrictEqual(r.conteos, { Accionista: 3, Titulo: 5, Parametro: 1 });

const solapado = libro();
solapado.Titulo[2] = titulo('t2', 'b', 41, 70);
assert.strictEqual(resumen(solapado).invariantes.rangosSinSolape, false);

const inconsistente = libro();
inconsistente.Titulo[3].tit_acciones = 19;
assert.strictEqual(resumen(inconsistente).invariantes.rangosSinSolape, false);

const descuadrado = libro();
descuadrado.Accionista[0].acc_cantidad_acciones = 49;
descuadrado.Accionista[1].acc_cantidad_acciones = 31; // el total sigue cuadrando
assert.deepStrictEqual(resumen(descuadrado).invariantes, { ...todoBien, accionesTitulos: false });

const huerfano = libro();
huerfano.Titulo[4] = titulo('t4', 'x', 101, 110); // dueño que no existe
assert.strictEqual(resumen(huerfano).invariantes.accionesTitulos, false);

for (const romper of [
  (l) => { l.Titulo[0].tit_hasta = 101; },
  (l) => { l.Parametro[0].cantidadEmitida = 99; },
  (l) => { l.Parametro = []; },
]) {
  const l = libro();
  romper(l);
  assert.strictEqual(resumen(l).invariantes.totalEmitido, false);
}

// Mientras exista el esquema Gen 1, la lista de modelos debe cubrirlo entero.
const esquema = path.join(__dirname, '../amplify/backend/api/libroaccionistas/schema.graphql');
if (fs.existsSync(esquema)) {
  const modelos = [...fs.readFileSync(esquema, 'utf8').matchAll(/^type (\w+)[^{\n]*@model/gm)].map((m) => m[1]);
  assert.deepStrictEqual(Object.keys(MODELOS).sort(), modelos.sort());
}

console.log('OK');
