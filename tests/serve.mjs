// Corre el fetch() del Worker en Node. Uso: node tests/serve.mjs <dist/worker.js> <puerto>
import http from 'node:http';
import { pathToFileURL } from 'node:url';
const [,, workerPath, port = '8787'] = process.argv;
const worker = (await import(pathToFileURL(workerPath).href)).default;
http.createServer(async (req, res) => {
  const r = new Request('http://localhost:' + port + req.url, { method: req.method, headers: req.headers });
  const out = await worker.fetch(r, {});
  const h = {}; out.headers.forEach((v, k) => h[k] = v);
  res.writeHead(out.status, h); res.end(Buffer.from(await out.arrayBuffer()));
}).listen(port, () => console.log('listening', port));
