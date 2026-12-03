const asyncHandler = require('../utils/asyncHandler');
const authService = require('../services/auth.service');

const login = asyncHandler(async (req, res) => {
  const data = await authService.login(req.body);
  res.status(200).json({ ok: true, data });
});

const me = asyncHandler(async (req, res) => {
  const data = await authService.perfil(req.user.id_usuario);
  res.status(200).json({ ok: true, data });
});

module.exports = { login, me };
