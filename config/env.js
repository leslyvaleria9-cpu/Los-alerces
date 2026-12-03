const path = require('path');
const dotenv = require('dotenv');

const rootDir = path.resolve(__dirname, '..');
dotenv.config({ path: path.join(rootDir, '.env') });

const toInt = (value, fallback) => {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const toBool = (value, fallback = false) => {
  if (value === undefined || value === '') return fallback;
  return ['1', 'true', 'yes', 'on'].includes(String(value).toLowerCase());
};

const nodeEnv = process.env.NODE_ENV || 'development';
const jwtSecret = process.env.JWT_SECRET || (nodeEnv === 'production' ? '' : 'alerces-dev-secret-change-in-production');

if (!jwtSecret) {
  throw new Error('JWT_SECRET es obligatorio cuando NODE_ENV=production');
}

const s3Endpoint = process.env.S3_ENDPOINT || '';
const s3AccessKey = process.env.S3_ACCESS_KEY || '';
const s3SecretKey = process.env.S3_SECRET_KEY || '';

const env = {
  nodeEnv,
  isProduction: nodeEnv === 'production',
  isTest: nodeEnv === 'test',
  port: toInt(process.env.PORT, 3000),
  publicBaseUrl: (process.env.PUBLIC_BASE_URL || `http://localhost:${toInt(process.env.PORT, 3000)}`).replace(/\/+$/, ''),
  jwtSecret,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '8h',
  bcryptRounds: toInt(process.env.BCRYPT_ROUNDS, 12),
  mysql: {
    host: process.env.MYSQL_HOST || '127.0.0.1',
    port: toInt(process.env.MYSQL_PORT, 3306),
    user: process.env.MYSQL_USER || 'alerces',
    password: process.env.MYSQL_PASSWORD || 'alerces_secret',
    database: process.env.MYSQL_DATABASE || 'los_alerces',
    connectionLimit: toInt(process.env.MYSQL_CONNECTION_LIMIT, 10)
  },
  mongo: {
    uri: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017',
    dbName: process.env.MONGO_DB || 'los_alerces_audit',
    timeoutMs: toInt(process.env.MONGO_TIMEOUT_MS, 3000)
  },
  storage: {
    enabled: Boolean(s3Endpoint && s3AccessKey && s3SecretKey),
    endPoint: s3Endpoint,
    port: toInt(process.env.S3_PORT, 9000),
    useSSL: toBool(process.env.S3_USE_SSL, false),
    accessKey: s3AccessKey,
    secretKey: s3SecretKey,
    region: process.env.S3_REGION || 'us-east-1',
    bucketComprobantes: process.env.S3_BUCKET_COMPROBANTES || 'comprobantes',
    bucketFotos: process.env.S3_BUCKET_FOTOS || 'fotos-perfil',
    signedUrlExpiry: toInt(process.env.S3_SIGNED_URL_EXPIRY, 3600),
    localDir: path.resolve(rootDir, process.env.STORAGE_LOCAL_DIR || 'storage'),
    signingSecret: process.env.STORAGE_SIGNING_SECRET || jwtSecret
  },
  audit: {
    fallbackFile: path.resolve(rootDir, process.env.AUDIT_FALLBACK_FILE || 'logs/audit-fallback.ndjson'),
    disabled: toBool(process.env.AUDIT_DISABLED, false)
  }
};

module.exports = env;
