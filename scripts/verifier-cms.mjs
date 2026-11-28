#!/usr/bin/env node
// Vérifie que les listes de choix figées dans public/admin/config.yml (Decap ne sait pas les lire ailleurs)
// correspondent aux sources de vérité : data/icones.json et content/profil.json > filtres.
// Usage : npm run verifier-cms   (échoue avec un code 1 et la liste des écarts)
import fs from 'node:fs';
import path from 'node:path';
import { parse } from 'yaml';

const racine = path.resolve(import.meta.dirname, '..');
const lire = (f) => fs.readFileSync(path.join(racine, f), 'utf8');

const config = parse(lire('public/admin/config.yml'));
const icones = Object.keys(JSON.parse(lire('data/icones.json')));
const filtres = JSON.parse(lire('content/profil.json')).filtres.map((f) => f.id).filter((id) => id !== 'all');

const champ = (collection, nom) => {
  const c = config.collections.find((x) => x.name === collection);
  const f = c?.fields?.find((x) => x.name === nom);
  if (!f) throw new Error(`config.yml : champ ${collection}.${nom} introuvable`);
  return (f.options ?? []).map((o) => (typeof o === 'object' ? o.value : o));
};

const ecarts = [];
function comparer(libelle, cms, source, fichierSource) {
  const manquants = source.filter((x) => !cms.includes(x));
  const enTrop = cms.filter((x) => !source.includes(x));
  if (manquants.length) ecarts.push(`${libelle} : absents de config.yml mais présents dans ${fichierSource} → ${manquants.join(', ')}`);
  if (enTrop.length) ecarts.push(`${libelle} : présents dans config.yml mais absents de ${fichierSource} → ${enTrop.join(', ')}`);
}

comparer('Icônes (projets.icone)', champ('projets', 'icone'), icones, 'data/icones.json');
comparer('Filtres (projets.filtres)', champ('projets', 'filtres'), filtres, 'content/profil.json > filtres');

if (ecarts.length) {
  console.error('✗ public/admin/config.yml n’est plus à jour :\n  - ' + ecarts.join('\n  - '));
  process.exit(1);
}
console.log(`✓ config.yml à jour (${icones.length} icônes, ${filtres.length} filtres)`);
