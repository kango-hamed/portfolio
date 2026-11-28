#!/usr/bin/env node
/* Lance /admin en local, sans GitHub ni Cloudflare (backend local de Decap, « local_backend: true » dans config.yml).
 *
 *   npm run cms                 Decap écrit directement dans content/ et public/ de ce dossier (pas de brouillons).
 *                               À utiliser avec « npm run dev » : http://localhost:3000/admin/index.html
 *   npm run cms -- --brouillons Circuit complet avec brouillons, sur un clone de test (.cms-test/, ignoré par git) :
 *                               « Enregistrer » crée une branche cms/<collection>/<slug> dans le clone,
 *                               « Publier » la fusionne dans le main du clone. Ce dossier-ci n'est jamais modifié.
 *                               Aperçu d'un brouillon : npm run apercu-local -- cms/projets/<slug>
 *
 * Le serveur n'écoute que sur cette machine (pas d'authentification : ne pas l'exposer au réseau).
 */
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const racine = path.resolve(import.meta.dirname, '..');
const brouillons = process.argv.includes('--brouillons');
const env = { ...process.env, PORT: process.env.PORT || '8081' };

if (brouillons) {
  const clone = path.join(racine, '.cms-test');
  const git = (...a) => execFileSync('git', a, { cwd: clone, stdio: 'inherit' });
  if (!fs.existsSync(path.join(clone, '.git'))) {
    execFileSync('git', ['clone', '--quiet', '--branch', 'main', racine, clone], { stdio: 'inherit' });
    git('config', 'user.name', 'Test local');
    git('config', 'user.email', 'test@localhost');
    console.log('Clone de test créé : .cms-test/ (copie de main)');
  } else {
    console.log('Clone de test existant : .cms-test/ (supprime le dossier pour repartir de main)');
  }
  Object.assign(env, { MODE: 'git', GIT_REPO_DIRECTORY: clone });
}

console.log(brouillons
  ? 'Mode brouillons : branches cms/… dans .cms-test/'
  : 'Mode direct : les modifications sont écrites dans content/ (vérifie avec git status)');
console.log('Ouvre /admin/index.html sur le serveur du site (npm run dev → http://localhost:3000/admin/index.html), bouton « Se connecter ».');

const p = spawn(process.execPath, [path.join(racine, 'node_modules', 'decap-server', 'dist', 'index.js')], { cwd: racine, env, stdio: 'inherit' });
p.on('exit', (code) => process.exit(code ?? 0));
