# Anexo: lo aprendido en el ensayo (entorno `ensayo`, 29–30/12/2026)

Guion para repetir la migración en `staging` y `prod`. Cada punto es una desviación respecto de la guía o del plan.

## Cuenta y permisos

- Credenciales: perfil `dev-libroaccionista` (usuario IAM `amplify-dev`, claves fijas). El perfil `default` es SSO y caduca.
- `cdk bootstrap` lo corre un administrador (CloudShell): `amplify-dev` no puede crear la pila `CDKToolkit`.
- `amplify-dev` necesita la política temporal `migracion-gen2-temporal` (borrarla al terminar):
  DynamoDB backups/`UpdateTable`; `cloudformation:*` sobre `stack/amplify-*` y `changeSet/*`; refactor y lecturas
  (`*Stackrefactor*`, `ListStacks`, `ValidateTemplate`, `DescribeStackDriftDetectionStatus`, `appsync:Get*`, `appsync:List*`);
  `cognito-identity:ListTagsForResource/TagResource/UntagResource`; S3 `GetBucket*`, `Get*Configuration`,
  `PutBucketVersioning`, `ListBucket` sobre `libroaccionistas*`.
  Sin lectura de S3/AppSync la detección de drift del `lock` da **falsos drift** (p. ej. CORS "null").
- Rol de servicio de Hosting con `AdministratorAccess-Amplify` (o `service-role/AmplifyBackendDeployFullAccess`).

## Preparación del backend Gen 1 (ya hecho en el repo; en staging/prod se despliega con `amplify push`)

- Nombres de entorno Gen 1: solo minúsculas, 2–10 caracteres, sin números.
- Auth: plantilla de 2021 con Lambda `nodejs12.x` → migrada a `cli-inputs.json` (`amplify update auth`, salir sin elegir).
  Al desplegar: se borra esa Lambda y su rol; el pool solo recibe actualizaciones (sin reemplazo).
- Storage: migrado a `cli-inputs.json` (`amplify update storage`). Al desplegar: se renombran las políticas IAM
  (`…_f516e4dd` → `…_8c9df532`); el bucket no cambia.
- API: transformador v1 → v2 (`amplify migrate api`; la CLI borra los comentarios del esquema: se rehízo a mano) y sin
  bloque `conflictResolution`. Al desplegar se reemplazan los resolvers; tablas e índices no se reconstruyen.
- `assess` lee el estado **desplegado**: hay que hacer `amplify push` de auth, storage y API antes de que pase.
- Los grupos Cognito no están en Amplify (se crearon a mano); no se declaran en Gen 2.
- Si un push falla a mitad, el bucket queda retenido (`DeletionPolicy: Retain`) y el siguiente push choca con el nombre.

## Lo aprendido al desplegar en staging (30/12)

- Hosting **no puede** hacer el primer push con el API v2: inicializa con la config desplegada (v1) y rechaza `@index`.
  El push se hace desde local (worktree Gen 1 de `develop`).
- `amplify env checkout <env>` no regenera `src/aws-exports.js`: usar `amplify pull --appId … --envName <env>` y
  comprobar el endpoint antes de contar o escribir.
- La CLI empaquetada falla al leer el perfil (`ERR_VM_DYNAMIC_IMPORT_CALLBACK_MISSING` / "Unable to upload trigger
  files to S3"): poner `amplify/.config/local-aws-info.json` en `{"configLevel":"general"}` y exportar las credenciales
  (`eval "$(aws configure export-credentials --profile dev-libroaccionista --format env)"`, sin `AWS_PROFILE`).
- El cambio a transformador v2 **reemplaza la API key**: la app del entorno no consulta el API hasta que Hosting
  recompila la rama (Redeploy). En prod, hacer el push y el redeploy de `main` dentro de la ventana.

## Comandos de la herramienta

- `lock`: el repo debe estar limpio (confirmar los archivos que toca la CLI).
- `generate`: **fijar `TEMP`/`TMP` en el mismo disco que el repo** (`D:\tmp-amplify`); si no, falla con `EXDEV` después
  de borrar `amplify/` (recuperar con `git checkout` + `amplify pull`). Sin terminal interactiva usar `--yes`.
- Ajustes manuales tras `generate`:
  - `amplify/data/resource.ts`: `branchName` = rama de Hosting (`gen2-<entorno>`), si no crea tablas nuevas vacías.
  - `amplify/auth/resource.ts`: `postRefactor` con `userPoolName`/`identityPoolName` reales del entorno
    (`libroaccionistasdbe6011c_userpool_dbe6011c-<env>`, `libroaccionistasdbe6011c_identitypool_dbe6011c__<env>`).
  - `amplify.yml`: `npm install` en vez de `npm ci` (npm ci rechaza dependencias empaquetadas de `@aws-amplify/data-construct`)
    y `cp amplify_outputs.json src/` antes del build del frontend.
  - `package.json`: `typescript` ^5 + `@types/node` ^24 y override `"typescript": "$typescript"` (react-scripts pide ^4).
- `refactor` se corre desde un proyecto **Gen 1** (worktree de `develop` + `amplify pull` del entorno), con
  `--to <pila raíz Gen 2>` (`amplify-<appId>-gen2<entorno>-branch-<hash>`). Probar antes con `--validations-only`.
  Tarda ~15 min. Después: descomentar `postRefactor();` en `amplify/backend.ts` y desplegar la rama.

## Verificación

- Antes del refactor el API Gen 2 ya lee las mismas tablas: `npx ampx generate outputs --branch <rama> --app-id <id>` +
  `contar-registros` (deben coincidir conteos e invariantes).
- Después: mismos conteos, mismo pool (id y fecha de creación) y mismos objetos en el bucket. La `CreationDate` del bucket
  en `list-buckets` cambia al actualizar su política: no indica recreación (mirar `LastModified` de los objetos).
- Tras el refactor el usuario de prueba quedó en `RESET_REQUIRED` y el código de verificación por correo no funcionó;
  se resolvió con `admin-set-user-password --permanent`. En staging/prod revisar el estado de algunos usuarios.
