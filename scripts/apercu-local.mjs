#!/usr/bin/env node
/* Construit en local l'aperçu d'un brouillon créé par « npm run cms -- --brouillons »,
 * comme le ferait Cloudflare Pages pour une branche autre que main (éléments masqués visibles, pastille « Masqué »).
 *
 *   npm run apercu-local -- cms/projets/<slug>     puis  npm start  (sert out/)
 *   npm run apercu-local -- main                   état « publié » du clone, rendu comme en production
 *
 * Le contenu (content/) est lu dans la branche du clone .cms-test/ ; le code et public/ sont ceux de ce dossier
 * (une image envoyée dans le brouillon n'apparaît donc pas dans cet aperçu local).
 * Si la fiche est invalide, le build échoue avec le fichier et le champ fautifs : c'est le même contrôle qu'en ligne.
 */
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const racine = path.resolve(import.meta.dirname, '..');
const clone = path.join(racine, '.cms-test');
const branche = process.argv[2];
if (!branche) {
  console.error('Usage : npm run apercu-local -- <branche>   (ex. cms/projets/musia, ou main)');
  process.exit(1);
}
if (!fs.existsSync(path.join(clone, '.git'))) {
  console.error('Pas de clone de test : lance d’abord « npm run cms -- --brouillons ».');
  process.exit(1);
}

const branches = execFileSync('git', ['branch', '--format=%(refname:short)'], { cwd: clone, encoding: 'utf8' }).split('\n').filter(Boolean);
if (!branches.includes(branche)) {
  console.error(`Branche « ${branche} » absente du clone. Branches disponibles :\n  ${branches.join('\n  ')}`);
  process.exit(1);
}

// Extraction de content/ tel qu'il est dans la branche, sans changer la branche courante du clone.
const dest = path.join(racine, '.cms-test-apercu');
fs.rmSync(dest, { recursive: true, force: true });
const fichiers = execFileSync('git', ['ls-tree', '-r', '--name-only', branche, 'content'], { cwd: clone, encoding: 'utf8' }).split('\n').filter(Boolean);
for (const f of fichiers) {
  const cible = path.join(dest, f);
  fs.mkdirSync(path.dirname(cible), { recursive: true });
  fs.writeFileSync(cible, execFileSync('git', ['show', `${branche}:${f}`], { cwd: clone }));
}

console.log(`Aperçu de « ${branche} » (${fichiers.length} fichiers de contenu)…`);
const r = spawnSync(process.execPath, [path.join(racine, 'node_modules', 'next', 'dist', 'bin', 'next'), 'build'], {
  cwd: racine,
  stdio: 'inherit',
  // Mêmes variables qu'un build Cloudflare Pages de cette branche.
  env: { ...process.env, PORTFOLIO_CONTENT_DIR: path.join(dest, 'content'), CF_PAGES: '1', CF_PAGES_BRANCH: branche, NEXT_TELEMETRY_DISABLED: '1' },
});
if (r.status !== 0) {
  console.error('\n✗ L’aperçu échoue : corrige la fiche indiquée ci-dessus dans /admin, réenregistre, relance.');
  process.exit(r.status ?? 1);
}
console.log(`\n✓ Aperçu prêt dans out/ : npm start pour le voir. (Relance « npm run build » pour revenir au contenu de ce dossier.)`);
