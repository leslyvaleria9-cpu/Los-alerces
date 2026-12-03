const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const env = require('../config/env');
const { seed } = require('./seed');

const SQL_FILES = [
  '01_schema.sql',
  '02_procedures.sql',
  '03_triggers_function.sql',
  '04_seed.sql'
];

function splitStatements(sql) {
  const statements = [];
  let delimiter = ';';
  let buffer = '';

  for (const line of sql.split(/\r?\n/)) {
    const trimmed = line.trim();

    if (/^DELIMITER\s+/i.test(trimmed)) {
      if (buffer.trim()) {
        statements.push(buffer.trim());
        buffer = '';
      }
      delimiter = trimmed.replace(/^DELIMITER\s+/i, '').trim();
      continue;
    }

    buffer += `${line}\n`;

    if (buffer.trimEnd().endsWith(delimiter)) {
      const statement = buffer.trimEnd().slice(0, -delimiter.length).trim();
      if (statement) statements.push(statement);
      buffer = '';
    }
  }

  if (buffer.trim()) statements.push(buffer.trim());
  return statements;
}

async function initDatabase() {
  const connection = await mysql.createConnection({
    host: env.mysql.host,
    port: env.mysql.port,
    user: env.mysql.user,
    password: env.mysql.password,
    multipleStatements: false,
    charset: 'utf8mb4'
  });

  try {
    for (const file of SQL_FILES) {
      const filePath = path.join(__dirname, file);
      const sql = fs.readFileSync(filePath, 'utf8');
      const statements = splitStatements(sql);

      for (const statement of statements) {
        await connection.query(statement);
      }

      console.log(`[db] ${file}: ${statements.length} sentencias ejecutadas`);
    }
  } finally {
    await connection.end();
  }

  await seed();
  console.log('[db] Base de datos inicializada correctamente');
}

initDatabase().catch((error) => {
  console.error('[db] Error al inicializar la base de datos:', error.message);
  process.exitCode = 1;
});
