const { Router } = require('express');
const authMiddleware = require('../middlewares/auth.middleware');
const rbacMiddleware = require('../middlewares/rbac.middleware');
const { validate, schemas } = require('../middlewares/validate.middleware');
const cuotaController = require('../controllers/cuota.controller');

const router = Router();

router.get(
  '/verificar',
  validate(schemas.verificacion, 'query'),
  cuotaController.verificar
);

router.post(
  '/pago',
  authMiddleware,
  rbacMiddleware([1, 2, 7]),
  validate(schemas.pagoCuota),
  cuotaController.registrarPago
);

module.exports = router;
