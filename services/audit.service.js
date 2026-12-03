const fs = require('fs');
const path = require('path');
const env = require('../config/env');
const mongo = require('../config/mongo');

function normalizar(entry) {
  return {
    timestamp_utc: entry.timestamp_utc || new Date().toISOString(),
    ip: entry.ip || null,
    id_usuario: entry.id_usuario === undefined ? null : entry.id_usuario,
    rol: entry.rol || null,
    endpoint: entry.endpoint || null,
    metodo_http: entry.metodo_http || null,
    status: entry.status === undefined ? null : entry.status,
    evento: entry.evento || 'REQUEST'
  };
}

async function registrar(entry) {
  if (env.audit.disabled) return;

  const documento = normalizar(entry);

  try {
    const db = await mongo.getDb();
    if (db) {
      await db.collection('audit_logs').insertOne({
        ...documento,
        creado_en: new Date()
      });
      return;
    }
  } catch (error) {
    void error;
  }

  try {
    await fs.promises.mkdir(path.dirname(env.audit.fallbackFile), { recursive: true });
    await fs.promises.appendFile(
      env.audit.fallbackFile,
      `${JSON.stringify(documento)}\n`,
      'utf8'
    );
  } catch (error) {
    console.error('[audit] No fue posible persistir la traza:', error.message);
  }
}

module.exports = { registrar };
