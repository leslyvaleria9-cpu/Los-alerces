const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const rootDir = path.resolve(__dirname, '..');
const ignorar = new Set(['node_modules', '.git', 'storage', 'logs']);

function recolectar(directorio, archivos = []) {
  for (const entrada of fs.readdirSync(directorio, { withFileTypes: true })) {
    if (ignorar.has(entrada.name)) continue;

    const ruta = path.join(directorio, entrada.name);

    if (entrada.isDirectory()) {
      recolectar(ruta, archivos);
    } else if (entrada.isFile() && ruta.endsWith('.js')) {
      archivos.push(ruta);
    }
  }

  return archivos;
}

const archivos = recolectar(rootDir);
let errores = 0;

for (const archivo of archivos) {
  try {
    execFileSync(process.execPath, ['--check', archivo], { stdio: 'pipe' });
  } catch (error) {
    errores += 1;
    console.error(`[check] Error de sintaxis en ${path.relative(rootDir, archivo)}`);
    if (error.stderr) console.error(error.stderr.toString());
  }
}

if (errores > 0) {
  console.error(`[check] ${errores} archivo(s) con errores.`);
  process.exit(1);
}

console.log(`[check] Sintaxis válida en ${archivos.length} archivos JavaScript.`);
