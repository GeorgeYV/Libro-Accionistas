# Normalización de textos (nombres, direcciones y teléfonos)

Fecha: 2026-11-27 · Estado: propuesto para aprobación

## Intención

Los nombres y direcciones guardados en la base se ven mal y no siguen un estándar: hay texto corrupto por mala
codificación ("Ã±" en lugar de "Ñ", "Ã³" en lugar de "Ó", incluso dañado dos veces: "Ãƒ"), mezcla de mayúsculas y
minúsculas, símbolos sueltos (´, º, comillas tipográficas) y espacios sobrantes. Se quiere **un solo estándar** para los
datos existentes y para todo lo que se guarde de ahora en adelante, sin perder información.

Estándar elegido: **MAYÚSCULAS con tildes y Ñ** ("MUÑOZ PÉREZ JOSÉ").

## Diagnóstico (conteo de registros con problemas)

| Campo | Prod (779 acc.) corrupto / sin estándar / espacios | Staging (380 acc.) |
|---|---|---|
| `acc_direccion` | 79 / 406 / 10 | 39 / 350 / 129 |
| `acc_dir_numero` | 30 / 33 / 2 | 29 / 31 / 50 |
| `acc_banco` | 26 / 282 / 0 | 24 / 261 / 0 |
| `acc_telefonos`, `acc_obs_telefonos` | 11 / 8 / 1 | 10 / 51 / 42 |
| `acc_nombre_completo` | 6 / 18 / 42 | 3 / 132 / 34 |
| `pn_*` (nombres y apellidos) | 4 / 32 / 2 | 0 / 25 / 0 |
| `acc_provincia`, `acc_ciudad` | 1 / 0 / 0 | 0 / 728 / 2 |
| `AccionistasxJunta.nombre`, `representanteNombre` | 0 / 127 / 36 | 18 / 757 / 206 |

## Objetivos

1. Reparar la codificación dañada recuperando el carácter original.
2. Dejar en MAYÚSCULAS con tildes y Ñ los campos de nombre y de dirección.
3. Quitar símbolos que no corresponden y espacios sobrantes.
4. Teléfonos: solo dígitos y `+`.
5. Que los formularios guarden siempre con el mismo estándar.
6. Corregir primero staging, revisar, y luego prod.

## No objetivos

- No tocar identificaciones, cuentas bancarias, correos, códigos DECEVALE ni claves de documentos.
- No tocar montos, acciones, títulos, operaciones ni dividendos.
- No tocar certificados ya emitidos (`Certificado`): son documentos históricos; la identificación lleva `*` a propósito.
- No tocar textos libres de asambleas (temas, lugar, enlace) ni parámetros.
- No tocar países (`acc_pais`, `acc_residencia`, `acc_nacionalidad`, `pj_rl_nacionalidad`, `con_nacionalidad`, tabla
  `Pais`): se guardan con el nombre exacto del catálogo ("Ecuador") y las reglas de retención comparan con ese nombre.
- No quitar tildes ni Ñ (descartado: pierde información).

## Anti-objetivos (sería un fracaso aunque "funcione")

- Perder información: cualquier valor cambiado debe poder volver exactamente a su valor original.
- Dañar un valor que estaba bien (por ejemplo, convertir un "Ñ" correcto en otra cosa al "reparar" la codificación).
- Cambiar el significado: siglas y apellidos compuestos ("S.A.", "DE LA TORRE") deben conservarse.

## Enfoques considerados

- **A. Normalizador compartido (elegido).** Funciones puras en `src/utils/texto.js` usadas por los formularios al guardar
  y por un script de migración. Las reglas viven en un solo lugar, con tests.
- **B. Script y formularios por separado.** Descartado: las reglas se desalinean con el tiempo y reaparece el problema.
- **C. Corregir solo al mostrar.** Descartado: Excel, certificados y búsquedas seguirían con los datos dañados.

## Diseño

### 1. `src/utils/texto.js` (funciones puras, sin imports)

- `repararCodificacion(texto)`: si el texto contiene secuencias típicas de UTF-8 leído como Latin-1/Windows-1252
  (`Ã`, `Â`, `â€`), lo decodifica de nuevo; repite hasta 2 veces (daño doble). Solo acepta el resultado si quedó sin esas
  secuencias y sin `�`; si no, devuelve el texto original. Un texto sin esas secuencias no se toca.
- `limpiarEspacios(texto)`: recorta extremos y colapsa espacios internos.
- `normalizarNombre(texto)`: reparar → MAYÚSCULAS (`toLocaleUpperCase('es')`) → quitar caracteres fuera de
  `A–Z Á É Í Ó Ú Ü Ñ 0–9 espacio . , - & ' ( )` → limpiar espacios. Para nombres, razón social, cónyuge, herederos,
  representante legal y representante en asambleas.
- `normalizarDireccion(texto)`: igual, permitiendo además `# /` (y `º` se convierte en `.`). Para dirección, número,
  provincia, ciudad, banco y observaciones de teléfonos.
- `normalizarTelefonos(lista)`: el campo guarda varios teléfonos separados por `&`; a cada uno le deja solo dígitos y `+`
  inicial, conservando el orden y la cantidad de elementos (las observaciones van en paralelo por posición).
- `normalizarCampos(registro, reglas)`: aplica las funciones según un mapa campo → función; devuelve solo los campos que
  cambian.
- Mapa de campos por tabla (`CAMPOS_TEXTO`), única fuente para formularios y script.

Tests (`texto.test.js`) con casos reales del diagnóstico: "Ã±"→"Ñ", "Ã³"→"Ó", "Ã‘"→"Ñ", daño doble "Ãƒ±",
comillas "â€˜", "´", "º", "DE LA TORRE", "S.A.", texto ya correcto sin cambios, teléfonos con `&`, valores vacíos/null.

### 2. Formularios (guardar siempre con el estándar)

- `useFormularioAccionista.datosValidos` aplica `normalizarCampos` al formulario antes de devolver los datos
  (persona natural y jurídica, cónyuge, representante legal, dirección, banco, teléfonos).
- `acc_nombre_completo` se arma con las partes ya normalizadas (persona natural) o con la razón social (jurídica).
- Herederos (`planHerederos`) y nombres de representantes en asambleas (`asambleas.jsx`, `accionista-dashboard.jsx`) se
  normalizan al guardar.
- Al crear herederos desde la posesión efectiva se usa `her_nombre`, que ya llega normalizado.
- La validación existente de "solo letras" en nombres se mantiene; la normalización corre después y no la reemplaza.

### 3. Script `scripts/normalizar-textos.js`

- Carga `src/utils/texto.js` leyéndolo y evaluándolo como módulo simple (por eso el archivo no puede tener imports).
- Tablas: `Accionista`, `PersonaNatural`, `PersonaJuridica`, `Conyuge`, `Heredero`, `AccionistasxJunta`.
- Simulación por defecto: muestra por tabla y campo cuántos valores cambian y ejemplos con datos enmascarados.
- `--aplicar`: guarda un respaldo `scripts/respaldos/textos-<entorno>-<fecha>.json` con `{tabla, id, campo, antes, despues}`
  y actualiza solo los campos que cambian, en lotes.
- `--revertir <respaldo>`: vuelve cada campo a su valor `antes` solo si hoy sigue igual a `despues` (no pisa cambios
  hechos después).
- Aborta si una función devuelve un valor vacío para un valor que no estaba vacío.

### 4. Orden de ejecución

1. Tests y build.
2. Staging: simulación → revisión de ejemplos por el usuario → `--aplicar` → revisión en pantalla (Accionistas, reportes,
   certificados nuevos).
3. Despliegue de los formularios a prod.
4. Prod: simulación → revisión → `--aplicar` → verificación (cero valores con codificación dañada, conteos por campo).
5. Respaldos de `scripts/respaldos/` nunca se suben a git.

## Decisiones tomadas por el usuario

- Estándar: MAYÚSCULAS con tildes y Ñ.
- Formularios: guardan siempre con el estándar.
- Enfoque: normalizador compartido (A).
- Primero staging, luego prod; sin pérdida de información ni cambios en montos u operaciones.

## Decisiones del diseñador (revisables)

- Países excluidos (dependen del catálogo y de las reglas de retención).
- Observaciones de teléfonos en MAYÚSCULAS como texto de dirección.
- `º` → `.` en direcciones ("N° 5" queda "N. 5"); el resto de símbolos fuera de la lista se elimina.
- Representantes y nombres en registros de asistencia se corrigen aunque sean copias, para que listados y PDF coincidan.

## Queda al implementador

- Detalle de la tabla de reparación de codificación y su prueba con todos los casos del diagnóstico.
- Tamaño de lotes y manejo de reintentos del script.
