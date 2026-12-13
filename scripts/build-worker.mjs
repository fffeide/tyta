// Arma dist/worker.js: embebe index.html y 404.html dentro de worker/worker.js.
// Uso: node scripts/build-worker.mjs [salida]
// Antes de escribir revisa que la carta (var MENU) sea JSON válido y que cada <script> compile:
// si algo está roto, el build falla y no se genera un worker que tire abajo la web.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const out = resolve(process.argv[2] || resolve(root, 'dist/worker.js'));
const html = readFileSync(resolve(root, 'index.html'), 'utf8');
const notFound = readFileSync(resolve(root, '404.html'), 'utf8');
const logic = readFileSync(resolve(root, 'worker/worker.js'), 'utf8');

const errors = [];
const m = html.match(/var MENU = (\[[^\r\n]*\]);/);
let menu = [];
if (!m) errors.push("No se encontró 'var MENU = [...];' en una sola línea de index.html.");
else {
  try { menu = JSON.parse(m[1]); } catch (e) { errors.push('La carta (MENU) no es JSON válido: ' + e.message); }
  const ids = new Set();
  for (const c of menu) for (const i of c.items || []) {
    if (!i.id) errors.push('Producto sin id en "' + c.cat + '": ' + i.name);
    else if (ids.has(i.id)) errors.push('ID repetido: ' + i.id);
    else ids.add(i.id);
    if (i.price !== null && !(Number.isFinite(i.price) && i.price > 0)) errors.push('Precio inválido en ' + i.id + ' (número mayor a 0, o null para "a confirmar").');
  }
}
const scripts = [...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)].map(x => x[1]);
scripts.forEach((code, n) => { try { new vm.Script(code); } catch (e) { errors.push('Error de sintaxis en <script #' + (n + 1) + '>: ' + e.message); } });

if (errors.length) { console.error('BUILD CANCELADO:\n- ' + errors.join('\n- ')); process.exit(1); }

const result = 'const html = ' + JSON.stringify(html) + ';\nconst notFoundHtml = ' + JSON.stringify(notFound) + ';\n\n' + logic;
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, result);
console.log('worker escrito en', out, '(' + result.length + ' bytes; ' + menu.length + ' categorías; ' + scripts.length + ' scripts verificados)');
