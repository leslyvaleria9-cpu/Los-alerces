const { MongoClient } = require('mongodb');
const env = require('./env');

let client = null;
let database = null;

async function init() {
  if (database) return database;

  const candidate = new MongoClient(env.mongo.uri, {
    serverSelectionTimeoutMS: env.mongo.timeoutMs,
    connectTimeoutMS: env.mongo.timeoutMs
  });

  await candidate.connect();
  const db = candidate.db(env.mongo.dbName);
  await db.command({ ping: 1 });
  await db.collection('audit_logs').createIndex({ timestamp_utc: -1 });
  await db.collection('audit_logs').createIndex({ id_usuario: 1, timestamp_utc: -1 });

  client = candidate;
  database = db;
  return db;
}

async function getDb() {
  return database;
}

function isReady() {
  return Boolean(database);
}

async function close() {
  if (client) {
    await client.close();
    client = null;
    database = null;
  }
}

module.exports = { init, getDb, isReady, close };
