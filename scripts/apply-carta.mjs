// Copia la carta de scripts/carta.mjs a index.html (línea `var MENU = [...];`, siempre en una sola línea).
// Uso: node scripts/apply-carta.mjs && node scripts/build-worker.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { MENU } from './carta.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const file = resolve(root, 'index.html');
const html = readFileSync(file, 'utf8');
const re = /var MENU = \[[^\r\n]*\];/;
if (!re.test(html)) { console.error("No se encontró 'var MENU = [...];' en index.html"); process.exit(1); }
const ids = new Set();
for (const c of MENU) for (const i of c.items) {
  if (ids.has(i.id)) { console.error('ID repetido: ' + i.id); process.exit(1); }
  ids.add(i.id);
}
writeFileSync(file, html.replace(re, () => 'var MENU = ' + JSON.stringify(MENU) + ';'));
const sinPrecio = MENU.flatMap(c => c.items).filter(i => i.price == null).length;
console.log('Carta aplicada: ' + ids.size + ' productos, ' + sinPrecio + ' sin precio (se muestran como "Consultar").');
