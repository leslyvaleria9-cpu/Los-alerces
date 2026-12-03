const bcrypt = require('bcryptjs');
const mysql = require('mysql2/promise');
const env = require('../config/env');

const DEMO_USERS = [
  {
    run: '11111111-1',
    correo: 'admin@losalerces.cl',
    password: 'Admin123!',
    idRol: 1,
    perfil: null
  },
  {
    run: '22222222-2',
    correo: 'direccion@losalerces.cl',
    password: 'Direccion123!',
    idRol: 2,
    perfil: null
  },
  {
    run: '33333333-3',
    correo: 'entrenador@losalerces.cl',
    password: 'Entrenador123!',
    idRol: 3,
    perfil: null
  },
  {
    run: '44444444-4',
    correo: 'cuerpotecnico@losalerces.cl',
    password: 'Cuerpo123!',
    idRol: 4,
    perfil: null
  },
  {
    run: '55555555-5',
    correo: 'jugador@losalerces.cl',
    password: 'Jugador123!',
    idRol: 5,
    perfil: 'jugador'
  },
  {
    run: '12345678-5',
    correo: 'socio@losalerces.cl',
    password: 'Socio123!',
    idRol: 6,
    perfil: 'socio'
  },
  {
    run: '77777777-7',
    correo: 'tesorero@losalerces.cl',
    password: 'Tesorero123!',
    idRol: 7,
    perfil: null
  }
];

async function seed() {
  const connection = await mysql.createConnection({
    host: env.mysql.host,
    port: env.mysql.port,
    user: env.mysql.user,
    password: env.mysql.password,
    database: env.mysql.database,
    charset: 'utf8mb4',
    decimalNumbers: true
  });

  try {
    const [categorias] = await connection.query(
      'SELECT id_categoria, nombre_categoria FROM categoria'
    );
    const categoriaPorNombre = new Map(
      categorias.map((categoria) => [categoria.nombre_categoria, categoria.id_categoria])
    );

    let creados = 0;

    for (const demo of DEMO_USERS) {
      const [existentes] = await connection.execute(
        'SELECT id_usuario FROM usuario WHERE run = ? LIMIT 1',
        [demo.run]
      );

      if (existentes.length > 0) continue;

      const passwordHash = await bcrypt.hash(demo.password, env.bcryptRounds);

      const [resultado] = await connection.execute(
        `INSERT INTO usuario (run, correo, password_hash, id_rol, cambio_clave_obligatorio, activo)
         VALUES (?, ?, ?, ?, 0, 1)`,
        [demo.run, demo.correo, passwordHash, demo.idRol]
      );

      const idUsuario = resultado.insertId;

      if (demo.perfil === 'socio') {
        await connection.execute(
          `INSERT INTO socio (id_usuario, estado_cuota, direccion, telefono)
           VALUES (?, 'PENDIENTE', 'Av. Bernardo O Higgins 1951, Coronel', '+56 9 5555 1951')`,
          [idUsuario]
        );
      }

      if (demo.perfil === 'jugador') {
        await connection.execute(
          `INSERT INTO jugador
             (id_usuario, fecha_nacimiento, tipo_jugador, sueldo_ayuda, estado_habilitacion, id_categoria)
           VALUES (?, '2008-05-10', 'FORMATIVO', 0.00, 'HABILITADO', ?)`,
          [idUsuario, categoriaPorNombre.get('Sub-19') || 3]
        );
      }

      creados += 1;
    }

    const [socios] = await connection.query(
      'SELECT id_socio FROM socio ORDER BY id_socio LIMIT 1'
    );
    const [jugadores] = await connection.query(
      'SELECT id_jugador FROM jugador ORDER BY id_jugador LIMIT 1'
    );
    const [partidos] = await connection.query(
      "SELECT id_partido FROM partido WHERE estado = 'JUGADO' ORDER BY fecha DESC LIMIT 1"
    );

    if (socios.length > 0) {
      const [pagos] = await connection.execute(
        'SELECT COUNT(*) AS total FROM pago_cuota WHERE id_socio = ?',
        [socios[0].id_socio]
      );
      if (pagos[0].total === 0) {
        await connection.execute(
          `UPDATE socio SET estado_cuota = 'PENDIENTE' WHERE id_socio = ?`,
          [socios[0].id_socio]
        );
      }
    }

    if (jugadores.length > 0 && partidos.length > 0) {
      const [incidencias] = await connection.execute(
        'SELECT COUNT(*) AS total FROM incidencia_partido WHERE id_jugador = ?',
        [jugadores[0].id_jugador]
      );

      if (incidencias[0].total === 0) {
        const goles = [
          [partidos[0].id_partido, jugadores[0].id_jugador, 12, 'GOL'],
          [partidos[0].id_partido, jugadores[0].id_jugador, 45, 'GOL'],
          [partidos[0].id_partido, jugadores[0].id_jugador, 78, 'GOL']
        ];
        await connection.query(
          'INSERT INTO incidencia_partido (id_partido, id_jugador, minuto, tipo_incidencia) VALUES ?',
          [goles]
        );
      }
    }

    console.log(`[seed] Usuarios demo creados: ${creados}`);
    console.log('[seed] Credenciales demo:');
    for (const demo of DEMO_USERS) {
      console.log(`  - ${demo.correo} / ${demo.password} (RUN ${demo.run})`);
    }
  } finally {
    await connection.end();
  }
}

if (require.main === module) {
  seed().catch((error) => {
    console.error('[seed] Error:', error.message);
    process.exitCode = 1;
  });
}

module.exports = { seed, DEMO_USERS };
