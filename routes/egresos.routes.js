const { Router } = require('express');
const authMiddleware = require('../middlewares/auth.middleware');
const rbacMiddleware = require('../middlewares/rbac.middleware');
const { validate, schemas } = require('../middlewares/validate.middleware');
const egresoController = require('../controllers/egreso.controller');

const router = Router();

router.get('/', authMiddleware, rbacMiddleware([1, 2, 7]), egresoController.listar);
router.post(
  '/',
  authMiddleware,
  rbacMiddleware([1, 2, 7]),
  validate(schemas.egresoCrear),
  egresoController.crear
);

module.exports = router;
