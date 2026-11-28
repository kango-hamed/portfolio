#!/usr/bin/env node
/* Importe un dépôt GitHub en brouillon de projet (content/projets/<slug>.md, visible: false).
 *
 * (Node ≥ 22.18 exécute directement ce fichier TypeScript, sans compilation.)
 *
 *   npm run importer -- kango-hamed/mon-depot          avec pré-rédaction IA (Groq)
 *   npm run importer -- kango-hamed/mon-depot --sec    sans IA
 *
 * Variables d'environnement :
 *   IMPORT_GITHUB_TOKEN  jeton GitHub à grain fin, lecture seule (Contents + Metadata) ; requis pour un dépôt privé
 *   GROQ_API_KEY         clé Groq (sinon la fiche est créée sans pré-rédaction)
 *   GROQ_MODEL           modèle Groq (défaut : openai/gpt-oss-120b)
 *   GITHUB_OUTPUT        (GitHub Actions) reçoit slug=… et nom=… pour la suite du workflow
 *
 * Codes de sortie : 0 = fiche créée, 2 = dépôt déjà importé, 1 = autre erreur.
 */
import fs from 'node:fs';
import { ErreurImport, importer } from '../lib/import.ts';
import { schemas } from '../lib/content.ts';

const args = process.argv.slice(2);
const repo = args.find((a) => !a.startsWith('--'));
if (!repo) {
  console.error('Usage : npm run importer -- <owner/repo> [--sec]');
  process.exit(1);
}

importer({
  repo,
  sec: args.includes('--sec'),
  token: process.env.IMPORT_GITHUB_TOKEN || undefined,
  groqKey: process.env.GROQ_API_KEY || undefined,
  groqModel: process.env.GROQ_MODEL || undefined,
  // Même validation qu'au build (schéma souple, la fiche est masquée) : une fiche importée ne peut pas casser l'aperçu.
  valider: (data, fichier) => {
    const r = schemas.projet.safeParse(data);
    if (!r.success) throw new ErreurImport(`${fichier} serait invalide : ${r.error.message}`);
  },
})
  .then((r) => {
    console.log(`✓ Brouillon créé : content/projets/${r.slug}.md (masqué)`);
    for (const l of r.resume) console.log(`  - ${l}`);
    console.log(`  ${r.note.replace(/^# /, '')}`);
    if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `slug=${r.slug}\nnom=${r.nom}\n`);
  })
  .catch((e) => {
    console.error(`✗ ${e instanceof Error ? e.message : e}`);
    process.exit(e instanceof ErreurImport ? e.code : 1);
  });
