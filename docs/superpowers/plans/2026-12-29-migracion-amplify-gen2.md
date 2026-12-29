# Migración a Amplify Gen 2 y actualización de librerías — Plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Frontend en Amplify JS v6 con librerías sin vulnerabilidades de runtime, y backend Gen 1 migrado a Gen 2 con la
herramienta oficial conservando usuarios, datos y documentos (clon → staging → prod).

**Architecture:** Fase 1 cambia solo el frontend y los scripts, sobre el backend Gen 1 actual, concentrando el acceso a
Amplify en dos módulos nuevos (`services/cliente.js`, `services/sesion.js`) para que las vistas casi no cambien.
Fase 2 es un procedimiento operativo con `amplify gen2-migration`; cada comando contra AWS lo ejecuta el usuario tras
confirmarlo. La Fase 1 llega a `prod` junto con la Fase 2.

**Tech Stack:** CRA 5 (`react-scripts` 5.0.1), React 17, MUI v4, `aws-amplify` v6, `@aws-amplify/ui-react` v6,
Amplify Gen 2 (`@aws-amplify/backend`, `ampx`), Node 24 LTS, `jspdf` 4 + `jspdf-autotable` 5, `exceljs` 4.4.

**Spec:** `docs/superpowers/specs/2026-12-29-migracion-amplify-gen2-design.md`

## Global Constraints

- Node 24 LTS (`.nvmrc` = `24`); Amplify CLI `@aws-amplify/cli@^14.6.0`; `aws-amplify` ≥ 6.16.2; `@aws-amplify/ui-react` ^6.
- **Sin cambio de acceso al API:** todos los modelos `allow.publicApiKey()`; modo por defecto `apiKey` con
  `expiresInDays: 30`; modo adicional `iam`.
- No cambiar campos, prefijos ni nombres de queries/índices (`accionistasxJuntaByAsamblea`,
  `dividendosTitulosByAccionista`, `certificadosByAccionista`, `titulosxJuntaByAsamblea`, `AccionistaArchive…`).
- Las keys de S3 guardadas en la base no cambian; los objetos viven en `public/<key>` (nivel `public` de Gen 1).
- `src/graphql/*` solo se regenera con codegen, nunca a mano.
- Ningún comando que toque AWS (`amplify push/env add`, `gen2-migration *`, `ampx pipeline-deploy`, `cdk bootstrap`,
  cambios en consola) se ejecuta sin confirmación explícita del usuario en ese momento. Orden: clon → `staging` → `prod`.
- Clon de ensayo con **datos de prueba**, nunca datos reales.
- `react-scripts` y librerías de testing en `devDependencies`. Éxito: `npm audit --omit=dev` sin críticas ni altas con
  arreglo disponible.
- No migrar a Vite, MUI v5, React 18 ni TypeScript en `src/`. UI, mensajes y commits en español.
- Sin `console.log` de datos personales en código nuevo.

## Review Focus

1. **Documentos existentes en S3** subidos con Gen 1 (clave sin prefijo en la base, objeto en `public/…`) deben abrirse
   y borrarse igual tras v6 y tras el refactor. → Test en Task 4 (`rutaS3`), verificación en Tasks 11, 14, 15.
2. **Usuario sin grupo** o con grupo desconocido debe seguir viendo "Usuario sin perfil asignado", no la app ni una
   pantalla en blanco. → Tests en Task 3 (`perfilDe`, `cargarSesion`).
3. **Recargar la página con sesión iniciada**: la app abre directo en el inicio del perfil, y las vistas que leen el
   usuario al montarse (`blotter`, `accionista-dashboard`) no reciben `''`. → Test en Task 3 (`nombreUsuario` tras
   `cargarSesion`) y App renderiza vistas solo después de cargar la sesión.
4. **Verificación pública `/verificar/<id>` sin login** debe funcionar con la API key en Gen 1 y en Gen 2. → Paso de
   verificación en Tasks 7, 11, 14, 15.
5. **Script de datos de prueba apuntando a staging/prod** por error: debe negarse. → Test en Task 8
   (`validarEntornoPrueba`).

---

## FASE 1 — Librerías y frontend v6 (backend Gen 1)

### Task 1: Node 24 LTS y CRA 5

**Files:**
- Create: `.nvmrc`
- Modify: `package.json`, `package-lock.json`

- [ ] **Step 1:** Crear `.nvmrc` con `24`; usar Node 24 LTS localmente (`node -v` → `v24.x`).
- [ ] **Step 2:** `npm install --save-dev react-scripts@5.0.1`; mover `@testing-library/*` a `devDependencies`
  (versiones compatibles con React 17: `@testing-library/react@12`, `jest-dom@6`, `user-event@14`).
- [ ] **Step 3:** `npm run build`. Expected: `Compiled successfully` (o solo warnings). Corregir lo que rompa webpack 5
  / ESLint 8 sin cambiar comportamiento.
- [ ] **Step 4:** `npm test -- --watchAll=false`. Expected: todos los tests PASS (mismos que antes).
- [ ] **Step 5:** Commit `Node 24 LTS y react-scripts 5`.

### Task 2: Cliente GraphQL v6

**Files:**
- Create: `src/services/cliente.js`
- Modify: `package.json`, los 18 archivos con `import { API … } from 'aws-amplify'`, `src/index.js`,
  `src/services/fotoTitulos.test.js`
- Remove dep: `@aws-amplify/ui-components`

**Interfaces:**
- Produces: `export const API = { graphql(operacion: {query, variables?, authMode?}) : Promise<{data}> }` en
  `src/services/cliente.js`. Llama a `generateClient()` de `aws-amplify/api` la primera vez (perezoso: después de
  `Amplify.configure`). Misma forma de respuesta y de error (rechaza con `{data, errors}`) que v4.

- [ ] **Step 1:** `npm install aws-amplify@^6.16.2 @aws-amplify/ui-react@^6`; `npm uninstall @aws-amplify/ui-components`.
- [ ] **Step 2:** En `src/services/fotoTitulos.test.js` cambiar el mock a `jest.mock('./cliente', () => ({ API: { graphql: jest.fn() } }))`
  e importar `API` de `./cliente`. Run: `npm test -- --watchAll=false src/services/fotoTitulos` → FAIL (fotoTitulos aún
  importa de `aws-amplify`).
- [ ] **Step 3:** Crear `src/services/cliente.js`; reemplazar en todos los archivos `import { API } from 'aws-amplify'`
  por la ruta relativa a `services/cliente` (dejar `Auth`/`Storage` para Tasks 3 y 4). `src/index.js`:
  `import { Amplify } from 'aws-amplify'` + `Amplify.configure(config)` (sigue `aws-exports`).
- [ ] **Step 4:** `npm test -- --watchAll=false` → PASS; `grep -rn "from 'aws-amplify'" src` solo muestra `index.js`
  y los imports de `Auth`/`Storage` pendientes.
- [ ] **Step 5:** Commit `Cliente GraphQL de Amplify v6`.

### Task 3: Sesión y login con Authenticator v6

**Files:**
- Create: `src/services/sesion.js`, `src/services/sesion.test.js`
- Modify: `src/components/navegacion.js`, `src/components/navegacion.test.js`, `src/App.js`,
  `src/components/header.js`, `src/components/estilosCustomAmplify.css`, y los 9 usos de `Auth.user`
  (`certificado.js`, `operacionTitulos.js`, `operacionTransferencia.js`, `accionista-dashboard.jsx`, `aumentocapital.jsx`,
  `ayuda.jsx`, `blotter.jsx`, `dividendos.jsx`, `posesionefectiva.jsx`)

**Interfaces:**
- Produces (`src/services/sesion.js`):
  - `cargarSesion(): Promise<{ username: string, grupos: string[] }>` — `getCurrentUser()` + `fetchAuthSession()`;
    grupos de `tokens.accessToken.payload['cognito:groups']` (o `[]`); guarda el resultado en el módulo.
  - `usuarioSesion(): { username, grupos } | null` y `nombreUsuario(): string` (`''` si no hay sesión cargada).
  - `cerrarSesion(): Promise<void>` — `signOut()` y limpia lo guardado.
- Produces: `perfilDe(usuario: { grupos?: string[] } | null): string | null` (primer grupo o `null`).

- [ ] **Step 1: Tests que fallan.** `navegacion.test.js`: el helper pasa a `({ grupos })`;
  `perfilDe({ grupos: ['Aprobador','Otro'] }) === 'Aprobador'`, `perfilDe({ grupos: [] }) === null`,
  `perfilDe(null) === null`. `sesion.test.js` con `jest.mock('aws-amplify/auth')`:
  - `cargarSesion()` con `getCurrentUser → {username:'ana'}` y payload `{'cognito:groups':['BackOffice']}` resuelve
    `{username:'ana', grupos:['BackOffice']}` y después `nombreUsuario() === 'ana'`.
  - payload sin `cognito:groups` → `grupos: []`.
  - `nombreUsuario() === ''` antes de cargar y después de `cerrarSesion()`.
- [ ] **Step 2:** `npm test -- --watchAll=false src/services/sesion src/components/navegacion` → FAIL.
- [ ] **Step 3:** Implementar `sesion.js` y el nuevo `perfilDe`. `App.js`: `<Authenticator hideSignUp>` de
  `@aws-amplify/ui-react` (con `import '@aws-amplify/ui-react/styles.css'`, encabezado "Ingreso al Libro de
  Accionistas", botón "Iniciar Sesión" vía `components`/`I18n` en español) dentro de `Ingreso`; `App` usa
  `useAuthenticator((c) => [c.authStatus])` bajo `<Authenticator.Provider>` (en `index.js` o `App`), y cuando
  `authStatus === 'authenticated'` llama `cargarSesion()` y **no renderiza `Layout` hasta tenerla** (muestra
  `Cargando`). La ruta `/verificar/<id>` sigue antes de todo. `SinPerfil` y `header.js` usan un botón MUI
  "Cerrar sesión" que llama `cerrarSesion()`. Reemplazar `Auth.user ? Auth.user.username : ''` por `nombreUsuario()`
  y `perfilDe(Auth.user)` por `perfilDe(usuarioSesion())`. Ajustar colores del Authenticator en
  `estilosCustomAmplify.css` (`--amplify-colors-brand-primary-*` ≈ `#828282`).
- [ ] **Step 4:** `npm test -- --watchAll=false` → PASS; `grep -rn "Auth\." src` → sin resultados; `npm run build` OK.
- [ ] **Step 5:** Commit `Login y sesión con Amplify v6`.

### Task 4: Documentos en S3 con Storage v6

**Files:**
- Modify: `src/services/archivos.js`, `src/views/asambleas.jsx`
- Test: `src/services/archivos.test.js` (nuevo)

**Interfaces:**
- Produces (`src/services/archivos.js`): `rutaS3(nombre: string): string` (= `'public/' + nombre`),
  `eliminarArchivo(nombre: string): Promise<void>`; `subirArchivo` y `abrirArchivo` mantienen su firma.

- [ ] **Step 1: Tests que fallan** (`jest.mock('aws-amplify/storage')`, `jest.mock('uuidv4', () => ({ uuid: () => 'U' }))`):
  - `rutaS3('abc.pdf') === 'public/abc.pdf'`.
  - `subirArchivo(pdfFalso)` llama `uploadData` con `{ path: 'public/Udoc.pdf', data: pdfFalso, options: { contentType: 'application/pdf' } }` y resuelve `'Udoc.pdf'` (la key **sin** prefijo).
  - `eliminarArchivo('Udoc.pdf')` llama `remove({ path: 'public/Udoc.pdf' })`.
  - `abrirArchivo('x.pdf')` con `downloadData` rechazando → error "El documento no se encuentra en el almacenamiento. Vuelva a subirlo."
- [ ] **Step 2:** `npm test -- --watchAll=false src/services/archivos` → FAIL.
- [ ] **Step 3:** Implementar con `uploadData(...).result`, `downloadData({ path }).result` → `body.blob()` (en lugar de
  `archivo.Body`), `remove`. `asambleas.jsx`: `Storage.remove(...)` → `eliminarArchivo(...)`. Quitar el
  `console.log` del error de descarga.
- [ ] **Step 4:** `npm test -- --watchAll=false` → PASS; `grep -rn "Storage\." src | grep -v sessionStorage` → vacío;
  `grep -rn "from 'aws-amplify'" src` → solo `index.js`.
- [ ] **Step 5:** Commit `Documentos S3 con Amplify v6`.

### Task 5: jsPDF 4, exceljs y resto de librerías

**Files:**
- Modify: `package.json`, `package-lock.json`, `src/views/asambleas.jsx` (y cualquier otro uso de `autoTable`)

- [ ] **Step 1:** `npm install jspdf@^4 jspdf-autotable@^5 react-router-dom@^5.3 @material-ui/core@^4 @material-ui/icons@^4 @material-ui/lab@4.0.0-alpha.61`.
- [ ] **Step 2:** `asambleas.jsx`: `import autoTable from 'jspdf-autotable'` y `autoTable(doc, {...})` en lugar de
  `doc.autoTable({...})` (y `doc.lastAutoTable` sigue igual). Revisar `components/certificado.js` y reportes con jsPDF.
- [ ] **Step 3:** `npm audit --omit=dev --json` → identificar paquetes vulnerables bajo `exceljs` (y otros sin arreglo
  directo) y fijarlos en `"overrides"` de `package.json` a la versión parcheada; `npm install`.
- [ ] **Step 4:** `npm audit --omit=dev` → sin `critical`/`high` con arreglo disponible (anotar en el commit las que
  queden sin arreglo). `npm run build` y `npm test -- --watchAll=false` OK.
- [ ] **Step 5:** Generar en local un PDF de asamblea, un certificado y una exportación Excel de reportes; abren
  bien. Commit `jsPDF 4, overrides de exceljs y librerías actualizadas`.

### Task 6: Conexión común de los scripts (Gen 1 y Gen 2)

**Files:**
- Create: `scripts/conexion.js`, `scripts/conexion.test.js`
- Modify: los 8 scripts de `scripts/` que leen `src/aws-exports.js`

**Interfaces:**
- Produces (`scripts/conexion.js`, CommonJS):
  - `leerConexion(raiz: string): { endpoint: string, apiKey: string, origen: 'amplify_outputs.json' | 'aws-exports.js' }` —
    usa `amplify_outputs.json` (`data.url`, `data.api_key`) si existe en `raiz`, si no `src/aws-exports.js`.
  - `gql(query: string, variables?: object): Promise<object>` — POST con `x-api-key`, rechaza con los errores
    recortados a 400 caracteres (comportamiento actual), nunca imprime la API key.

- [ ] **Step 1: Test que falla** (`node scripts/conexion.test.js`, con `assert` y carpetas temporales en `os.tmpdir()`):
  con solo `src/aws-exports.js` → `origen 'aws-exports.js'` y endpoint/apiKey leídos; con ambos archivos → gana
  `amplify_outputs.json`; sin ninguno → lanza error que menciona ambos nombres.
- [ ] **Step 2:** Run `node scripts/conexion.test.js` → FAIL.
- [ ] **Step 3:** Implementar y reemplazar en cada script su bloque propio de lectura de config + `gql` por
  `require('./conexion')`. Donde un script lee `local-env-info.json` para mostrar el entorno, mantenerlo.
- [ ] **Step 4:** `node scripts/conexion.test.js`, `node scripts/completar-cedulas.test.js`,
  `node scripts/normalizar-textos.test.js` → OK. `node scripts/cargar-paises.js` (simulación, sin `--aplicar`) contra
  `staging` funciona igual que antes.
- [ ] **Step 5:** Commit `Scripts: conexión común compatible con amplify_outputs.json`.

### Task 7: Validación de Fase 1 en staging (Gen 1)

- [ ] **Step 1 (usuario, consola Amplify Hosting):** en la app de Hosting, rama `develop`, fijar Node 24 LTS en la
  configuración de build (imagen/`nvm use 24`). Confirmar antes de cambiarlo.
- [ ] **Step 2:** Push de `develop` (con confirmación) → build de Hosting OK.
- [ ] **Step 3: Recorrido en staging**, por cada perfil (Administrador, BackOffice, Aprobador, Accionista) y un usuario
  sin grupo: login, recarga con sesión iniciada, cierre de sesión; ingreso + aprobación + anulación de una operación de
  cada tipo; subir y abrir un documento nuevo **y uno antiguo**; certificado + abrir su QR en ventana privada
  (`/verificar/<id>` sin login); asamblea (asistencia, PDF) y un reparto de dividendos; exportación Excel.
- [ ] **Step 4:** Anotar resultados en el PR/commit. Fase 1 no se mezcla a `main` todavía.

---

## FASE 2 — Backend Gen 2 (herramienta oficial)

### Task 8: Datos de prueba para el clon

**Files:**
- Create: `scripts/generar-datos-prueba.js`, `scripts/generar-datos-prueba.test.js`

**Interfaces:**
- Consumes: `gql` de `scripts/conexion.js`.
- Produces:
  - `generarDatos({ accionistas: number, acciones: number }): { Parametro, Accionista[], PersonaNatural[], Titulo[] }` —
    puro; incluye el título raíz `IDTituloPadreDeTodos` con `tit_hasta = acciones totales`, `Parametro` id `'1'` con
    `cantidadEmitida` igual, un accionista bloqueado (`acc_estado 3`) y uno persona jurídica; nombres claramente
    ficticios ("PRUEBA …") en MAYÚSCULAS.
  - `validarEntornoPrueba(envName: string): void` — lanza si `envName` es `staging` o `prod` o no empieza por `gen2test`.
  - CLI: `node scripts/generar-datos-prueba.js` simula; `--aplicar` crea los registros en el entorno de
    `amplify/.config/local-env-info.json` tras `validarEntornoPrueba`.

- [ ] **Step 1: Tests que fallan** (`node scripts/generar-datos-prueba.test.js`): para `generarDatos({accionistas: 20, acciones: 10000})`:
  suma de `tit_acciones` de títulos activos de cada accionista = su `acc_cantidad_acciones`; suma total =
  `Parametro.cantidadEmitida` = raíz `tit_hasta` = 10000; rangos sin solaparse y `tit_hasta - tit_desde + 1 = tit_acciones`;
  `validarEntornoPrueba('staging')` y `('prod')` lanzan, `('gen2test')` no.
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implementar. **Step 4:** Run → OK.
- [ ] **Step 5:** Commit `Script de datos de prueba para el entorno de ensayo`.

### Task 9: Conteo e invariantes antes/después

**Files:**
- Create: `scripts/contar-registros.js`, `scripts/contar-registros.test.js`

**Interfaces:**
- Consumes: `gql` de `scripts/conexion.js`; queries `list*` paginadas con `nextToken`.
- Produces: `resumen(datos: { [modelo]: object[] }): { conteos: {[modelo]: number}, invariantes: { accionesTitulos: boolean, totalEmitido: boolean, rangosSinSolape: boolean } }` — puro;
  CLI imprime el JSON (solo conteos y booleanos, sin datos personales).

- [ ] **Step 1: Test que falla:** con un libro coherente (3 accionistas, raíz, `Parametro`) → los tres invariantes
  `true`; con dos títulos solapados → `rangosSinSolape: false`; con un accionista cuya suma de títulos ≠ acciones →
  `accionesTitulos: false`.
- [ ] **Step 2:** Run `node scripts/contar-registros.test.js` → FAIL. **Step 3:** Implementar (reusar la lógica de
  `src/utils/rangos.js`/`libro.js` si es importable desde Node; si no, mínima). **Step 4:** Run → OK.
- [ ] **Step 5:** Commit `Script de conteo e invariantes para validar la migración`.

### Task 10: Preparación de la cuenta y respaldos (usuario)

- [ ] **Step 1:** `npm install -g @aws-amplify/cli@^14.6.0`; `amplify --version` ≥ 14.6.0.
- [ ] **Step 2 (confirmar):** `npx cdk bootstrap aws://<cuenta>/<región>` (una vez: misma cuenta y región para todo).
- [ ] **Step 3:** Verificar que el usuario/rol que ejecutará tiene permisos de CloudFormation *stack refactor*, lectura
  de versionado/cifrado S3 y `dynamodb:UpdateTable` (lista exacta en la guía oficial vigente).
- [ ] **Step 4 (confirmar, staging y prod):** activar PITR en todas las tablas del API; versionado del bucket;
  exportar lista de usuarios y grupos de Cognito (sin datos personales en el repo: guardar fuera de git).

### Task 11: Ensayo completo en el clon `gen2test`

- [ ] **Step 1 (confirmar):** `amplify env checkout staging`, `amplify env add` → `gen2test`, `amplify push`.
- [ ] **Step 2:** Crear usuarios de prueba en cada grupo del pool de `gen2test`;
  `node scripts/generar-datos-prueba.js --aplicar`; subir un par de documentos desde la app local (Gen 1, v6).
- [ ] **Step 3:** `node scripts/contar-registros.js > scripts/respaldos/gen2test-antes.json` (ver Task 9).
- [ ] **Step 4:** `amplify gen2-migration assess`. Si exige transformador v2 → hacer Task 12 en `gen2test` y volver.
  Resolver cualquier otro bloqueo que reporte (documentarlo en este plan).
- [ ] **Step 5 (confirmar):** `amplify gen2-migration lock`; `git checkout -b gen2-gen2test`; `amplify gen2-migration generate`.
- [ ] **Step 6: Ediciones manuales** en lo generado:
  - `amplify/data/resource.ts`: cada modelo `.authorization((allow) => [allow.publicApiKey()])`;
    `authorizationModes: { defaultAuthorizationMode: 'apiKey', apiKeyAuthorizationMode: { expiresInDays: 30 }, iamAuthorizationMode… }`
    (IAM como modo adicional, según la API vigente); índices secundarios con los mismos `queryField`;
    `branchName` de la guía para reutilizar las tablas.
  - `amplify/auth/resource.ts`: `UserPoolName`/`IdentityPoolName` explícitos (los actuales); grupos
    `Administrador`, `BackOffice`, `Aprobador`, `Accionista`; sin registro público.
  - `amplify/storage/resource.ts`: acceso a `public/*` para usuarios autenticados (lectura, escritura, borrado).
- [ ] **Step 7 (confirmar):** conectar la rama `gen2-gen2test` en Amplify Hosting (Node 24 LTS) y desplegar.
- [ ] **Step 8 (confirmar):** `amplify gen2-migration refactor --to <pila-raíz-gen2>`; descomentar `postRefactor()` en
  `amplify/backend.ts`; fijar `bucketName` existente; nuevo deploy.
- [ ] **Step 9:** Task 13 (frontend a `amplify_outputs.json`) en esta rama, deploy.
- [ ] **Step 10: Verificación:** `node scripts/contar-registros.js > scripts/respaldos/gen2test-despues.json` y `diff` → sin
  diferencias; mismos usuarios/grupos; recorrido de Task 7 Step 3 completo sobre la URL de la rama; documento subido
  antes del refactor se abre.
- [ ] **Step 11:** Escribir en `docs/superpowers/plans/` (anexo `2026-12-29-migracion-amplify-gen2-ensayo.md`) cada
  desviación encontrada respecto de la guía y cómo se resolvió; es el guion para staging y prod.

### Task 12 (condicional): `@key` → `@index` en Gen 1

Solo si `assess` lo exige. Se aplica por entorno, en el orden clon → staging → prod, antes de su migración.

**Files:**
- Modify: `amplify/backend/api/libroaccionistas/schema.graphql`, `amplify/cli.json` / `transform.conf.json`
  (`transformerversion: 2`), `src/graphql/*` (codegen)

- [ ] **Step 1:** Convertir cada `@key(name, fields, queryField)` al `@index(name:, sortKeyFields:, queryField:)` del campo
  equivalente; mantener `queryField` idénticos. Migrar transformador a v2 con `amplify migrate api` si el CLI lo ofrece.
- [ ] **Step 2 (confirmar):** `amplify push` en el entorno; `amplify codegen`.
- [ ] **Step 3:** `git diff src/graphql/queries.js` → los nombres `accionistasxJuntaByAsamblea`,
  `dividendosTitulosByAccionista`, `certificadosByAccionista`, `titulosxJuntaByAsamblea` siguen existiendo;
  `npm test -- --watchAll=false` y `npm run build` OK; recorrido corto (asamblea, dividendos, certificado).
- [ ] **Step 4:** Commit `Esquema: @key a @index (transformador v2)`.

### Task 13: Frontend y codegen con `amplify_outputs.json`

**Files:**
- Modify: `src/index.js`, `.gitignore`, `src/graphql/*` (regenerado), `CLAUDE.md`

- [ ] **Step 1:** `src/index.js`: `import outputs from './amplify_outputs.json'` (ubicación según la config de build
  de Hosting; si se genera en la raíz, configurar `ampx generate outputs --out-dir src`) y `Amplify.configure(outputs)`.
  Quitar el import de `aws-exports`. `.gitignore`: `amplify_outputs.json`, `src/amplify_outputs.json`, `.amplify/`.
- [ ] **Step 2:** `npx ampx generate graphql-client-code --format modelgen`/`graphql-codegen --statement-target javascript --out src/graphql`
  (la opción vigente que produzca `queries.js`/`mutations.js`/`subscriptions.js` en JS); comprobar que los nombres
  exportados que importa el código siguen existiendo: `npm run build` OK.
- [ ] **Step 3:** `CLAUDE.md`: stack (Amplify v6 / Gen 2, CRA 5, Node 24 LTS), comandos (`npx ampx sandbox`,
  `npx ampx generate outputs`), archivos generados/sensibles (`amplify_outputs.json`, `amplify/` en TypeScript),
  renovación de la API key (vence a los 30 días; se renueva con un nuevo deploy), scripts usan `scripts/conexion.js`.
- [ ] **Step 4:** Commit `Frontend configurado con amplify_outputs.json (Gen 2)`.

### Task 14: Migración de staging

- [ ] **Step 1:** Seguir el guion del anexo de ensayo (Task 11 Steps 3–10) para `staging`, con rama `gen2-staging`;
  datos reales: `contar-registros` antes y después, `diff` sin diferencias.
- [ ] **Step 2 (confirmar):** integrar `gen2-staging` en `develop`; reconectar `develop` en Hosting como rama Gen 2
  de `staging`; desconectar `gen2-staging`.
- [ ] **Step 3:** Recorrido completo de Task 7 Step 3 en staging; los usuarios clave lo prueban durante la semana.

### Task 15: Migración de prod (fin de semana)

- [ ] **Step 1:** Aviso a usuarios; viernes al cierre se congela el ingreso de operaciones.
- [ ] **Step 2:** Respaldos frescos (export DynamoDB, versión bucket, lista Cognito); `contar-registros` antes.
- [ ] **Step 3:** Guion del anexo para `prod` con rama `gen2-prod`. Hasta el `refactor` cualquier fallo → descartar
  rama, `prod` sigue en Gen 1. Si a domingo mediodía no pasa la verificación → revertir según la guía y reprogramar.
- [ ] **Step 4:** Verificación: `diff` de conteos sin diferencias, invariantes `true`, recorrido de Task 7 Step 3.
- [ ] **Step 5 (confirmar):** integrar `develop` → `main`; reconectar `main` en Hosting; desconectar `gen2-prod`.
- [ ] **Step 6 (confirmar, días después y con prod estable):** `amplify gen2-migration retain` en cada entorno;
  `amplify env remove gen2test` y borrar su rama. Comprobar que `npm audit --omit=dev` cumple la meta.
