import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { describe, expect, it, vi } from 'vitest';
import { schemas } from '@/lib/content';
import { filtresDepuisTopics, gardeFou, importer, nettoyerReadme, nomLisible, premierParagraphe, slugifier, type Depot } from '@/lib/import';
import { creerContenu, projetComplet } from './aide';

/* Fixtures : réponses de l'API GitHub et de Groq, sans aucun appel réseau. */
const README = `# outil-deploy

[![CI](https://img.shields.io/badge/ci-ok-green)](https://github.com/x/y/actions)
![capture](docs/capture.png)

Déploie une application Node.js dans un conteneur Docker sur AWS, avec GitHub Actions.

## Fonctionnalités

- Build multi-étapes, image de 120 Mo
- Déploiement à chaque push
`;
function faux(o: { prive?: boolean; readme?: string | null; groq?: unknown; groqStatus?: number; topics?: string[] } = {}) {
  const repo = { full_name: 'kango-hamed/outil-deploy', name: 'outil-deploy', description: 'Pipeline de déploiement Docker vers AWS',
    homepage: 'https://deploy.example.com', topics: o.topics ?? ['docker', 'aws', 'github-actions'], private: !!o.prive,
    html_url: 'https://github.com/kango-hamed/outil-deploy' };
  return vi.fn(async (url: string | URL | Request, _init?: RequestInit) => {
    const u = String(url);
    if (u.endsWith('/repos/kango-hamed/outil-deploy')) return Response.json(repo);
    if (u.endsWith('/languages')) return Response.json({ JavaScript: 500, Dockerfile: 2000 });
    if (u.endsWith('/readme')) return o.readme === null ? new Response('', { status: 404 }) : Response.json({ content: Buffer.from(o.readme ?? README).toString('base64'), encoding: 'base64' });
    if (u.includes('api.groq.com')) {
      if (o.groqStatus) return new Response('', { status: o.groqStatus });
      return Response.json({ choices: [{ message: { content: typeof o.groq === 'string' ? o.groq : JSON.stringify(o.groq ?? {}) } }] });
    }
    return new Response('', { status: 404 });
  });
}
const valider = (data: unknown, f: string) => {
  const r = schemas.projet.safeParse(data);
  if (!r.success) throw new Error(`${f} : ${r.error.message}`);
};
const lire = (dir: string, slug: string) => {
  const t = fs.readFileSync(path.join(dir, 'projets', `${slug}.md`), 'utf8');
  return { texte: t, ...matter(t) };
};

describe('outils', () => {
  it('slug et nom lisible', () => {
    expect(slugifier('Mon_Dépôt.Été')).toBe('mon-depot-ete');
    expect(nomLisible('aeemci-plateform')).toBe('Aeemci Plateform');
  });
  it('filtres déduits des topics', () => {
    expect(filtresDepuisTopics(['docker', 'aws', 'nextjs', 'esp32', 'inconnu'])).toEqual(['devops', 'web', 'iot']);
  });
  it('README nettoyé : sans badges, images ni titre', () => {
    const n = nettoyerReadme(README);
    expect(n).not.toMatch(/shields|capture\.png|^# outil/);
    expect(premierParagraphe(README)).toBe('Déploie une application Node.js dans un conteneur Docker sur AWS, avec GitHub Actions.');
  });
});

describe('gardeFou()', () => {
  const d: Depot = { repo: 'a/b', nom: 'b', description: '', homepage: '', topics: ['docker'], prive: false, url: '', langages: ['Go'], readme: README };
  it('retire un terme de stack absent des sources', () => {
    const p = gardeFou({ accroche: '', points: [], fonctionnalites: [], categorie: '', stack: ['Docker', 'Kubernetes', 'AWS', 'Go'] }, d);
    expect(p.stack).toEqual(['Docker', 'AWS', 'Go']);
  });
  it('retire un point contenant un nombre absent du README', () => {
    const p = gardeFou({ accroche: '', points: ['Image de 120 Mo', 'Déploiement en 30 secondes', 'Sans chiffre'], fonctionnalites: [], categorie: '', stack: [] }, d);
    expect(p.points).toEqual(['Image de 120 Mo', 'Sans chiffre']);
  });
});

describe('importer()', () => {
  it('refuse un dépôt déjà importé (code 2), sans appel réseau', async () => {
    const dir = creerContenu({ projets: { existant: projetComplet({ depot: 'kango-hamed/outil-deploy' }) } });
    const f = faux();
    await expect(importer({ repo: 'Kango-Hamed/Outil-Deploy', contentDir: dir, fetch: f, sec: true })).rejects.toMatchObject({ code: 2 });
    expect(f).not.toHaveBeenCalled();
  });

  it('crée une fiche masquée valide, sans IA (--sec)', async () => {
    const dir = creerContenu();
    const r = await importer({ repo: 'kango-hamed/outil-deploy', contentDir: dir, fetch: faux(), sec: true, valider });
    expect(r.slug).toBe('outil-deploy');
    const { data, content, texte } = lire(dir, 'outil-deploy');
    expect(data).toMatchObject({
      nom: 'Outil Deploy', titre: 'Outil Deploy', visible: false, depot: 'kango-hamed/outil-deploy', ordre: 99,
      statut: 'Brouillon importé', icone: 'docs', accent: 'bleu', resume: 'Pipeline de déploiement Docker vers AWS',
      lien: 'https://deploy.example.com', code: 'https://github.com/kango-hamed/outil-deploy', filtres: ['devops'],
    });
    expect(data.stack).toEqual(['Dockerfile', 'JavaScript', 'Docker', 'AWS', 'GitHub Actions']);
    expect(content).toContain('Déploie une application');
    expect(content).not.toMatch(/shields|capture\.png/);
    expect(texte).toMatch(/^---\n# Pré-rédaction IA désactivée/);
  });

  it('le contenu importé passe la validation du site', async () => {
    const dir = creerContenu();
    await importer({ repo: 'kango-hamed/outil-deploy', contentDir: dir, fetch: faux(), sec: true });
    vi.resetModules();
    vi.stubEnv('PORTFOLIO_CONTENT_DIR', dir);
    const m = await import('@/lib/content');
    expect(m.projets().map((p) => p.slug)).toEqual(['outil-deploy']);
    vi.unstubAllEnvs();
  });

  it('dépôt privé : code vide', async () => {
    const dir = creerContenu();
    await importer({ repo: 'kango-hamed/outil-deploy', contentDir: dir, fetch: faux({ prive: true }), sec: true });
    expect(lire(dir, 'outil-deploy').data.code).toBe('');
  });

  it('nom de fichier déjà pris par un autre projet : suffixe -2', async () => {
    const dir = creerContenu({ projets: { 'outil-deploy': projetComplet({ depot: 'autre/depot' }) } });
    const r = await importer({ repo: 'kango-hamed/outil-deploy', contentDir: dir, fetch: faux(), sec: true });
    expect(r.slug).toBe('outil-deploy-2');
  });

  it('sans README ni description : résumé vide, fiche quand même valide', async () => {
    const dir = creerContenu();
    const f = faux({ readme: null });
    const r = await importer({ repo: 'kango-hamed/outil-deploy', contentDir: dir, fetch: f, sec: true, valider });
    expect(r.slug).toBe('outil-deploy');
  });

  it('intègre les propositions de l’IA après garde-fou', async () => {
    const dir = creerContenu();
    const groq = {
      accroche: 'Un déploiement *automatique* vers AWS',
      points: ['Image Docker multi-étapes de 120 Mo', 'Pipeline en 12 étapes', 'Déploiement à chaque push'],
      fonctionnalites: [{ titre: 'Build', texte: 'Multi-étapes.' }, { titre: 'Déploiement', texte: 'À chaque push.' }],
      categorie: 'DevOps',
      stack: ['Docker', 'Terraform', 'Node.js'],
    };
    const f = faux({ groq });
    const r = await importer({ repo: 'kango-hamed/outil-deploy', contentDir: dir, fetch: f, groqKey: 'gsk_test', valider });
    expect(r.ia).toBe(true);
    const { data, texte } = lire(dir, 'outil-deploy');
    expect(data.accroche).toBe('Un déploiement *automatique* vers AWS');
    expect(data.points).toEqual(['Image Docker multi-étapes de 120 Mo', 'Déploiement à chaque push']); // « 12 » inventé
    expect(data.stack).toContain('Node.js');
    expect(data.stack).not.toContain('Terraform'); // absent du README
    expect(data.categorie).toBe('DevOps');
    expect(texte).toMatch(/^---\n# Pré-rédaction IA \(Groq\) à relire/);
    const appel = f.mock.calls.find(([u]) => String(u).includes('groq'))!;
    const corps = JSON.parse((appel[1] as RequestInit).body as string);
    expect(corps.response_format).toEqual({ type: 'json_object' });
    expect(corps.messages[1].content).toContain('Déploie une application');
  });

  it('réponse IA invalide : la fiche est créée sans IA, avec un commentaire', async () => {
    const dir = creerContenu();
    const r = await importer({ repo: 'kango-hamed/outil-deploy', contentDir: dir, fetch: faux({ groq: 'pas du json' }), groqKey: 'k', valider });
    expect(r.ia).toBe(false);
    const { data, texte } = lire(dir, 'outil-deploy');
    expect(texte).toMatch(/^---\n# Pré-rédaction IA indisponible/);
    expect(data.accroche).toBe('');
  });

  it('erreur HTTP de Groq : fiche créée sans IA', async () => {
    const dir = creerContenu();
    const r = await importer({ repo: 'kango-hamed/outil-deploy', contentDir: dir, fetch: faux({ groqStatus: 429 }), groqKey: 'k' });
    expect(r.note).toContain('HTTP 429');
  });

  it('dépôt introuvable : erreur claire', async () => {
    const dir = creerContenu();
    await expect(importer({ repo: 'kango-hamed/absent', contentDir: dir, fetch: faux(), sec: true })).rejects.toThrow(/introuvable/);
  });
});
