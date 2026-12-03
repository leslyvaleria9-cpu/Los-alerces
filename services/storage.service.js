const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const env = require('../config/env');
const storageConfig = require('../config/storage');

function safeName(fileName) {
  return path.basename(String(fileName)).replace(/[^A-Za-z0-9._-]/g, '_');
}

function firmar(bucket, file, exp) {
  return crypto
    .createHmac('sha256', env.storage.signingSecret)
    .update(`${bucket}/${file}:${exp}`)
    .digest('hex');
}

function urlLocalFirmada(bucket, file) {
  const exp = Math.floor(Date.now() / 1000) + env.storage.signedUrlExpiry;
  const sig = firmar(bucket, file, exp);
  return `${env.publicBaseUrl}/storage/${bucket}/${file}?exp=${exp}&sig=${sig}`;
}

function verificarFirma(bucket, file, exp, sig) {
  if (!exp || !sig) return false;
  if (Number(exp) < Math.floor(Date.now() / 1000)) return false;

  const esperado = firmar(bucket, file, String(exp));
  try {
    return crypto.timingSafeEqual(Buffer.from(esperado), Buffer.from(String(sig)));
  } catch (error) {
    void error;
    return false;
  }
}

function rutaLocal(bucket, file) {
  return path.join(env.storage.localDir, safeName(bucket), safeName(file));
}

async function subir({ bucket, objectName, buffer, contentType }) {
  const client = storageConfig.getClient();

  if (client) {
    await client.putObject(bucket, objectName, buffer, buffer.length, {
      'Content-Type': contentType
    });
    return client.presignedGetObject(bucket, objectName, env.storage.signedUrlExpiry);
  }

  const file = safeName(path.basename(objectName));
  const directorio = path.join(env.storage.localDir, safeName(bucket));
  await fs.promises.mkdir(directorio, { recursive: true });
  await fs.promises.writeFile(path.join(directorio, file), buffer);
  return urlLocalFirmada(safeName(bucket), file);
}

async function subirComprobante(buffer, folio) {
  return subir({
    bucket: env.storage.bucketComprobantes,
    objectName: `${safeName(folio)}.pdf`,
    buffer,
    contentType: 'application/pdf'
  });
}

async function subirFoto(buffer, fileName, contentType = 'image/jpeg') {
  return subir({
    bucket: env.storage.bucketFotos,
    objectName: safeName(fileName),
    buffer,
    contentType
  });
}

module.exports = {
  subir,
  subirComprobante,
  subirFoto,
  verificarFirma,
  rutaLocal,
  urlLocalFirmada
};
