# Migración a Amplify Gen 2 y actualización de librerías

Fecha: 2026-12-29 · Estado: propuesto para aprobación (revisado por un lector-implementador; preguntas abiertas respondidas)

## Intención

Llevar todo el proyecto a **Amplify Gen 2** (backend y librería del frontend) y, en el camino, **quitar las
vulnerabilidades** que reporta `npm audit`. Motivos:

- Gen 1 está en modo mantenimiento y llega a fin de soporte el **1 de mayo de 2027** (guía oficial de migración).
- `npm audit` reporta 1234 vulnerabilidades (84 críticas, 623 altas). Por raíz: `react-scripts` 945 (casi todas de
  herramientas de compilación), `aws-amplify` 186, `jspdf` 40, `exceljs` 38, el resto menores.

**Éxito:** la app funciona igual que hoy en `staging` y luego en `prod`, sobre un backend Gen 2, conservando usuarios
(con sus contraseñas), datos de DynamoDB y documentos de S3; y `npm audit --omit=dev` sin críticas ni altas que tengan
arreglo disponible.

## Metas, no-metas y anti-metas

**Metas**
- Frontend en `aws-amplify` v6 + `@aws-amplify/ui-react` v6, configurado con `amplify_outputs.json`.
- Backend Gen 2 (TypeScript en `amplify/`) generado con la herramienta oficial `amplify gen2-migration`, que mueve los
  recursos existentes (tablas, user pool, bucket) a las pilas Gen 2 sin copiar datos.
- Librerías actualizadas: Node 24 LTS, `react-scripts` 5.0.1, `jspdf` 4 (+ `jspdf-autotable` compatible), `react-router-dom`
  5.3.x más reciente, `overrides` para dependencias internas de `exceljs`.
- Scripts de `scripts/` siguen funcionando contra el backend Gen 2.

**No-metas (decididas)**
- **No se cambia el modelo de acceso del API en esta migración.** Todos los modelos mantienen
  `@auth(rules: [{allow: public}])` / `allow.publicApiKey()`. Cerrar el API (Cognito por grupo, API_KEY solo para
  `Certificado`, scripts con IAM) es el **proyecto siguiente**, ya sobre Gen 2.
- No se cambia el modelo de datos (campos, prefijos, índices) más allá de lo que exija la sintaxis Gen 2.
- No se migra a Vite, MUI v5, React 18 ni TypeScript en `src/`.

**Anti-metas (sería un fracaso aunque “funcione”)**
- Perder o duplicar registros de DynamoDB, objetos de S3 o usuarios de Cognito (o forzar reseteo de contraseñas).
- Que Gen 2 cree tablas nuevas vacías y la app apunte a ellas.
- Romper invariantes del libro (suma de acciones = `cantidadEmitida`, rangos sin solaparse).
- Ejecutar pasos contra `prod` antes de completar y validar el mismo paso en `staging`.

## Situación actual (relevante)

- CRA 4 (webpack 4), React 17, MUI v4, Node 14 / npm 6 en la máquina de desarrollo.
- Amplify Gen 1: `api` (AppSync, 25 modelos, transformador v1 con `@key`, todo `allow: public` con API_KEY), `auth`
  (Cognito, grupos `Administrador`, `BackOffice`, `Aprobador`, `Accionista`, sin MFA, sin identidades no autenticadas),
  `storage` (S3 `imagestorage`). Sin funciones Lambda. Entornos `staging` y `prod`. Sin hosting de Amplify en
  `amplify-meta.json`.
- Uso de la librería en el frontend: 86 `API.graphql`, 17 `Auth.user`, `Storage.put/get/remove` (en
  `services/archivos.js` y `views/asambleas.jsx`), `Amplify.configure(config)` en `index.js`, login con
  `AmplifyAuthenticator`/`onAuthUIStateChange` (`App.js`) y `AmplifySignOut` (`components/header.js`).
- `src/graphql/*.js` son generados por codegen.
- Los 8 scripts de `scripts/` leen `src/aws-exports.js` y llaman a AppSync con `x-api-key`.

## Enfoques considerados

| Enfoque | Qué es | Contra | Decisión |
|---|---|---|---|
| **A. Herramienta oficial `gen2-migration`** | Genera el código Gen 2 desde el proyecto Gen 1 y mueve con CloudFormation *stack refactor* el user pool, identity pool y bucket; las tablas se comparten desde el primer deploy | En *Developer Preview*/beta; la guía pide no correrla en producción sin ensayo | **Elegido** |
| B. Gen 2 a mano referenciando recursos | `referenceAuth`, bucket por nombre, esquema nuevo | Las tablas no se reutilizan fácilmente: copia de datos por script; Cognito/S3 quedan como recursos Gen 1 sin administrar | Descartado |
| C. Gen 2 desde cero | Recursos nuevos y copia de datos | Los usuarios deben resetear contraseña (Cognito no exporta contraseñas); copia total de datos | Descartado |

Elegido A porque es el único que conserva usuarios, datos y documentos sin copiarlos y deja todo administrado por Gen 2.
Su riesgo (preview) se controla ensayando en un entorno clon antes de `staging` y `prod`.

## Diseño

### Fase 1 — Librerías y frontend en v6 (sobre el backend Gen 1 actual)

Se hace primero porque Amplify v6 funciona con Gen 1 y Gen 2, elimina las vulnerabilidades del navegador sin tocar AWS,
y deja la Fase 2 limitada al backend.

1. **Node 24 LTS** en desarrollo (y donde se compile el build). Amplify CLI `@aws-amplify/cli@^14.6.0`.
2. **`react-scripts` 5.0.1** (webpack 5; necesario para compilar Amplify v6). Ajustar lo que rompa el build (polyfills
   de Node que webpack 5 ya no incluye, avisos de ESLint 8).
3. **`aws-amplify` v6 + `@aws-amplify/ui-react` v6**; quitar `@aws-amplify/ui-components`.
   - `index.js`: `Amplify.configure(config)` con `aws-exports.js` (Gen 1) por ahora; en Fase 2 pasa a
     `amplify_outputs.json`.
   - Un cliente GraphQL compartido (`generateClient()`) y reemplazo de las 86 `API.graphql(...)` por
     `cliente.graphql(...)` (misma forma `{ query, variables }`; las respuestas siguen en `.data`). Las queries de
     `src/graphql/*` se regeneran con codegen, no se editan a mano.
   - `Auth.user.username` → usuario obtenido con `getCurrentUser()` (o guardado al iniciar sesión y pasado/leído desde
     un helper); `perfilDe(usuario)` lee `cognito:groups` desde `fetchAuthSession()` (token de id).
   - `Storage.put/get/remove` → `uploadData` / `downloadData` (o `getUrl`) / `remove` **con `path: 'public/<key>'`**:
     Gen 1 guardaba con nivel `public`, así que los objetos existentes viven bajo el prefijo `public/`. Las keys
     guardadas en `ope_documento` y campos de asamblea **no cambian**.
   - Login: `<Authenticator>` de `ui-react` v6 en `App.js` (ocultando el registro, como hoy) y cierre de sesión con
     `signOut()` en `header.js`. La ruta pública `/verificar/<id>` se sigue mostrando antes del login.
4. **`jspdf` 4** y `jspdf-autotable` en la versión compatible; revisar el import `'jspdf-autotable'` + `doc.autoTable`
   (`asambleas.jsx`, `components/certificado.js` y reportes).
5. **`exceljs`**: ya está en la última versión; forzar sus dependencias vulnerables con `overrides` en `package.json`.
6. `react-router-dom` a la última 5.3.x, `@material-ui/*` a sus últimas v4, librerías de testing a versiones compatibles
   con React 17.
7. Verificar: `npm run build`, `npm test`, y prueba manual en `staging` (login por cada perfil, una operación de cada
   tipo ingresada/aprobada/anulada, subir y abrir documentos, certificado + QR, asamblea y reparto de dividendos).

### Fase 2 — Backend Gen 2 con la herramienta oficial

Orden obligatorio: **clon de staging → staging → prod**. Cada comando que toque AWS se ejecuta solo con confirmación
explícita del usuario en ese momento.

1. **Preparación:** CLI 14.6+, Node 24 LTS, `cdk bootstrap` en la cuenta/región, permisos IAM de *stack refactor* (+ los
   de S3 y `dynamodb:UpdateTable` que pide la guía). Respaldo previo: exportación de DynamoDB (PITR o export a S3) de
   todas las tablas, exportación de usuarios/grupos de Cognito (sin contraseñas, como referencia) y versión del bucket.
2. **Ensayo en clon:** `amplify env add` (p. ej. `gen2test`) clonado de `staging` + `amplify push`; cargar datos de
   prueba (ver "Datos del clon"). Ejecutar `amplify gen2-migration assess` y resolver lo que reporte. Si exige transformador v2, pasar
   `@key` → `@index` (y `queryField` → `queryField` equivalente) en Gen 1 primero, con `amplify push` y codegen, y
   verificar que los nombres de queries usados (`accionistasxJuntaByAsamblea`, `dividendosTitulosByAccionista`,
   `certificadosByAccionista`, `titulosxJuntaByAsamblea`, etc.) se mantienen.
3. `lock` → rama `gen2-<env>` → `generate` → ediciones manuales que pida la guía:
   - `data/resource.ts`: **`allow.publicApiKey()` en todos los modelos** (Gen 2 los vuelve privados por defecto) y
     `branchName` para compartir las tablas existentes.
   - `auth/resource.ts`: fijar `UserPoolName` / `IdentityPoolName` explícitos (si no, el deploy puede reemplazar el pool).
   - Mantener los 4 grupos.
4. Deploy de la rama Gen 2, `refactor --to <pila-gen2>`, descomentar `postRefactor()` en `amplify/backend.ts`, fijar
   `bucketName` de S3 y nuevo deploy.
5. Frontend: `Amplify.configure(outputs)` con `amplify_outputs.json`; regenerar `src/graphql/*` desde el esquema Gen 2
   (`npx ampx generate graphql-client-code`) manteniendo los mismos nombres de operaciones.
6. **Scripts:** cambiar la lectura de `src/aws-exports.js` por `amplify_outputs.json` (endpoint y API key en
   `data.url` / `data.api_key`); siguen usando `x-api-key`.
7. Verificación en el clon (mismo recorrido de Fase 1 + conteos): mismo número de registros por tabla antes/después,
   mismos usuarios y grupos, documentos existentes abren, invariantes del libro (scripts de verificación de títulos).
8. Repetir 2–7 en `staging`; luego en `prod` en una ventana acordada. Al final, `amplify gen2-migration retain` para
   desmontar las pilas Gen 1 sin borrar recursos con datos, y eliminar el entorno clon.

### Archivos y documentación a actualizar

- `package.json`, `src/index.js`, `src/App.js`, `src/components/header.js`, servicios y vistas que importan de
  `aws-amplify` (≈28 archivos), `src/graphql/*` (regenerado), `scripts/*.js`, `.gitignore` (`amplify_outputs.json`).
- `CLAUDE.md`: stack (Amplify v6 / Gen 2, CRA 5, Node 24 LTS), comandos (`npx ampx sandbox`, `pipeline-deploy`), archivos
  generados/sensibles nuevos, cómo se llama al API.
- Manual `src/ayuda/contenido.js` solo si cambia algo visible (pantalla de login).

## Riesgos

- Herramienta en preview: puede fallar a mitad del *refactor*. Mitigación: ensayo en clon, respaldos, avanzar un
  entorno a la vez.
- Reemplazo accidental del user pool o bucket si faltan nombres explícitos (reportado por la comunidad).
- `react-scripts` 5 seguirá mostrando avisos de `npm audit` en herramientas de compilación (no llegan al navegador);
  eliminarlos del todo exigiría salir de CRA (no-meta).

## Entorno y operación (respuestas del usuario)

- **Hosting:** Amplify Hosting conectado a Git (configurado desde la consola, por eso no figura en `amplify-meta.json`).
  El backend Gen 2 se despliega con la misma app de Amplify Hosting: cada rama conectada construye backend +
  frontend y genera `amplify_outputs.json` en el build. Revisar/actualizar la configuración de build de la consola
  (Node 24 LTS, comando de backend `npx ampx pipeline-deploy`).
- **Ramas:** `develop` → `staging`, `main` → `prod`. Las ramas `gen2-<env>` que crea la herramienta son temporales:
  al terminar cada entorno, su contenido se integra en `develop` (staging) o `main` (prod) y la rama del entorno en
  Amplify Hosting vuelve a ser `develop`/`main`. El clon de ensayo usa su propia rama temporal.
- **Salida a prod:** la Fase 1 **no sale sola**: se valida en el clon y en `staging`, y llega a `prod` junto con la
  Fase 2 en una sola ventana.
- **Ventana de prod:** un fin de semana (la app se usa lunes a viernes en horario de oficina). Se avisa a los usuarios
  y se congela el ingreso de operaciones desde el viernes al cierre.
- **Cuenta y región:** `staging`, `prod` y el clon en la misma cuenta y región → un solo `cdk bootstrap`.
- **Datos del clon:** datos de prueba (no se copian datos reales de `staging`). Se generan con un script que cree
  accionistas, títulos y operaciones coherentes con los invariantes, más algún documento en S3 y usuarios de prueba en
  cada grupo.

## Plan de reversión en prod (decisión del diseñador, revisable)

- Antes de empezar: PITR activo en todas las tablas + export a S3, versionado del bucket, lista de usuarios/grupos.
- **Punto de no retorno = el `refactor`.** Si algo falla antes (assess, generate, primer deploy Gen 2), se descarta la
  rama Gen 2 y `prod` sigue en Gen 1 sin cambios.
- Si el `refactor` falla a mitad: seguir el procedimiento de recuperación de la guía oficial (revertir el refactor de
  pilas) usando lo ensayado en el clon; los datos no se pierden porque las tablas/bucket/pool no se recrean, solo se
  mueven entre pilas.
- Plazo: si el domingo a mediodía `prod` no pasa la verificación, se revierte a Gen 1 y se reprograma.
- Quien ejecuta los comandos y decide revertir: el usuario responsable del proyecto, con credenciales de
  administrador de la cuenta (permisos de *stack refactor*); Claude prepara y propone cada comando, no los ejecuta sin
  confirmación.

## Decisiones tomadas por el diseñador (revisables)

- **Modos de autorización idénticos a hoy:** `apiKey` por defecto + `iam` adicional (hoy `additionalAuthTypes: AWS_IAM`).
  Se conserva IAM aunque nada conocido lo use, para no romper a un consumidor no inventariado y porque el proyecto
  siguiente (cerrar el API) lo usará para los scripts.
- **API key:** mismo vencimiento que hoy (30 días, `apiKeyAuthorizationMode.expiresInDays: 30`); documentar en
  `CLAUDE.md` cómo se renueva en Gen 2 (nuevo deploy), porque los scripts dependen de ella.
- **`react-scripts` y librerías de testing a `devDependencies`**, para que `npm audit --omit=dev` mida solo lo que llega
  al navegador (criterio de éxito).

## Lo que queda a criterio del implementador

- Cómo exponer el usuario actual a los componentes (helper en `src/components/` vs. pasar por props), siguiendo los
  patrones existentes.
- Versiones exactas compatibles entre sí dentro de los rangos indicados.
- Detalle de los scripts de conteo/verificación antes y después de cada entorno.
