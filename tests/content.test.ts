import { afterEach, describe, expect, it, vi } from 'vitest';
import { charger, creerContenu, projetComplet } from './aide';

afterEach(() => vi.unstubAllEnvs());

describe('periode()', () => {
  it.each([
    ['2025-09', 'en cours', 'Depuis sept. 2025'],
    ['2025-03', '2025-09', 'Mars – sept. 2025'],
    ['2022', '2025', '2022 – 2025'],
    ['2026-12', '', 'Déc. 2026'],
  ])('%s / %s → %s', async (debut, fin, attendu) => {
    const { periode } = await charger();
    expect(periode(debut, fin)).toBe(attendu);
  });
});

describe('parcours', () => {
  it("trie : en cours d'abord, puis la fin la plus récente", async () => {
    const dir = creerContenu({
      parcours: {
        ancien: { titre: 'Ancien', type: 'formation', debut: '2018', fin: '2020' },
        recent: { titre: 'Récent', type: 'formation', debut: '2021', fin: '2024-06' },
        actuel: { titre: 'Actuel', type: 'formation', debut: '2025-09', fin: 'en cours' },
        ponctuel: { titre: 'Ponctuel', type: 'competition', debut: '2023-05' },
      },
    });
    const { parcours } = await charger({ PORTFOLIO_CONTENT_DIR: dir });
    expect(parcours().map((e) => e.slug)).toEqual(['actuel', 'recent', 'ponctuel', 'ancien']);
  });

  it('refuse une date au mauvais format', async () => {
    const dir = creerContenu({ parcours: { x: { titre: 'X', type: 'formation', debut: 'mars 2025' } } });
    const { parcours } = await charger({ PORTFOLIO_CONTENT_DIR: dir });
    expect(() => parcours()).toThrow(/parcours\/x\.md invalide[\s\S]*AAAA ou AAAA-MM/);
  });

  it('refuse une fin antérieure au début', async () => {
    const dir = creerContenu({ parcours: { x: { titre: 'X', type: 'formation', debut: '2025-09', fin: '2024' } } });
    const { parcours } = await charger({ PORTFOLIO_CONTENT_DIR: dir });
    expect(() => parcours()).toThrow(/x\.md : la fin \(2024\) précède le début \(2025-09\)/);
  });

  it('refuse un projet lié inexistant', async () => {
    const dir = creerContenu({ parcours: { x: { titre: 'X', type: 'formation', debut: '2025', projets: ['fantome'] } } });
    const { parcours } = await charger({ PORTFOLIO_CONTENT_DIR: dir });
    expect(() => parcours()).toThrow(/projet lié inconnu « fantome »/);
  });

  it('accepte null pour les champs optionnels (clés vides écrites par le CMS)', async () => {
    const dir = creerContenu({
      parcours: { x: { titre: 'X', type: 'formation', debut: '2025', fin: null, structure: null, lieu: null, projets: null } },
    });
    const { parcours } = await charger({ PORTFOLIO_CONTENT_DIR: dir });
    expect(parcours()[0]).toMatchObject({ fin: '', structure: '', lieu: '', projets: [], periode: '2025' });
  });
});

describe('projets', () => {
  it('accepte un projet masqué avec seulement nom', async () => {
    const dir = creerContenu({ projets: { brouillon: { nom: 'Brouillon', visible: false } } });
    const { projets } = await charger({ PORTFOLIO_CONTENT_DIR: dir });
    expect(projets()[0].data).toMatchObject({ nom: 'Brouillon', titre: 'Brouillon', visible: false, icone: 'docs', points: [] });
  });

  it('refuse un projet visible sans accroche, en citant le fichier et le champ', async () => {
    const sansAccroche = projetComplet();
    delete sansAccroche.accroche;
    const dir = creerContenu({ projets: { incomplet: sansAccroche } });
    const { projets } = await charger({ PORTFOLIO_CONTENT_DIR: dir });
    expect(() => projets()).toThrow(/projets\/incomplet\.md invalide[\s\S]*obligatoire pour un projet visible[\s\S]*accroche/);
  });

  it("accepte null pour les champs optionnels d'un projet visible", async () => {
    const dir = creerContenu({
      projets: {
        p: projetComplet({ architecture: null, defis: null, suite: null, lien: null, code: null, stackDetail: null, statut: null, filtres: null }),
        q: projetComplet({ medias: [{ type: 'image', legende: null, fichier: null, poster: null }] }),
      },
    });
    const { projets } = await charger({ PORTFOLIO_CONTENT_DIR: dir });
    expect(projets()[0].data).toMatchObject({ architecture: undefined, defis: undefined, code: '', filtres: [] });
    expect(projets()[1].data.medias).toEqual([{ type: 'image', legende: '', fichier: '', poster: '' }]);
  });

  it('refuse une icône inconnue', async () => {
    const dir = creerContenu({ projets: { p: projetComplet({ icone: 'licorne' }) } });
    const { projets } = await charger({ PORTFOLIO_CONTENT_DIR: dir });
    expect(() => projets()).toThrow(/p\.md : icône inconnue « licorne »/);
  });

  it('masque les projets visible: false en production, les montre en aperçu', async () => {
    const dir = creerContenu({ projets: { a: projetComplet(), b: { nom: 'B', visible: false } } });
    let m = await charger({ PORTFOLIO_CONTENT_DIR: dir, NODE_ENV: 'production' });
    expect(m.projets().map((p) => p.slug)).toEqual(['a']);
    m = await charger({ PORTFOLIO_CONTENT_DIR: dir, NODE_ENV: 'production', CF_PAGES_BRANCH: 'cms/projets/b' });
    expect(m.projets().map((p) => p.slug)).toEqual(['a', 'b']);
  });
});

describe('médias', () => {
  it('résout les chemins relatifs, absolus (écrits par Decap) et les URL', async () => {
    const { mediaUrl } = await charger();
    const p = { slug: 'musia' } as Parameters<typeof mediaUrl>[0];
    expect(mediaUrl(p, 'capture.jpg')).toBe('/media/musia/capture.jpg');
    expect(mediaUrl(p, '/media/musia/capture.jpg')).toBe('/media/musia/capture.jpg');
    expect(mediaUrl(p, 'https://r2.example.com/v.mp4')).toBe('https://r2.example.com/v.mp4');
    expect(mediaUrl(p, '')).toBe('');
  });
});

describe('APERCU', () => {
  it('faux en production sans variable', async () => {
    expect((await charger({ NODE_ENV: 'production' })).APERCU).toBe(false);
  });
  it('vrai avec CF_PAGES_BRANCH=feature-x', async () => {
    expect((await charger({ NODE_ENV: 'production', CF_PAGES_BRANCH: 'feature-x' })).APERCU).toBe(true);
  });
  it('faux avec CF_PAGES_BRANCH=main', async () => {
    expect((await charger({ NODE_ENV: 'production', CF_PAGES_BRANCH: 'main' })).APERCU).toBe(false);
  });
  it('vrai avec PORTFOLIO_APERCU=1', async () => {
    expect((await charger({ NODE_ENV: 'production', PORTFOLIO_APERCU: '1' })).APERCU).toBe(true);
  });
  it('vrai en développement', async () => {
    expect((await charger({ NODE_ENV: 'development' })).APERCU).toBe(true);
  });
});

describe('profil', () => {
  it('lit le bandeau en liste d’objets avant/valeur (format Decap)', async () => {
    const m = await charger();
    for (const b of m.lireProfil().bandeau) expect(b).toEqual({ avant: expect.any(String), valeur: expect.any(String) });
  });
  it('refuse l’ancien format en paires', async () => {
    const { lireProfil } = await charger();
    const dir = creerContenu({ profil: { ...lireProfil(), bandeau: [['Basé à', 'Abidjan']] } });
    const m = await charger({ PORTFOLIO_CONTENT_DIR: dir });
    expect(() => m.lireProfil()).toThrow(/profil\.json invalide[\s\S]*bandeau/);
  });
});

describe('contenu réel (non-régression)', () => {
  it('content/ est valide', async () => {
    const m = await charger({ NODE_ENV: 'production' });
    expect(m.projets().length).toBeGreaterThan(0);
    expect(m.parcours().length).toBeGreaterThan(0);
    expect(m.lireProfil().nom).toBeTruthy();
  });
});
