const { Router } = require('express');
const authRoutes = require('./auth.routes');
const jugadoresRoutes = require('./jugadores.routes');
const cuotasRoutes = require('./cuotas.routes');
const traspasosRoutes = require('./traspasos.routes');
const sociosRoutes = require('./socios.routes');
const campeonatoRoutes = require('./campeonato.routes');
const egresosRoutes = require('./egresos.routes');

const router = Router();

router.get('/health', (req, res) => {
  res.status(200).json({
    ok: true,
    data: {
      servicio: 'Los Alerces F.C. API',
      version: '0.1.0',
      estado: 'operativo',
      uptime_segundos: Math.round(process.uptime()),
      timestamp_utc: new Date().toISOString()
    }
  });
});

router.use('/auth', authRoutes);
router.use('/jugadores', jugadoresRoutes);
router.use('/cuotas', cuotasRoutes);
router.use('/traspasos', traspasosRoutes);
router.use('/socios', sociosRoutes);
router.use('/campeonato', campeonatoRoutes);
router.use('/egresos', egresosRoutes);

module.exports = router;
