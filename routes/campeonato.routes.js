const { Router } = require('express');
const campeonatoController = require('../controllers/campeonato.controller');

const router = Router();

router.get('/tabla', campeonatoController.tabla);
router.get('/partidos', campeonatoController.partidos);
router.get('/estadisticas', campeonatoController.estadisticas);

module.exports = router;
