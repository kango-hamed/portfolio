import { afterEach, describe, expect, it, vi } from 'vitest';
import { onRequestGet as auth } from '@/functions/api/auth';
import { onRequestGet as callback } from '@/functions/api/callback';

const env = { GITHUB_CLIENT_ID: 'id-test', GITHUB_CLIENT_SECRET: 'secret-test' };
const SITE = 'https://hamed.pages.dev';

afterEach(() => vi.unstubAllGlobals());

describe('/api/auth', () => {
  it('redirige vers GitHub avec client_id, scope, redirect_uri et un state mis en cookie', async () => {
    const r = await auth({ request: new Request(`${SITE}/api/auth?provider=github`), env });
    expect(r.status).toBe(302);
    const loc = new URL(r.headers.get('Location')!);
    expect(loc.origin + loc.pathname).toBe('https://github.com/login/oauth/authorize');
    expect(loc.searchParams.get('client_id')).toBe('id-test');
    expect(loc.searchParams.get('scope')).toBe('public_repo');
    expect(loc.searchParams.get('redirect_uri')).toBe(`${SITE}/api/callback`);
    const state = loc.searchParams.get('state')!;
    expect(r.headers.get('Set-Cookie')).toMatch(new RegExp(`decap_oauth_state=${state};.*HttpOnly; Secure; SameSite=Lax`));
  });

  it('ignore les espaces collés autour des valeurs', async () => {
    const r = await auth({ request: new Request(`${SITE}/api/auth`), env: { GITHUB_CLIENT_ID: '  id-test \t' } });
    expect(new URL(r.headers.get('Location')!).searchParams.get('client_id')).toBe('id-test');
  });

  it('signale un client_id manquant', async () => {
    const r = await auth({ request: new Request(`${SITE}/api/auth`), env: {} });
    expect(r.status).toBe(400);
    expect(await r.text()).toContain('GITHUB_CLIENT_ID manquant');
  });
});

describe('/api/callback', () => {
  const appel = (qs: string, cookie = 'decap_oauth_state=abc') =>
    callback({ request: new Request(`${SITE}/api/callback?${qs}`, { headers: { Cookie: cookie } }), env });

  it('refuse un state différent du cookie, sans appeler GitHub', async () => {
    const f = vi.fn();
    vi.stubGlobal('fetch', f);
    const r = await appel('code=c&state=autre');
    expect(r.status).toBe(400);
    expect(await r.text()).toContain('authorization:github:error:');
    expect(f).not.toHaveBeenCalled();
  });

  it('échange le code et renvoie le jeton au format attendu par Decap', async () => {
    const f = vi.fn().mockResolvedValue(Response.json({ access_token: 'gho_test' }));
    vi.stubGlobal('fetch', f);
    const r = await appel('code=c&state=abc');
    expect(r.status).toBe(200);
    const html = await r.text();
    expect(html).toContain(JSON.stringify('authorization:github:success:{"token":"gho_test","provider":"github"}'));
    expect(html).toContain('e.origin !== window.location.origin');
    expect(JSON.parse(f.mock.calls[0][1].body)).toMatchObject({ client_id: 'id-test', client_secret: 'secret-test', code: 'c' });
    expect(r.headers.get('Set-Cookie')).toContain('Max-Age=0');
  });

  it('envoie à GitHub des identifiants sans espaces', async () => {
    const f = vi.fn().mockResolvedValue(Response.json({ access_token: 'gho_test' }));
    vi.stubGlobal('fetch', f);
    await callback({
      request: new Request(`${SITE}/api/callback?code=c&state=abc`, { headers: { Cookie: 'decap_oauth_state=abc' } }),
      env: { GITHUB_CLIENT_ID: ' id-test ', GITHUB_CLIENT_SECRET: ' secret-test ' },
    });
    expect(JSON.parse(f.mock.calls[0][1].body)).toMatchObject({ client_id: 'id-test', client_secret: 'secret-test' });
  });

  it("transmet l'erreur de GitHub", async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json({ error: 'bad_verification_code' })));
    const r = await appel('code=c&state=abc');
    expect(await r.text()).toContain('bad_verification_code');
  });

  it('échappe le contenu injecté dans le script', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json({ error_description: '</script><script>alert(1)</script>' })));
    const html = await (await appel('code=c&state=abc')).text();
    expect(html).not.toContain('</script><script>alert(1)');
  });
});
