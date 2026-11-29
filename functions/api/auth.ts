import { COOKIE, type Contexte, nettoyer, pageResultat, redirection } from '../../lib/oauth.ts';

/** GET /api/auth : point de départ de la connexion GitHub ouvert par Decap dans une popup. */
export const onRequestGet = async ({ request, env: brut }: Contexte) => {
  const env = nettoyer(brut);
  if (!env.GITHUB_CLIENT_ID) return pageResultat('error', { message: 'GITHUB_CLIENT_ID manquant côté Cloudflare' });
  const state = crypto.randomUUID();
  const url = new URL('https://github.com/login/oauth/authorize');
  url.searchParams.set('client_id', env.GITHUB_CLIENT_ID);
  url.searchParams.set('redirect_uri', redirection(request.url));
  url.searchParams.set('scope', env.GITHUB_SCOPE || 'public_repo');
  url.searchParams.set('state', state);
  return new Response(null, {
    status: 302,
    headers: {
      Location: url.toString(),
      'Cache-Control': 'no-store',
      'Set-Cookie': `${COOKIE}=${state}; Path=/api; HttpOnly; Secure; SameSite=Lax; Max-Age=600`,
    },
  });
};
