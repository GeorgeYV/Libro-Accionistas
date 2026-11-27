# Normalización de textos — Plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Reparar y estandarizar (MAYÚSCULAS con tildes y Ñ) nombres, direcciones y teléfonos ya guardados, y hacer que los formularios guarden siempre con ese estándar.

**Architecture:** Funciones puras en `src/utils/texto.js` (sin imports) son la única fuente de reglas. Los formularios las aplican al guardar; `scripts/normalizar-textos.js` las carga evaluando el archivo y corrige la base con simulación, respaldo y reversión.

**Tech Stack:** CRA4 + Jest, React 17 / MUI v4, Amplify v4 (AppSync con API_KEY), scripts Node 14 con `https`.

**Spec:** `docs/superpowers/specs/2026-11-27-normalizacion-textos-design.md`

## Global Constraints

- Estándar: MAYÚSCULAS con tildes y Ñ (`toLocaleUpperCase('es')`); nunca quitar tildes ni Ñ.
- Nombres permiten solo: `A–Z Á É Í Ó Ú Ü Ñ 0–9 espacio . , - & ' ( )`. Direcciones además `# /`; `º` y `°` → `.`.
- Teléfonos: solo dígitos y `+` inicial, por elemento de la lista separada por `&`; conservar cantidad y orden de elementos.
- No tocar: identificaciones, cuentas bancarias, correos, DECEVALE, claves de documentos, países (`acc_pais`, `acc_residencia`, `acc_nacionalidad`, `pj_rl_nacionalidad`, `con_nacionalidad`), montos, operaciones, títulos, dividendos, `Certificado`, textos libres de `Asamblea`, `Parametro`, `Pais`.
- Todo valor cambiado debe poder volver exactamente al original (respaldo `{tabla, id, campo, antes, despues}`).
- `src/utils/texto.js` no puede tener `import` (lo evalúa el script).
- Respaldos en `scripts/respaldos/` (gitignored); nunca subirlos.
- Español en UI, mensajes y commits; `===` en código nuevo.

## Review Focus

1. Texto ya correcto con Ñ o tildes ("MUÑOZ", "José") → no debe cambiar salvo a mayúsculas; la reparación de codificación no debe tocarlo (test en Task 1).
2. Daño doble ("MUÃƒâ€˜OZ") → "MUÑOZ" (test en Task 1).
3. Texto que no se puede reparar con seguridad (tramo que no decodifica, o mezclado con un carácter suelto como `´`) → ese tramo queda igual, el resto se repara y luego se aplica mayúsculas/limpieza; nunca se vacía (tests en Task 1; el script además aborta si un valor no vacío queda vacío, Task 3).
4. Teléfonos con observaciones paralelas: "099 123 456&(02) 255-1234" debe seguir teniendo 2 elementos ("099123456&022551234") para que las observaciones sigan alineadas (test en Task 1).
5. Reversión después de que alguien editó el registro → no pisar el valor nuevo (test en Task 3).

---

### Task 1: Normalizador puro `src/utils/texto.js`

**Files:**
- Create: `src/utils/texto.js`
- Test: `src/utils/texto.test.js`

**Interfaces:**
- Produces:
  - `repararCodificacion(texto: string|null): string|null`
  - `normalizarNombre(texto: string|null): string|null`
  - `normalizarDireccion(texto: string|null): string|null`
  - `normalizarTelefonos(lista: string|null): string|null`
  - `normalizarCampos(registro: object, reglas: {[campo]: fn}): object` — devuelve solo `{campo: nuevoValor}` de los campos presentes cuyo valor cambia (null/undefined/'' se dejan igual).
  - `CAMPOS_TEXTO: { Accionista, PersonaNatural, PersonaJuridica, Conyuge, Heredero, AccionistasxJunta }` (cada uno `{campo: fn}`) y `CAMPOS_FORMULARIO` (unión de Accionista + PersonaNatural + PersonaJuridica + Conyuge, para los formularios).
- Mapa de campos:
  - Nombre: `acc_nombre_completo`, `pn_primer_nombre`, `pn_segundo_nombre`, `pn_apellido_paterno`, `pn_apellido_materno`, `pj_razon_social`, `pj_rl_nombre`, `con_nombre`, `her_nombre`, `nombre` y `representanteNombre` (AccionistasxJunta).
  - Dirección: `acc_direccion`, `acc_dir_numero`, `acc_provincia`, `acc_ciudad`, `acc_banco`, `acc_obs_telefonos`.
  - Teléfonos: `acc_telefonos`, `pj_rl_telefono`.

- [ ] **Step 1: Write the failing tests** (`texto.test.js`)

```js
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
  expect(normalizarNombre('')).toBe('');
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
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `CI=true npx react-scripts test --watchAll=false src/utils/texto`
Expected: FAIL ("Cannot find module './texto'")

- [ ] **Step 3: Implement `src/utils/texto.js`**

`repararCodificacion`: solo si el texto contiene `Ã`, `Â` o `â`. Hasta 2 pasadas sobre el texto: en cada una, reemplazar **cada tramo sospechoso por separado** — un carácter inicial `Ã`/`Â`/`â` seguido de uno o más caracteres "de continuación" (U+0080–U+00BF o los 27 caracteres Windows-1252 de 0x80–0x9F: `€ ‚ ƒ „ … † ‡ ˆ ‰ Š ‹ Œ Ž ‘ ’ “ ” • – — ˜ ™ š › œ ž Ÿ`) — convirtiendo sus caracteres a bytes (Latin-1 tal cual; los 27 a su byte 0x80–0x9F) y decodificándolos como UTF-8 (`decodeURIComponent` sobre `%XX`, que lanza si es inválido). Si un tramo no decodifica, se deja igual; los demás tramos se reparan. Sin `TextDecoder` (jsdom de CRA4 no lo garantiza). Así un carácter suelto (`´`) no impide reparar el resto.
Nombre/dirección: `repararCodificacion` → `toLocaleUpperCase('es')` → (dirección: `[º°]`→`.`) → eliminar caracteres fuera de la lista permitida → colapsar espacios y recortar.

- [ ] **Step 4: Run tests to verify they pass**

Run: `CI=true npx react-scripts test --watchAll=false src/utils/texto`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/utils/texto.js src/utils/texto.test.js
git commit -m "Normalizador de textos: codificación, mayúsculas con tildes y teléfonos"
```

---

### Task 2: Formularios guardan con el estándar

**Files:**
- Modify: `src/components/formularioAccionista.js` (`datosValidos`, ~línea 158)
- Modify: `src/utils/accionistas.js` (`planHerederos`, ~línea 60)
- Modify: `src/views/asambleas.jsx` (`agregarRepresentado`, `representanteNombre`, ~línea 217)
- Modify: `src/views/accionista-dashboard.jsx` (`registrarse`, `representanteNombre`, ~línea 127)
- Modify: `src/ayuda/contenido.js` (Persona natural y jurídica: nota "los textos se guardan en MAYÚSCULAS con tildes y Ñ")
- Modify: `CLAUDE.md` (convención: textos con `src/utils/texto.js`)
- Test: `src/utils/accionistas.test.js`

**Interfaces:**
- Consumes: `normalizarCampos`, `CAMPOS_FORMULARIO`, `normalizarNombre` (Task 1).

- [ ] **Step 1: Write the failing test** (en `accionistas.test.js`)

```js
test('planHerederos normaliza el nombre y actualiza herederos con nombre antiguo', () => {
  const plan = planHerederos([{ id: 'H1', her_identificacion: '111', her_nombre: 'ana pÃ©rez' }],
    [{ her_identificacion: '111', her_nombre: 'ana pÃ©rez' }, { her_identificacion: '222', her_nombre: ' luis  muñoz ' }]);
  expect(plan.actualizar).toEqual([{ id: 'H1', her_nombre: 'ANA PÉREZ' }]);
  expect(plan.crear).toEqual([{ her_identificacion: '222', her_nombre: 'LUIS MUÑOZ' }]);
});
```

- [ ] **Step 2: Run to verify it fails** — `CI=true npx react-scripts test --watchAll=false src/utils/accionistas` → FAIL (nombre sin normalizar).

- [ ] **Step 3: Implement**
  - `planHerederos`: `her_nombre: normalizarNombre(h.her_nombre || '')`.
  - `datosValidos`: devolver `{ ...datos, ...normalizarCampos(datos, CAMPOS_FORMULARIO) }` sobre el objeto ya armado (incluye `acc_telefonos`/`acc_obs_telefonos` unidos). `acc_nombre_completo` de persona natural se arma en `services/personaNatural.js` con las partes ya normalizadas; persona jurídica toma `pj_razon_social` normalizada (no requieren cambio).
  - `asambleas.jsx` y `accionista-dashboard.jsx`: `representanteNombre: normalizarNombre(...)`.
  - Ayuda y `CLAUDE.md`: una línea cada uno.

- [ ] **Step 4: Run all tests and build** — `CI=true npx react-scripts test --watchAll=false` → PASS; `npm run build` → "Compiled" (solo el aviso antiguo de `manejoAccionistas.js`).

- [ ] **Step 5: Verify in browser (staging)** — Persona natural: escribir "peña garcía" → guardar no es necesario; abrir un accionista existente con texto dañado, "Actualizar accionista" en staging y comprobar que vuelve en MAYÚSCULAS con Ñ.

- [ ] **Step 6: Commit**

```bash
git add src/components/formularioAccionista.js src/utils/accionistas.js src/utils/accionistas.test.js src/views/asambleas.jsx src/views/accionista-dashboard.jsx src/ayuda/contenido.js CLAUDE.md
git commit -m "Formularios guardan nombres, direcciones y teléfonos con el estándar"
```

---

### Task 3: Script `scripts/normalizar-textos.js`

**Files:**
- Create: `scripts/normalizar-textos.js`
- Create: `scripts/normalizar-textos.test.js` (Jest de CRA no corre `scripts/`; usar asserts propios: `node scripts/normalizar-textos.test.js`)

**Interfaces:**
- Consumes: `src/utils/texto.js` (Task 1), cargado con `cargarTexto(): módulo` = leer el archivo, reemplazar `export const|function` por declaraciones y evaluar con `new Function` devolviendo `{ normalizarCampos, CAMPOS_TEXTO }`.
- Produces (exportadas para el test): `planCambios(tabla: string, filas: object[]): {tabla,id,campo,antes,despues}[]` y `planReversion(respaldo: [], actuales: Map<id, fila>): {tabla,id,campo,valor}[]`.
- CLI (mismo patrón que `scripts/cargar-kardex.js`: entorno de `src/aws-exports.js`, `listar` con `nextToken`):
  - sin argumentos: simulación; por tabla y campo, cantidad de cambios y hasta 3 ejemplos enmascarados (letras → `x` salvo el carácter reparado).
  - `--aplicar`: respaldo `scripts/respaldos/textos-<entorno>-<ISO>.json`, luego `update<Tabla>` con `{id, ...campos}` en lotes de 20.
  - `--revertir <archivo>`: aplica `planReversion`.
  - Aborta sin escribir si algún `despues` queda vacío con `antes` no vacío.
- Tablas: `Accionista`, `PersonaNatural`, `PersonaJuridica`, `Conyuge`, `Heredero`, `AccionistasxJunta`.

- [ ] **Step 1: Write the failing test** (`scripts/normalizar-textos.test.js`)

```js
const assert = require('assert');
const { planCambios, planReversion } = require('./normalizar-textos');
const cambios = planCambios('Accionista', [{ id: '1', acc_direccion: 'Av. NÂº 5', acc_pais: 'Ecuador', acc_cuenta_bancaria: '0012' }]);
assert.deepStrictEqual(cambios, [{ tabla: 'Accionista', id: '1', campo: 'acc_direccion', antes: 'Av. NÂº 5', despues: 'AV. N. 5' }]);
const rev = planReversion(
  [{ tabla: 'Accionista', id: '1', campo: 'acc_direccion', antes: 'x', despues: 'X' }, { tabla: 'Accionista', id: '2', campo: 'acc_direccion', antes: 'y', despues: 'Y' }],
  new Map([['Accionista|1', { acc_direccion: 'X' }], ['Accionista|2', { acc_direccion: 'EDITADO' }]]));
assert.deepStrictEqual(rev, [{ tabla: 'Accionista', id: '1', campo: 'acc_direccion', valor: 'x' }]); // no pisa lo editado
console.log('ok');
```

- [ ] **Step 2: Run to verify it fails** — `node scripts/normalizar-textos.test.js` → "Cannot find module".

- [ ] **Step 3: Implement the script** (el bloque CLI solo corre con `require.main === module`, para que el test pueda importarlo).

- [ ] **Step 4: Run test** — `node scripts/normalizar-textos.test.js` → `ok`.

- [ ] **Step 5: Dry run on staging** — `node scripts/normalizar-textos.js` con entorno local `staging` → muestra conteos por tabla/campo coherentes con el diagnóstico del spec (p. ej. `acc_direccion` ~39 reparaciones); no escribe nada.

- [ ] **Step 6: Commit**

```bash
git add scripts/normalizar-textos.js scripts/normalizar-textos.test.js
git commit -m "Script de normalización de textos con simulación, respaldo y reversión"
```

---

### Task 4: Staging (con revisión del usuario)

- [ ] **Step 1:** Simulación en staging y mostrar al usuario conteos y ejemplos enmascarados. Esperar su aprobación.
- [ ] **Step 2:** `node scripts/normalizar-textos.js --aplicar` → "Respaldo: …" y "Actualizados: N".
- [ ] **Step 3:** Repetir simulación → 0 cambios. Revisar en el navegador Accionistas, un reporte Excel y la asistencia de una asamblea.
- [ ] **Step 4:** Probar `--revertir` sobre un respaldo de prueba de un solo registro y volver a aplicar.

### Task 5: Producción (con aprobación del usuario)

- [ ] **Step 1:** Subir `develop` y `main` (despliegue de Task 2) y esperar el job de Amplify en `SUCCEED`.
- [ ] **Step 2:** `amplify env checkout prod`; simulación; mostrar conteos al usuario y esperar aprobación.
- [ ] **Step 3:** `--aplicar`; repetir simulación → 0 cambios; verificar que el libro sigue cuadrando (emitido = accionistas = títulos) y que no quedan valores con `Ã`, `Â` o `â€`.
- [ ] **Step 4:** `amplify env checkout staging` y descartar el cambio de `amplify/backend/backend-config.json`.
