import { COOKIE, type Contexte, nettoyer, lireCookie, pageResultat, redirection } from '../../lib/oauth.ts';

/** GET /api/callback : GitHub revient ici avec ?code=…&state=… après autorisation. */
export const onRequestGet = async ({ request, env: brut }: Contexte) => {
  const env = nettoyer(brut);
  const url = new URL(request.url);
  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');
  const attendu = lireCookie(request, COOKIE);

  if (url.searchParams.get('error')) return pageResultat('error', { message: url.searchParams.get('error_description') || 'Accès refusé' });
  if (!code || !state || !attendu || state !== attendu) return pageResultat('error', { message: 'Requête invalide (state)' });
  if (!env.GITHUB_CLIENT_ID || !env.GITHUB_CLIENT_SECRET) return pageResultat('error', { message: 'Secrets GitHub manquants côté Cloudflare' });

  try {
    const r = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json', 'User-Agent': 'portfolio-decap-oauth' },
      body: JSON.stringify({
        client_id: env.GITHUB_CLIENT_ID,
        client_secret: env.GITHUB_CLIENT_SECRET,
        code,
        redirect_uri: redirection(request.url),
      }),
    });
    const data = (await r.json()) as { access_token?: string; error?: string; error_description?: string };
    if (!data.access_token) return pageResultat('error', { message: data.error_description || data.error || 'Échange du code impossible' });
    return pageResultat('success', { token: data.access_token, provider: 'github' });
  } catch {
    return pageResultat('error', { message: 'GitHub injoignable' });
  }
};
