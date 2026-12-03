# Sistema Integrado de Gestión Web y Móvil - Los Alerces F.C.

Versión **Alpha** del sistema del Club Los Alerces F.C. (fundado en 1951, Coronel). Incluye portal móvil para socios y jugadores, panel web de gestión, API RESTful con JWT/RBAC, base transaccional MySQL 8, auditoría en MongoDB, almacenamiento de comprobantes en MinIO/S3 y generación de comprobantes PDF con código QR y hash SHA-256.

## Stack

| Capa | Tecnología |
| --- | --- |
| Frontend web y móvil | HTML5, CSS3 responsivo con BEM y JavaScript ES6+ (sin bundler) |
| Backend | Node.js 24 + Express, arquitectura Routes -> Middlewares -> Controllers -> Services -> Repositories |
| Base transaccional | MySQL 8.0 (InnoDB, procedimientos, triggers, funciones) |
| Auditoría | MongoDB (`audit_logs`) con fallback a archivo NDJSON |
| Object storage | MinIO / S3 con URLs prefirmadas; fallback local con URL firmada |
| Documentos | PDFKit + QRCode, hash SHA-256 canónico |
| Seguridad | JWT, BCrypt, Helmet, CORS, rate limit en login, validación Zod |

## Estructura del repositorio

```text
los_alerces/
├── app.js  server.js  package.json  .env.example  docker-compose.yml
├── config/          env.js  mysql.js  mongo.js  storage.js
├── routes/          index.js + rutas por dominio
├── middlewares/     auth  rbac  audit  validate  rateLimit  error  notFound
├── controllers/     auth  jugador  cuota  traspaso  socio  campeonato  egreso
├── services/        auth  jugador  socio  cuota  traspaso  campeonato  egreso  pdf  storage  audit
├── repositories/    acceso SQL parametrizado por entidad
├── models/          mapeos de respuesta por entidad
├── database/        01_schema.sql  02_procedures.sql  03_triggers_function.sql  04_seed.sql  init.js  seed.js
├── public/          index.html  login.html  admin.html  verificar.html  css/  js/  assets/
├── storage/         fallback local de comprobantes y fotos (gitignored)
├── logs/            fallback de auditoría NDJSON (gitignored)
├── scripts/         check.js (validación de sintaxis)
└── tests/           unit/  integration/
```

## Puesta en marcha

Requisitos: Node.js 20+ y Docker (o instancias propias de MySQL 8, MongoDB y MinIO).

```powershell
Copy-Item .env.example .env
npm.cmd install
docker compose up -d
npm.cmd run db:init
npm.cmd run dev
```

> En Windows con política de ejecución de PowerShell restringida, use `npm.cmd` en lugar de `npm`.

Servicios:

- Portal móvil: <http://localhost:3000/>
- Panel de gestión: <http://localhost:3000/admin>
- API: <http://localhost:3000/api/v1>
- MinIO Console: <http://localhost:9001>

Si no hay Docker, configure `.env` con instancias existentes y ejecute `npm.cmd run db:init`. Si MySQL no está disponible, la API arranca igual y responde `503` en endpoints de datos. MongoDB y MinIO son opcionales: el sistema degrada a archivo local.

### Recarga de la base de datos

`database/init.js` ejecuta los cuatro scripts SQL (recreando el esquema) y luego `database/seed.js` para crear usuarios demo con contraseñas BCrypt reales. También puede ejecutar solo el seed con `npm.cmd run db:seed` (idempotente para usuarios).

## Usuarios demo

| Rol | Correo | RUN | Contraseña |
| --- | --- | --- | --- |
| Administrador | admin@losalerces.cl | 11111111-1 | Admin123! |
| Dirección | direccion@losalerces.cl | 22222222-2 | Direccion123! |
| Entrenador | entrenador@losalerces.cl | 33333333-3 | Entrenador123! |
| Cuerpo Técnico | cuerpotecnico@losalerces.cl | 44444444-4 | Cuerpo123! |
| Jugador | jugador@losalerces.cl | 55555555-5 | Jugador123! |
| Socio | socio@losalerces.cl | 12345678-5 | Socio123! |
| Tesorero | tesorero@losalerces.cl | 77777777-7 | Tesorero123! |

Roles: 1 Administrador, 2 Dirección, 3 Entrenador, 4 Cuerpo Técnico, 5 Jugador, 6 Socio, 7 Tesorero.

## API REST

Base: `/api/v1`. Formato de respuesta: `{ ok: true, data }` o `{ ok: false, error: { code, message, details } }`.

| Método | Endpoint | Roles | Descripción |
| --- | --- | --- | --- |
| POST | `/auth/login` | público | Login con RUN/correo y contraseña; devuelve JWT y flag de cambio de clave |
| GET | `/auth/me` | autenticado | Perfil del token actual |
| GET | `/jugadores` | 1,2,3,4 | Lista el plantel |
| POST | `/jugadores` | 1,2,3 | Registra usuario + jugador; captura rechazo etario del trigger |
| POST | `/cuotas/pago` | 1,2,7 | Registra pago, genera folio, PDF, hash y URL firmada |
| GET | `/cuotas/verificar?folio=&hash=` | público | Valida un comprobante comparando el hash canónico registrado |
| GET | `/socios` | 1,2,7 | Lista socios |
| GET | `/socios/:rut/cuotas` | 1,2,6,7 | Historial y estado de cuota (el Socio solo puede ver su RUN) |
| POST | `/traspasos` | 1,2 | Ejecuta `sp_procesar_venta_jugador` (50/25/25) |
| GET | `/traspasos` | 1,2,7 | Lista traspasos |
| GET | `/traspasos/preview?monto=` | 1,2 | Cálculo referencial del reparto |
| GET | `/campeonato/tabla` | público | Tabla de posiciones |
| GET | `/campeonato/partidos` | público | Calendario de partidos |
| GET | `/campeonato/estadisticas` | público | Goleadores y resumen del equipo |
| GET | `/egresos` | 1,2,7 | Lista egresos |
| POST | `/egresos` | 1,2,7 | Registra egreso con hash SHA-256 |
| GET | `/health` | público | Estado del servicio |

## Base de datos y subprogramas

- `trg_validar_edad_bi_ins` y `trg_validar_edad_bi_upd`: MySQL no permite un único trigger `BEFORE INSERT OR UPDATE`, por lo que se implementaron dos. Calculan la edad al **31 de diciembre del año en curso** con `TIMESTAMPDIFF` y lanzan `SQLSTATE '45000'` con el mensaje: `Inscripción rechazada: El jugador excede la edad permitida para esta categoría`.
- `sp_registrar_pago_cuota`: transacción con `EXIT HANDLER` y `ROLLBACK`, valida que el periodo no esté cancelado (además del índice único `id_socio+mes+anio`), genera folio correlativo `ALC-AAAA-NNNNNN` bloqueando `secuencia_folio` con `FOR UPDATE`, inserta el pago y deja al socio en `AL DÍA`.
- `sp_procesar_venta_jugador`: transacción que valida jugador y montos e inserta el traspaso con reparto 50% club, 25% Asociación Biobío y 25% ANFA.
- `fn_calcular_cuota_anfa(p_utm)`: función determinista que retorna `p_utm * 2`.
- `tabla_posiciones.dg` y `tabla_posiciones.puntos` son columnas generadas y almacenadas.

## Comprobante PDF, QR y hash

El servicio `services/pdf.service.js` genera un A4 con:

- Encabezado oficial: Club Los Alerces F.C., fundado en 1951, Coronel.
- Folio único, socio (RUN), periodo, monto y fecha.
- Código QR con folio, RUN, periodo, monto, hash y URL de verificación.
- Pie con hash SHA-256 y aviso de documento electrónico.

El hash se calcula sobre una cadena canónica:

```text
folio|RUN_normalizado|MM|AAAA|monto_con_2_decimales|fecha_pago_ISO
```

Luego `services/storage.service.js` sube el PDF al bucket `comprobantes` de MinIO/S3 y devuelve una URL prefirmada. Si MinIO no está disponible, guarda el archivo en `storage/comprobantes` y entrega una URL local firmada por HMAC (`/storage/:bucket/:file?exp=...&sig=...`).

El QR apunta a `/verificar?folio=...&hash=...`. Esa página consulta `GET /api/v1/cuotas/verificar`, recalcula el hash canónico con los datos persistidos y confirma si coincide con el hash registrado y con el impreso en el comprobante. El RUN del socio se muestra enmascarado.

## Auditoría

`auditLogger` registra de forma asíncrona cada solicitud con timestamp UTC, IP, `id_usuario`, rol, endpoint, método HTTP y status. Las denegaciones RBAC se registran con `evento: RBAC_DENIED`. La colección es `audit_logs` en MongoDB (`MONGO_DB`). Si MongoDB no está disponible, los documentos se agregan a `logs/audit-fallback.ndjson`.

## Variables de entorno

Revise `.env.example`. Las principales son:

- `PORT`, `PUBLIC_BASE_URL`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `BCRYPT_ROUNDS`
- `MYSQL_HOST`, `MYSQL_PORT`, `MYSQL_USER`, `MYSQL_PASSWORD`, `MYSQL_DATABASE`
- `MONGO_URI`, `MONGO_DB`, `MONGO_TIMEOUT_MS`
- `S3_ENDPOINT`, `S3_PORT`, `S3_ACCESS_KEY`, `S3_SECRET_KEY`, `S3_BUCKET_COMPROBANTES`, `S3_BUCKET_FOTOS`, `S3_SIGNED_URL_EXPIRY`
- `STORAGE_LOCAL_DIR`, `STORAGE_SIGNING_SECRET`
- `AUDIT_FALLBACK_FILE`, `AUDIT_DISABLED`

En producción `JWT_SECRET` es obligatorio y no tiene valor por defecto.

## Verificación

```powershell
npm.cmd run check
npm.cmd test
```

- `check`: valida sintaxis de todos los archivos JavaScript con `node --check`.
- `test`: pruebas unitarias (hash canónico, formato/normalización de RUN, reparto 50/25/25, validadores Zod, RBAC, PDF, URLs firmadas) e integración (health, 401, 400, 404 y tabla pública si MySQL está disponible).

Validación realizada sobre una instancia aislada de MariaDB 13.0: inicialización del esquema, seed, 28 pruebas automatizadas y un flujo E2E con 19 verificaciones (login por roles, RBAC, rechazo por trigger de edad, pago con folio/PDF/hash/QR, bloqueo de pago duplicado, traspaso 50/25/25 y egreso). Para producción se recomienda MySQL 8 vía Docker.

## Notas de la versión Alpha

- El pago se persiste mediante el procedimiento almacenado y luego se genera el PDF. Si el almacenamiento falla, el pago y el folio quedan registrados y se informa una advertencia; el hash canónico igualmente se conserva.
- La entrega de PDF usa URL prefirmada de MinIO o URL local firmada por HMAC; no se exponen archivos sin firma.
- El frontend no requiere build: Express sirve `public/` y consume la API por `fetch`.
- No se incluyen secretos reales; `.env` está en `.gitignore`.
