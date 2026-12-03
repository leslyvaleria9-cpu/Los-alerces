const Minio = require('minio');
const env = require('./env');

let client = null;
let ready = false;

async function ensureBucket(bucket) {
  const exists = await client.bucketExists(bucket);
  if (!exists) {
    await client.makeBucket(bucket, env.storage.region);
  }
}

async function init() {
  if (!env.storage.enabled) return false;
  if (ready) return true;

  try {
    client = new Minio.Client({
      endPoint: env.storage.endPoint,
      port: env.storage.port,
      useSSL: env.storage.useSSL,
      accessKey: env.storage.accessKey,
      secretKey: env.storage.secretKey,
      region: env.storage.region
    });

    await ensureBucket(env.storage.bucketComprobantes);
    await ensureBucket(env.storage.bucketFotos);
    ready = true;
    return true;
  } catch (error) {
    ready = false;
    client = null;
    throw error;
  }
}

function getClient() {
  return ready ? client : null;
}

function isReady() {
  return ready;
}

module.exports = { init, getClient, isReady };
