import https from 'node:https';
import http from 'node:http';
import { readFileSync, createReadStream, existsSync, statSync } from 'node:fs';
import { resolve, sep, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)), process.env.INSULIN_DIST || 'dist');
const keyPath = resolve(process.env.TLS_KEY || '.cert/cert.key');
const certPath = resolve(process.env.TLS_CERT || '.cert/cert.crt');
const api = new URL(process.env.API_TARGET || 'http://127.0.0.1:3000');
const media = new URL(process.env.MEDIA_TARGET || 'http://127.0.0.1:9000');
const port = Number(process.env.HTTPS_PORT || 8443);
const types = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript', '.css': 'text/css',
  '.mp4': 'video/mp4', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json', '.ico': 'image/x-icon' };

function proxy(req, res, target, path) {
  const transport = target.protocol === 'https:' ? https : http;
  const upstream = transport.request({
    protocol: target.protocol, hostname: target.hostname, port: target.port,
    method: req.method, path,
    headers: { ...req.headers, host: target.host, 'x-forwarded-proto': 'https',
      'x-forwarded-host': req.headers.host, 'x-forwarded-for': req.socket.remoteAddress },
  }, response => {
    res.writeHead(response.statusCode || 502, { ...response.headers, 'cache-control': 'no-store' });
    response.pipe(res);
  });
  upstream.on('error', () => { if (!res.headersSent) res.writeHead(502, { 'content-type': 'application/json' }); res.end('{"message":"Backend unavailable"}'); });
  upstream.setTimeout(15000, () => upstream.destroy());
  req.on('aborted', () => upstream.destroy());
  req.pipe(upstream);
}
const server = https.createServer({ key: readFileSync(keyPath), cert: readFileSync(certPath) }, (req, res) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  const url = new URL(req.url || '/', 'https://localhost');
  if (url.pathname === '/api' || url.pathname.startsWith('/api/')) return proxy(req, res, api, url.pathname + url.search);
  if (url.pathname.startsWith('/s3/')) return proxy(req, res, media, url.pathname.slice(3) + url.search);
  if (!['GET', 'HEAD'].includes(req.method || '')) { res.writeHead(405); return res.end(); }
  let requested;
  try { requested = decodeURIComponent(url.pathname); } catch { res.writeHead(400); return res.end(); }
  let file = resolve(root, `.${requested}`);
  if (file !== root && !file.startsWith(root + sep)) { res.writeHead(403); return res.end(); }
  if (existsSync(file) && statSync(file).isDirectory()) file = resolve(file, 'index.html');
  if (!existsSync(file)) {
    // BrowserRouter: HTML fallback только для переходов, не для отсутствующего JS/manifest.
    if (req.headers.accept?.includes('text/html')) file = resolve(root, 'index.html');
    else { res.writeHead(404); return res.end(); }
  }
  if (!existsSync(file)) { res.writeHead(503); return res.end('Run npm run build:local first'); }
  res.setHeader('content-type', types[extname(file)] || 'application/octet-stream');
  res.setHeader('cache-control', 'no-cache');
  if (req.method === 'HEAD') return res.end();
  createReadStream(file).pipe(res);
});
server.listen(port, '0.0.0.0', () => console.log(`Insulin HTTPS listening on ${port}; API upstream ${api.origin}`));
