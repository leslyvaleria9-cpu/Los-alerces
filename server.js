const app = require('./app');
const env = require('./config/env');
const mysql = require('./config/mysql');
const mongo = require('./config/mongo');
const storage = require('./config/storage');

async function bootstrap() {
  const server = app.listen(env.port, () => {
    console.log(`[server] Los Alerces F.C. API escuchando en ${env.publicBaseUrl}`);
    console.log(`[server] Portal móvil: ${env.publicBaseUrl}/`);
    console.log(`[server] Panel admin: ${env.publicBaseUrl}/admin`);
  });

  mongo
    .init()
    .then(() => console.log('[mongo] Conectado. Auditoría persistente habilitada.'))
    .catch((error) =>
      console.warn(`[mongo] No disponible (${error.message}). Auditoría en archivo local.`)
    );

  if (env.storage.enabled) {
    storage
      .init()
      .then(() => console.log('[storage] MinIO/S3 conectado. Comprobantes y fotos remotas.'))
      .catch((error) =>
        console.warn(`[storage] MinIO/S3 no disponible (${error.message}). Almacenamiento local.`)
      );
  } else {
    console.log('[storage] MinIO/S3 no configurado. Almacenamiento local en ./storage.');
  }

  try {
    await mysql.ping();
    console.log('[mysql] Conexión verificada con la base de datos.');
  } catch (error) {
    console.warn(`[mysql] No disponible (${error.message}). La API responderá 503 en endpoints de datos.`);
  }

  const shutdown = (signal) => {
    console.log(`[server] Señal ${signal} recibida. Cerrando...`);
    server.close(async () => {
      await Promise.allSettled([mysql.close(), mongo.close()]);
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10000).unref();
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

bootstrap().catch((error) => {
  console.error('[server] Error fatal al iniciar:', error);
  process.exit(1);
});
