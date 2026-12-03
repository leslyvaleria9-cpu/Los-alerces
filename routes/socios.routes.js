const { Router } = require('express');
const authMiddleware = require('../middlewares/auth.middleware');
const rbacMiddleware = require('../middlewares/rbac.middleware');
const { validate, schemas } = require('../middlewares/validate.middleware');
const socioController = require('../controllers/socio.controller');

const router = Router();

router.get('/', authMiddleware, rbacMiddleware([1, 2, 7]), socioController.listar);
router.get(
  '/:rut/cuotas',
  authMiddleware,
  rbacMiddleware([1, 2, 6, 7]),
  validate(schemas.rutParam, 'params'),
  socioController.historialCuotas
);

module.exports = router;
