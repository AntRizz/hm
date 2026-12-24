// Server locale senza dipendenze: node scripts/server.mjs [porta] [cartella]
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const TIPI = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.txt': 'text/plain' };

/** Avvia il server; porta 0 = porta libera. L'app sta sotto /hm/ come su GitHub Pages. → {url, chiudi} */
export async function avviaServer(porta = 0, cartella = 'app') {
  const radice = resolve(cartella);
  const s = createServer(async (req, res) => {
    const via = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (!via.startsWith('/hm/')) { res.writeHead(302, { location: '/hm/' }).end(); return; }
    const file = join(radice, normalize(via.slice(3)), via.endsWith('/') ? 'index.html' : '');
    try {
      if (!file.startsWith(radice)) throw new Error('fuori');
      const dati = await readFile(file);
      res.writeHead(200, { 'content-type': TIPI[extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-cache' }).end(dati);
    } catch { res.writeHead(404).end('Non trovato'); }
  });
  await new Promise((r) => s.listen(porta, '127.0.0.1', r));
  return { url: `http://127.0.0.1:${s.address().port}/hm/`, chiudi: () => { s.closeAllConnections(); return new Promise((r) => s.close(r)); } };
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { url } = await avviaServer(Number(process.argv[2] ?? 8080), process.argv[3] ?? 'app');
  console.log(url);
}
