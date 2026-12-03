const { Router } = require('express');
const authMiddleware = require('../middlewares/auth.middleware');
const rbacMiddleware = require('../middlewares/rbac.middleware');
const { validate, schemas } = require('../middlewares/validate.middleware');
const jugadorController = require('../controllers/jugador.controller');

const router = Router();

router.get('/', authMiddleware, rbacMiddleware([1, 2, 3, 4]), jugadorController.listar);
router.post(
  '/',
  authMiddleware,
  rbacMiddleware([1, 2, 3]),
  validate(schemas.jugadorCrear),
  jugadorController.crear
);

module.exports = router;
