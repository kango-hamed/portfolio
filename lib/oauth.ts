/* ======================================================================
 * Serveur OAuth GitHub pour Decap CMS, en Cloudflare Pages Functions.
 *
 * Pourquoi : Decap (dans le navigateur) a besoin d'un jeton GitHub pour lire et écrire le dépôt.
 * L'échange « code → jeton » exige le secret de l'OAuth App, qui ne doit jamais aller dans le navigateur :
 * ces deux petites fonctions le font côté serveur, sur le même domaine que le site.
 *
 *   /admin  ──(popup)──▶ /api/auth      → redirige vers github.com/login/oauth/authorize (+ state en cookie)
 *   GitHub  ──────────▶ /api/callback  → vérifie state, échange le code contre un jeton,
 *                                         renvoie une page qui transmet le jeton à /admin par postMessage
 *
 * Secrets (Cloudflare Pages → Settings → Variables and Secrets) : GITHUB_CLIENT_ID, GITHUB_CLIENT_SECRET.
 * Optionnel : GITHUB_SCOPE (défaut « public_repo », dépôt public ; « repo » si le dépôt devient privé).
 * Ce module est hors de functions/ pour ne pas devenir une route ; Cloudflare l’intègre au paquet des fonctions.
 * ====================================================================== */

export type Env = { GITHUB_CLIENT_ID?: string; GITHUB_CLIENT_SECRET?: string; GITHUB_SCOPE?: string };
export type Contexte = { request: Request; env: Env };

/** Valeurs lues sans espaces autour : un copier-coller dans Cloudflare en ajoute facilement (→ client_id inconnu, 404 GitHub). */
export const nettoyer = (env: Env): Env => ({
  GITHUB_CLIENT_ID: env.GITHUB_CLIENT_ID?.trim(),
  GITHUB_CLIENT_SECRET: env.GITHUB_CLIENT_SECRET?.trim(),
  GITHUB_SCOPE: env.GITHUB_SCOPE?.trim(),
});

export const COOKIE = 'decap_oauth_state';

export const redirection = (url: string) => new URL('/api/callback', url).toString();

export function lireCookie(request: Request, nom: string) {
  const c = request.headers.get('Cookie') ?? '';
  for (const part of c.split(';')) {
    const [k, ...v] = part.trim().split('=');
    if (k === nom) return v.join('=');
  }
  return '';
}

/** Page renvoyée dans la popup : poignée de main Decap, puis envoi du résultat à la fenêtre /admin du même domaine. */
export function pageResultat(statut: 'success' | 'error', contenu: Record<string, string>) {
  const message = `authorization:github:${statut}:${JSON.stringify(contenu)}`;
  // JSON.stringify + échappement de « < » : aucune injection possible dans la balise <script>.
  const js = JSON.stringify(message).replace(/</g, '\\u003c');
  const html = `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="robots" content="noindex">
<title>Connexion GitHub</title></head><body style="font-family:system-ui;background:#0b0b0c;color:#f1f1ef">
<p>${statut === 'success' ? 'Connexion réussie, cette fenêtre va se fermer.' : 'La connexion a échoué. Vous pouvez fermer cette fenêtre.'}</p>
<script>
(function () {
  var message = ${js};
  function recevoir(e) {
    // Le jeton n'est transmis qu'à une page du même domaine que ce serveur.
    if (e.origin !== window.location.origin) return;
    window.opener.postMessage(message, e.origin);
    window.removeEventListener('message', recevoir);
    setTimeout(function () { window.close(); }, 500);
  }
  if (!window.opener) return;
  window.addEventListener('message', recevoir);
  window.opener.postMessage('authorizing:github', window.location.origin);
})();
</script></body></html>`;
  return new Response(html, {
    status: statut === 'success' ? 200 : 400,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
      // Le cookie de state ne sert qu'une fois.
      'Set-Cookie': `${COOKIE}=; Path=/api; HttpOnly; Secure; SameSite=Lax; Max-Age=0`,
    },
  });
}
