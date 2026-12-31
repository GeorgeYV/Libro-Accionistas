# Libro de Accionistas — UNACEM Ecuador S.A.

Aplicación web para llevar el **libro de accionistas desmaterializado/tokenizado**: registro de accionistas,
títulos (rangos de acciones), operaciones sobre acciones con flujo de aprobación, asambleas, dividendos y reportes.

Idioma del proyecto: **español** (UI, nombres de variables, mensajes y commits).

---

## Stack real (no asumir otro)

- **Create React App 5** (`react-scripts 5.0.1`) sobre **Node 24 LTS** (`.nvmrc`) — sin Vite, sin TypeScript en `src/`.
- **React 17** + `ReactDOM.render`, componentes funcionales con hooks. **React Router v5** (`Switch`, `Route`, `Redirect`).
- **Material-UI v4** (`@material-ui/core`, `@material-ui/lab`, `@material-ui/icons`) + `makeStyles`.
  `@mui/x-data-grid` v4 para tablas. **No** mezclar con MUI v5 (`@mui/material`) ni Tailwind.
- **aws-amplify v6** + **@aws-amplify/ui-react v6** (login): Cognito (auth), AppSync GraphQL (datos, backend DynamoDB), S3 (documentos de respaldo).
  El backend sigue siendo **Amplify Gen 1**; la migración a Gen 2 está planificada en `docs/superpowers/plans/2026-12-29-migracion-amplify-gen2.md`.
- Formularios: estado local con `useState`.
- Documentos: `jspdf` 4 + `jspdf-autotable` 5, usado como `autoTable(doc, …)` (certificados/títulos PDF), `exceljs` (exportaciones), `qrcode.react`.
- Gráficos: `react-minimal-pie-chart` (quórum en asambleas).
- No hay gestor de estado global: cada vista carga sus datos con `API.graphql` en `useEffect`.

## Comandos

```bash
npm start          # dev server en http://localhost:3000
npm run build      # build de producción
npm test           # Jest (react-scripts); actualmente no hay tests escritos
```

Los scripts de `scripts/` se conectan al API mediante `scripts/conexion.js`; `contar-registros.js` valida conteos e invariantes.

No existen scripts de lint/format ni `tsc`. El lint lo ejecuta CRA (`eslintConfig: react-app`) al compilar.
Verificar cambios con `npm run build` (falla si hay errores de sintaxis/imports).

## Estructura

```text
src/
├── App.js                  # Login Amplify + rutas según grupo Cognito
├── index.js                # Amplify.configure(amplify_outputs.json), ThemeProvider, BrowserRouter
├── components/             # layout, header, sidebar (menú por perfil), utilidades
│   └── manejoAccionistas.js  # helpers: obtener accionista completo (PN/PJ/cónyuge), validaciones
├── views/                  # una vista = una pantalla/operación (archivos .jsx grandes, 300–2200 líneas)
├── graphql/                # queries/mutations/subscriptions GENERADOS por Amplify codegen
├── services/               # acceso a datos (API/Storage) por dominio
├── utils/                  # lógica pura con tests (*.test.js)
└── images/                 # logos, fondos de certificado, logobase64.js para PDFs
amplify/data/resource.ts      # backend Gen 2; el esquema (SDL) es la FUENTE DE VERDAD del modelo de datos
```

### Archivos generados / sensibles — no editar a mano
- `src/graphql/*.js`, `src/graphql/schema.json`: se regeneran con `amplify codegen` / `amplify push`
  tras cambiar `schema.graphql`. Si se necesita una query personalizada, crearla en un archivo aparte
  (p. ej. `src/graphql/customQueries.js`), no dentro de los generados.
- `amplify_outputs.json`, `src/amplify_outputs.json`: config del entorno con la API key (gitignored). No commitear ni imprimir su contenido.
- `amplify/#current-cloud-backend`, `amplify-meta.json`, `team-provider-info.json`: estado de Amplify CLI.
- **Nunca** ejecutar `amplify push`, `amplify publish` ni cambiar recursos AWS sin confirmación explícita: afecta datos reales.

## Perfiles (grupos Cognito)

El perfil se lee con `perfilDe(usuario)` (`cognito:groups[0]`) en `App.js`; menús y rutas por perfil están en `src/components/navegacion.js` (`ACCESO`).

| Perfil | Acceso |
|---|---|
| `Administrador` | Mantenimiento completo, parámetros |
| `BackOffice` | Ingreso de operaciones (quedan *Pendiente*) |
| `Aprobador` | Revisa en `blotter` y aprueba / rechaza / anula |
| `Accionista` | Solo `accionista-dashboard` (sus acciones, certificado y registro en asambleas) |

El control de acceso es **solo en el frontend**; el API usa `@auth(rules: [{allow: public}])` (API_KEY).
Al agregar pantallas: registrar la vista en `VISTAS` (`App.js`) y su ruta/menú en `ACCESO` de `navegacion.js` para cada perfil que la use.
Cada pantalla tiene su manual en `src/ayuda/contenido.js` (vista `/ayuda`, botón ? del header); el test `contenido.test.js` falla si una ruta de `ACCESO` no tiene sección de ayuda. Los perfiles de cada sección y la matriz de permisos se calculan desde `ACCESO`. Un usuario sin grupo ve "Usuario sin perfil asignado".

---

## Modelo de dominio

Prefijos de campos por entidad: `acc_` Accionista, `tit_` Titulo, `ope_` Operacion, `pn_` PersonaNatural,
`pj_` PersonaJuridica, `her_` Heredero, `tit_ope_` TituloPorOperacion, `acc_ope_` AccionistaOperacion. Respetarlos.

- **Accionista** (`id` = número de identificación). `acc_tipo_persona`: 0 natural, 1 jurídica (datos extra en
  `PersonaNatural`/`PersonaJuridica`/`Conyuge` con el mismo `id`). `acc_cantidad_acciones`, `acc_participacion`
  (= acciones / `cantidadEmitida`). `acc_tipo_acciones`: 0 ordinarias sin canjear, 1 canjeadas.
  `acc_estado`: 0 heredero (creado por posesión efectiva, ficha incompleta), 1 activo, 2 inactivo (sin acciones),
  3 bloqueado. Las operaciones ajustan el estado con `estadoSegunAcciones` (`utils/operaciones.js`): sin acciones →
  inactivo; inactivo que recibe acciones → activo. Un heredero pasa a activo al guardar su ficha (`estadoAlGuardarFicha`).
  Posesión efectiva: un heredero que ya es accionista debe tener ficha completa (`problemasHeredero`), salvo que siga
  como heredero o esté inactivo sin acciones: entonces recibe en estado Heredero. Se valida al ingresar, al enviar y al aprobar.
- **Titulo**: bloque contiguo de acciones `tit_desde`..`tit_hasta` (`tit_acciones`) de un accionista.
  Árbol jerárquico vía `tit_padre` / `tit_nivel`. El título raíz tiene id fijo **`IDTituloPadreDeTodos`** y su
  `tit_hasta` = total emitido. `tit_estado`: 1 activo, 0 bloqueado.
- **Operacion** + tablas puente `AccionistaOperacion` (quién participa, `acc_ope_detalle`) y `TituloPorOperacion`
  (qué títulos y cuántas acciones).
- **Parametro** (id `'1'`): `cantidadEmitida`, valor nominal, SBU, modelos de carta y reglas de retención. `ParametroArchive`, `AccionistaArchive`: históricos (la app no los usa).
- Otros: `Asamblea`, `AccionistasxJunta` (índice `byAsamblea`), `DividendoNuevo`, `DetalleDividendo`,
  `DividendosTitulos`, `Heredero`, `Certificado`, `Pais`/`Provincia`/`Ciudad`.

### Códigos de operación (`ope_tipo`) — vista de ingreso

| Código | Tipo | Vista |
|---|---|---|
| 0 | Aumento de Capital | `aumentocapital.jsx` |
| 1 | Bloqueo | `bloqueo.jsx` |
| 2 | Canje | `canje.jsx` |
| 3 | Cesión | `cesion.jsx` |
| 4 | Desbloqueo | `desbloqueo.jsx` |
| 5 | Donación | `donacion.jsx` |
| 6 | Posesión Efectiva | `posesionefectiva.jsx` |
| 7 | Testamento | `testamento.jsx` |

`ope_estado`: 0 Pendiente, 1 Aprobada, 2 Rechazada, 3 Anulada. `ope_motivo_rechazo`: -1 sin rechazo, 1..n según
`motivoRechazo` en `blotter.jsx`.

### Ciclo de vida de una operación
1. **Ingreso** (vista de la operación): crea `Operacion` con `ope_estado: 0`, `ope_ingresador = nombreUsuario()` (`services/sesion.js`),
   + `AccionistaOperacion` + `TituloPorOperacion`. Los documentos se suben a S3 con `subirArchivo` (`services/archivos.js`); en
   `ope_documento` se guarda la key sin prefijo (el objeto queda en `public/<key>`). **Al ingresar no se mueven acciones.**
2. **Aprobación** (`blotter.jsx`, perfil Aprobador): aquí se aplican los efectos — se parten títulos (se reduce el
   título origen y se crea uno hijo con `tit_padre`/`tit_nivel + 1` para el cesionario), se actualizan
   `acc_cantidad_acciones`, `acc_participacion` de todos los accionistas y `Parametro.cantidadEmitida` cuando cambia el capital.
3. **Rechazo**: solo cambia `ope_estado: 2` + motivo/observación.
4. **Anulación** (`ope_estado: 3`): revierte exactamente los efectos de la aprobación (`anular` en `services/aprobacion.js`;
   todos los tipos, incluida la posesión efectiva). Si los títulos cambiaron después, se rechaza con un mensaje en vez de forzarla.
   Exige un motivo (`MOTIVOS_ANULACION` + detalle, `textoAnulacion`) que se guarda en `ope_motivo_anulacion`.
5. **Históricas** (`ope_ingresador = 'Carga histórica Kardex'`, `esHistorica`): cargadas del Kárdex de la Superintendencia
   con `scripts/cargar-kardex.js` como aprobadas, sin títulos ni movimiento de acciones; solo consulta, no se anulan.

Al agregar o modificar un tipo de operación, tocar siempre: vista de ingreso, `ope_tipo_letras` y los `switch` de
aprobar/anular en `blotter.jsx`, documentos requeridos mostrados en el diálogo de revisión, y el sidebar.

## Invariantes de negocio (verificar en cada cambio)

- Suma de `tit_acciones` de títulos activos de un accionista = `acc_cantidad_acciones`.
- Suma de acciones de todos los accionistas = `IDTituloPadreDeTodos.tit_hasta` = `Parametro.cantidadEmitida`.
- Los rangos `tit_desde..tit_hasta` no se solapan y `tit_hasta - tit_desde + 1 = tit_acciones`.
- Toda aprobación tiene su anulación simétrica; nunca dejar una operación aprobada sin forma de revertirse.
- No se opera sobre accionistas/títulos bloqueados (`acc_estado 3` / `tit_estado 0`), salvo Desbloqueo.
- Las acciones son enteros (`Int`); participación es `Float` — evitar redondeos al mostrar/calcular dividendos.

## Dividendos (varios repartos por año)

- Cada reparto (`DetalleDividendo`) nace de una asamblea `Realizada` cuya votación del tema `Asamblea.temaDividendo`
  resultó aprobada (`resultadoVotacion`: mayoría de acciones presentes en `AccionistasxJunta`). Una asamblea reparte uno
  o varios años (`Asamblea.dividendoPeriodos`, un reparto por año; queda `DividendoGenerado` al repartirlos todos) a los
  accionistas de `Asamblea.dividendoBeneficiarios` (JSON de ids; null = presentes). Pestaña Dividendos de la asamblea.
- Tipo de reparto (`DetalleDividendo.ddiv_tipo`): `General` (null en los antiguos) sube el nivel general del año (suma de
  sus %); `Grupo` no lo sube. Nivel del reparto = nivel general + su %; cada acción cobra hasta ese nivel. Valor por
  acción = (dividendo del año − asignado) ÷ (acciones base − cubiertas).
- Al **cerrar el quórum** se guarda una foto de todo el libro en `TituloxJunta` (rango, acciones, estados); si no
  existe, se toma al finalizar la asamblea. El reparto usa **solo los títulos de los beneficiarios** (lista de la asamblea o, sin lista, los presentes); los
  ausentes se ponen al día con el % acumulado en un reparto posterior al que asistan.
- Asambleas en `Realizada` o `DividendoGenerado` no permiten cambiar asistencia ni votos (`asambleaCerrada`).
- Asistencia (`asambleas.jsx`): lista virtual de accionistas activos con acciones > 0; solo se crea un registro
  `AccionistasxJunta` al marcar Presente (uno a uno o con "Marcar todos presentes", en lotes) o agregar con representante. Leer registros con `accionistasxJuntaByAsamblea`
  (índice), nunca con `listAccionistasxJuntas` + filtro (recorre toda la tabla).
- Tramos (`DividendosTitulos`) de un accionista: leer con `dividendosTitulosByAccionista` (índice `byAccionista`), no con
  `listDividendosTitulos` + filtro. `div_tit_accionista_id` nunca debe quedar vacío (`''`): DynamoDB rechaza la escritura.
- Cambios de dueño (cesión, donación, testamento, posesión efectiva y anulaciones) pasan al nuevo dueño los tramos de
  dividendo **pendientes** de esas acciones (`actualizarDividendosPorTransferencia`); los pagados no se tocan.
- El control es **por rango de acciones y porcentaje**: `DividendosTitulos` guarda `div_tit_periodo`/`desde`/`hasta`/
  `acciones`/`porcentaje` (% del dividendo anual que ese tramo pagó; null = 100).
- Cada reparto declara un % del dividendo anual (`DetalleDividendo.ddiv_porcentaje`; puede ser 0). Cada acción de los
  beneficiarios cobra lo que le falta para llegar al nivel del reparto: quien faltó se pone al día en el siguiente, quien
  cobró más en un reparto a un grupo no vuelve a cobrar, y una acción nunca cobra dos veces aunque cambie de dueño.
  Cálculo puro en `src/utils/dividendos.js`.
- Meta: 100% declarado y 100% cubierto (acciones × %) de `DividendoNuevo.div_acciones_base` en el año.
- `Parametro.valorNominal` se usa para mostrar el capital (acciones × valor nominal); el reparto es proporcional a acciones.
- El flujo antiguo "Nuevo Dividendo" y su modelo `DividendosAccionista` se eliminaron.
- **Aumento de capital en el año:** se actualiza `div_acciones_base` y los repartos restantes se calculan con el
  nuevo valor por acción.
- **Accionistas o títulos bloqueados:** se calculan, pero quedan `div_tit_estado = 'Retenido'`; el pago requiere
  aprobación en el botón Pagar de la vista dividendos.
- Retención: sobre lo acumulado del beneficiario en el año, con las reglas de `Parametro.reglasRetencion` (pestaña
  Parámetros; primera regla que coincide por persona/residencia/nacionalidad). Base imponible = dividendo acumulado del
  año − rebaja (`sbu` de la regla × SBU), mínimo 0; retención = base × % (`desgloseRetencion`). La rebaja va una vez por período. Lógica en
  `src/utils/retencion.js`; sin reglas guardadas se usan `REGLAS_INICIALES` (equivalentes a la regla anterior).
  Cada reparto guarda la copia usada en `DetalleDividendo.ddiv_reglas_retencion`.
- Países: catálogo en la tabla `Pais` (Parámetros → Países; carga inicial con `scripts/cargar-paises.js`). Los accionistas
  guardan el **nombre** del país (no el id); por eso un país no se renombra ni se borra, solo se desactiva. `Pais.paraisoFiscal`
  alimenta la residencia "Paraíso fiscal" de las reglas (`mapaAccionistas` marca `acc_paraiso_fiscal`). Si el catálogo no
  carga, los formularios usan `PAISES_RESPALDO`.

## Certificados y verificación pública (QR)

- Cada impresión del certificado (`components/certificado.js`) crea un `Certificado` (uuid) y el QR apunta a
  `<origen>/verificar/<id>`. `App.js` muestra `views/verificacion.jsx` **antes** del login: es la única ruta pública.
- La página hace una sola consulta `getCertificado` por id (con solo los campos que muestra) y la guarda en
  `sessionStorage`; no lista ni busca. El certificado guarda la identificación enmascarada.
- Al aprobar o anular cualquier operación, los certificados vigentes de los accionistas involucrados pasan a
  `SinVigencia` (`quitarVigencia` en `services/aprobacion.js`). Mantenerlo al agregar tipos de operación.

## Convenciones y cuidados al escribir código

- Seguir el patrón existente de la vista que se edita (MUI v4 `makeStyles`, `Snackbar` + `Alert` para feedback,
  `CircularProgress`/`LinearProgress` para carga). No introducir nuevas librerías de UI/estado sin pedirlo.
- Llamadas al API: `await API.graphql({ query, variables })` con `API` de `services/cliente.js` (las vistas nunca importan de
  `aws-amplify`) y las queries de `../graphql/*`.
  Siempre `await` (o `await Promise.all(...)`) en mutaciones que modifican acciones: hay código heredado que lanza
  `Promise.all` sin `await` (ej. `canje.jsx`) — no copiar ese patrón.
- Listados: se usa `limit: 1000` sin paginar. Para datos que pueden crecer (operaciones, títulos, archivos históricos)
  paginar con `nextToken`.
- No hay transacciones: una aprobación son varias mutaciones secuenciales. Ordenar las escrituras para minimizar
  estados inconsistentes y devolver `true/false` como hacen las funciones `operacion*` del blotter.
- Fechas: se guardan como string `d-m-yyyy` (`ope_fecha`). Mantener el formato al crear registros existentes.
- Comparaciones: el código heredado usa `==`; en código nuevo usar `===` cuidando que los valores comparados tengan el
  mismo tipo (algunos códigos llegan como string, p. ej. `motivoRechazo.value`).
- Quitar `console.log` de datos personales (identificaciones, cuentas bancarias) en código nuevo.
- Las vistas son muy grandes: hacer cambios acotados y leer la sección relevante antes de editar; extraer helpers
  reutilizables a `src/components/` (como `manejoAccionistas.js`) en vez de duplicar lógica.
- Datos personales y bancarios de accionistas: no exponerlos en logs, URLs ni mensajes de error.
- Textos (nombres, direcciones, banco, teléfonos): estándar MAYÚSCULAS con tildes y Ñ con `src/utils/texto.js`
  (`normalizarCampos` + `CAMPOS_FORMULARIO`/`CAMPOS_TEXTO`), al guardar y en `scripts/normalizar-textos.js`. Países no se tocan.

## Git

- Rama de trabajo: `develop`; principal: `main`. Commits cortos en español.
