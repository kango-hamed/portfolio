#!/usr/bin/env node
/* Sert le site construit (out/) ET les Pages Functions (functions/api/*) en local, comme Cloudflare Pages :
 * permet de tester la vraie connexion GitHub de /admin avant le déploiement.
 *
 *   npm run build && npm run serveur-local      → http://localhost:8788 (et /admin/)
 *
 * Secrets lus dans .dev.vars (même convention que Cloudflare ; fichier ignoré par git, jamais committé) :
 *   GITHUB_CLIENT_ID=…
 *   GITHUB_CLIENT_SECRET=…
 * Ils viennent d'une OAuth App GitHub « de développement » dont l'Authorization callback URL est
 * http://localhost:8788/api/callback (distincte de celle de production).
 *
 * Limite : ce serveur appelle les mêmes fonctions, mais ne reproduit pas l'empaquetage de Cloudflare ;
 * le premier déploiement reste le test définitif de functions/.
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { Readable } from 'node:stream';
import { pathToFileURL } from 'node:url';

const racine = path.resolve(import.meta.dirname, '..');
const out = path.join(racine, 'out');
const PORT = Number(process.env.PORT || 8788);
if (!fs.existsSync(out)) {
  console.error('Dossier out/ absent : lance d’abord « npm run build ».');
  process.exit(1);
}

// .dev.vars : lignes CLE=valeur
const env = {};
const vars = path.join(racine, '.dev.vars');
if (fs.existsSync(vars)) {
  for (const l of fs.readFileSync(vars, 'utf8').split(/\r?\n/)) {
    const m = l.match(/^\s*([A-Z_][A-Z0-9_]*)\s*=\s*(.*?)\s*$/);
    if (m) env[m[1]] = m[2].replace(/^(['"])(.*)\1$/, '$2');
  }
}

// Routes = fichiers de functions/ (functions/api/auth.ts → /api/auth), comme le routage de Cloudflare Pages.
const routes = {};
for (const f of fs.readdirSync(path.join(racine, 'functions', 'api'))) {
  if (f.endsWith('.ts')) routes[`/api/${f.replace(/\.ts$/, '')}`] = await import(pathToFileURL(path.join(racine, 'functions', 'api', f)).href);
}

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.yml': 'text/yaml; charset=utf-8', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png',
  '.webp': 'image/webp', '.mp4': 'video/mp4', '.pdf': 'application/pdf', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8',
};

http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);
  const route = routes[url.pathname.replace(/\/$/, '')];
  if (route) {
    const handler = req.method === 'GET' ? route.onRequestGet ?? route.onRequest : route.onRequest;
    if (!handler) { res.writeHead(405); return res.end(); }
    const r = await handler({ request: new Request(url, { method: req.method, headers: req.headers }), env });
    res.writeHead(r.status, Object.fromEntries(r.headers));
    console.log(`${req.method} ${url.pathname} → ${r.status}`);
    return r.body ? Readable.fromWeb(r.body).pipe(res) : res.end();
  }
  // Fichiers statiques : /x/ → out/x/index.html, sinon 404.html (comme Pages).
  let f = path.join(out, decodeURIComponent(url.pathname));
  if (!f.startsWith(out)) { res.writeHead(403); return res.end(); }
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
  if (!fs.existsSync(f) && fs.existsSync(f + '.html')) f += '.html';
  const trouve = fs.existsSync(f);
  if (!trouve) f = path.join(out, '404.html');
  res.writeHead(trouve ? 200 : 404, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
}).listen(PORT, 'localhost', () => {
  console.log(`Site + fonctions : http://localhost:${PORT}  (admin : http://localhost:${PORT}/admin/)`);
  console.log(env.GITHUB_CLIENT_ID ? 'Secrets OAuth lus dans .dev.vars' : 'Pas de .dev.vars : /api/auth répondra « GITHUB_CLIENT_ID manquant »');
});
