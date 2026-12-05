// Serves the Baby Doll Care web app from ./public (no dependencies).
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { join, extname } from 'node:path';
const ROOT = join(import.meta.dirname, 'public');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.json': 'application/json' };
const FILES = new Set(['index.html', 'manifest.webmanifest', 'sw.js', 'icon.png', 'icon-192.png', 'icon-512.png', 'version.json']);
createServer(async (req, res) => {
  let name = decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/^\/+/, '') || 'index.html';
  if (!FILES.has(name)) {
    if (extname(name)) { res.writeHead(404, { 'content-type': 'text/plain' }); return res.end('Not found'); }
    name = 'index.html';
  }
  const body = await readFile(join(ROOT, name));
  const fresh = name === 'index.html' || name === 'sw.js' || name === 'version.json';
  res.writeHead(200, { 'content-type': TYPES[extname(name)], 'cache-control': fresh ? 'no-cache' : 'public, max-age=86400' });
  res.end(body);
}).listen(Number(process.env.PORT) || 3000);
