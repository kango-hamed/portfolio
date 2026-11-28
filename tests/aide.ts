import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import matter from 'gray-matter';
import { vi } from 'vitest';

type Fiche = Record<string, unknown>;
const profilReel = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'content', 'profil.json'), 'utf8'));

/** Projet visible complet, valide par défaut ; les tests en retirent ou modifient des champs. */
export const projetComplet = (extra: Fiche = {}): Fiche => ({
  nom: 'Test', titre: 'Projet test', categorie: 'Web', accroche: 'Un *test*', resume: 'Résumé',
  points: ['Un point'], stack: ['TypeScript'], fonctionnalites: [{ titre: 'A', texte: 'B' }], icone: 'docs', ...extra,
});

/** Écrit un dossier de contenu temporaire (fixtures) et renvoie son chemin. */
export function creerContenu(c: { projets?: Record<string, Fiche>; parcours?: Record<string, Fiche>; profil?: Fiche } = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'portfolio-'));
  for (const d of ['projets', 'parcours']) fs.mkdirSync(path.join(dir, d));
  for (const [slug, data] of Object.entries(c.projets ?? {}))
    fs.writeFileSync(path.join(dir, 'projets', `${slug}.md`), matter.stringify('Description.', data));
  for (const [slug, data] of Object.entries(c.parcours ?? {}))
    fs.writeFileSync(path.join(dir, 'parcours', `${slug}.md`), matter.stringify('', data));
  fs.writeFileSync(path.join(dir, 'profil.json'), JSON.stringify(c.profil ?? profilReel));
  return dir;
}

/** Recharge lib/content.ts avec des variables d'environnement données (APERCU et le dossier sont lus au chargement). */
export async function charger(env: Record<string, string | undefined> = {}) {
  vi.resetModules();
  vi.unstubAllEnvs();
  vi.stubEnv('CF_PAGES_BRANCH', undefined);
  vi.stubEnv('PORTFOLIO_APERCU', undefined);
  vi.stubEnv('PORTFOLIO_CONTENT_DIR', undefined);
  for (const [k, v] of Object.entries(env)) vi.stubEnv(k, v);
  return import('@/lib/content');
}
