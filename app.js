const path = require('path');
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const env = require('./config/env');
const auditLogger = require('./middlewares/audit.middleware');
const routes = require('./routes');
const notFound = require('./middlewares/notFound.middleware');
const errorHandler = require('./middlewares/error.middleware');
const storageService = require('./services/storage.service');
const AppError = require('./utils/AppError');

const app = express();

app.disable('x-powered-by');
app.set('trust proxy', 1);

app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false
  })
);
app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: false, limit: '1mb' }));
app.use(auditLogger);

app.use(
  express.static(path.join(__dirname, 'public'), {
    extensions: ['html'],
    maxAge: env.isProduction ? '1h' : 0
  })
);

app.get('/storage/:bucket/:file', (req, res, next) => {
  const { bucket, file } = req.params;

  if (bucket !== env.storage.bucketComprobantes && bucket !== env.storage.bucketFotos) {
    return next(AppError.notFound('Bucket no reconocido'));
  }

  if (!storageService.verificarFirma(bucket, file, req.query.exp, req.query.sig)) {
    return next(AppError.forbidden('URL de almacenamiento inválida o expirada'));
  }

  const ruta = storageService.rutaLocal(bucket, file);

  return res.sendFile(ruta, (error) => {
    if (error && !res.headersSent) {
      next(AppError.notFound('Archivo no encontrado'));
    }
  });
});

app.use('/api/v1', routes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
