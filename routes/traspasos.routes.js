const { Router } = require('express');
const authMiddleware = require('../middlewares/auth.middleware');
const rbacMiddleware = require('../middlewares/rbac.middleware');
const { validate, schemas } = require('../middlewares/validate.middleware');
const traspasoController = require('../controllers/traspaso.controller');

const router = Router();

router.get('/preview', authMiddleware, rbacMiddleware([1, 2]), traspasoController.preview);
router.get('/', authMiddleware, rbacMiddleware([1, 2, 7]), traspasoController.listar);
router.post(
  '/',
  authMiddleware,
  rbacMiddleware([1, 2]),
  validate(schemas.traspaso),
  traspasoController.crear
);

module.exports = router;
