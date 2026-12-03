const { Router } = require('express');
const authMiddleware = require('../middlewares/auth.middleware');
const { validate, schemas } = require('../middlewares/validate.middleware');
const { loginLimiter } = require('../middlewares/rateLimit.middleware');
const authController = require('../controllers/auth.controller');

const router = Router();

router.post('/login', loginLimiter, validate(schemas.login), authController.login);
router.get('/me', authMiddleware, authController.me);

module.exports = router;
