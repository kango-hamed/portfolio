# Plan d'implémentation — mise en ligne, `/admin` et import de dépôts

Destinataire : Claude Code. À lire après `CLAUDE.md` (contexte, règles, charte) et `docs/feuille-de-route.md` (décisions).
Ce plan découpe le travail restant en lots livrables, chacun avec ses tâches, ses fichiers, ses critères de fin et ses risques.

## Règles de conduite

- **Un lot à la fois**, dans l'ordre. Un lot est terminé quand tous ses critères de fin sont vérifiés (pas seulement codés).
- Branche par lot (`lot-2a-…`), commits en français, PR vers `main`. Ne jamais pousser directement sur `main` après le lot 2A.
- Après chaque modification : `npm run build` (valide contenu + TypeScript). Lancer les tests quand ils existent (lot 2B).
- **Actions réservées à Hamed** (marquées 👤) : création de comptes, d'applications OAuth, de jetons et de secrets, connexion
  Cloudflare ↔ GitHub. Préparer les valeurs exactes à saisir, lui dire où cliquer, puis attendre sa confirmation.
- Aucun secret dans le dépôt. Les secrets vivent dans GitHub (Settings → Secrets and variables → Actions)
  ou dans Cloudflare Pages (Settings → Variables and Secrets).
- Hamed est sous **Windows** : scripts npm et outils multiplateformes (Node), pas de bash dans `package.json`.
- Hamed apprend le DevOps : expliquer brièvement chaque choix d'infrastructure (quoi, pourquoi, comment vérifier).
- Les points marqués **⚠️ À vérifier** reposent sur une documentation incomplète : les tester en premier dans leur lot,
  et appliquer le repli décrit si le comportement attendu n'est pas confirmé.

## Vue d'ensemble

| Lot | Contenu | Dépend de | Actions 👤 |
|---|---|---|---|
| 2A | Dépôt GitHub + CI | — | Créer le dépôt |
| 2B | Tests unitaires du contenu | 2A | — |
| 2C | Cloudflare Pages (production + aperçus) | 2A | Connecter Cloudflare à GitHub |
| 3A | Adapter le contenu au CMS | 2C | — |
| 3B | Authentification GitHub pour Decap | 2C | Créer l'OAuth App, saisir les secrets |
| 3C | `/admin` : Decap CMS + brouillons | 3A, 3B | Tester sur PC et téléphone |
| 4A | Script d'import (local) | 3C | Jeton de lecture + clé Groq en local |
| 4B | Workflow « Importer ce dépôt » | 4A | Saisir les secrets GitHub |
| 5 | Finitions et documentation | 4B | — |

---

## Lot 2A — Dépôt GitHub et intégration continue

**État de départ** : `git init` fait, branche `main`, 1 commit (`426c581`), pas de remote.

Tâches
1. 👤 Hamed crée `kango-hamed/portfolio` sur GitHub (vide, sans README ; privé ou public à son choix).
2. `git remote add origin https://github.com/kango-hamed/portfolio.git` puis `git push -u origin main`.
3. Vérifier que `.github/workflows/build.yml` passe (onglet Actions).
4. Ajouter un `.nvmrc` (`22`) et `"engines": { "node": ">=22" }` dans `package.json`.
5. 👤 (recommandé) Protection de `main` : PR obligatoire, statut `build` requis.

Critères de fin
- Le workflow `build` est vert sur `main`.
- `git status` propre ; `node_modules/`, `.next/`, `out/`, `.env*` absents du dépôt.

## Lot 2B — Tests unitaires du contenu

Objectif : protéger les règles de `lib/content.ts`, qui deviennent critiques quand le CMS et l'import écriront des fichiers.

Tâches
1. Ajouter `vitest` (devDependency) et le script `"test": "vitest run"`.
2. Refactor minimal : permettre de pointer `lib/content.ts` vers un autre dossier (variable `PORTFOLIO_CONTENT_DIR`, défaut `content/`)
   pour tester avec des fixtures, sans toucher au comportement actuel.
3. `tests/content.test.ts` :
   - `periode()` : `2025-09`/`en cours` → « Depuis sept. 2025 » ; `2025-03`/`2025-09` → « Mars – sept. 2025 » ;
     `2022`/`2025` → « 2022 – 2025 » ; `2026-12`/`""` → « Déc. 2026 ».
   - Tri du parcours : en cours d'abord, puis fin la plus récente.
   - Projet masqué avec seulement `nom` → accepté ; projet visible sans `accroche` → erreur qui cite le fichier et le champ.
   - Icône inconnue, date `mars 2025`, fin < début, projet lié inexistant → erreurs explicites.
   - `APERCU` : faux en production sans variable, vrai avec `CF_PAGES_BRANCH=feature-x`, faux avec `CF_PAGES_BRANCH=main`.
   - Le contenu réel de `content/` est valide (test de non-régression).
4. Ajouter `npm test` au workflow `build.yml`, avant `npm run build`.

Critères de fin : `npm test` vert en local et en CI ; un test cassé fait échouer la CI.

## Lot 2C — Cloudflare Pages

Tâches
1. 👤 Hamed : Cloudflare → Workers & Pages → Create → Pages → Connect to Git → `kango-hamed/portfolio`.
   Réglages à lui donner :
   - Production branch : `main`
   - Build command : `npm run build`
   - Build output directory : `out`
   - Variables (Production **et** Preview) : `NODE_VERSION=22`, `NEXT_TELEMETRY_DISABLED=1`
   - Preview deployments : toutes les branches
2. Après le premier déploiement : variable `SITE_URL=https://<projet>.pages.dev` (Production) pour `metadataBase`.
3. **⚠️ À vérifier** : `CF_PAGES_BRANCH` est bien présent au build (l'afficher une fois dans les logs). Sinon, définir
   `PORTFOLIO_APERCU=1` dans les variables **Preview** uniquement.
4. Ajouter `public/_headers` : cache long pour `/_next/static/*` et `/media/*`, `X-Content-Type-Options: nosniff`,
   `Referrer-Policy: strict-origin-when-cross-origin`. Ajouter `public/_redirects` seulement si nécessaire.
5. Mettre l'URL du site dans le README et proposer à Hamed de l'ajouter à son CV et à son profil GitHub.

Critères de fin
- `https://<projet>.pages.dev` sert le site ; les 9 projets et le CV fonctionnent ; la page 404 est la nôtre.
- Branche de test avec un projet `visible: false` → l'aperçu l'affiche avec « Masqué », la production non.
- Un push sur `main` met la production à jour sans intervention.

---

## Lot 3A — Adapter le contenu au CMS

Decap écrit des listes d'objets, pas des tableaux de paires, et ses listes de choix sont statiques. Adapter avant d'écrire la config.

Tâches
1. `content/profil.json > bandeau` : passer de `[["Basé à","Abidjan"], …]` à `[{ "avant": "Basé à", "valeur": "Abidjan" }, …]`.
   Mettre à jour le schéma zod, `app/page.tsx` et les tests.
2. Vérifier que chaque champ optionnel du schéma accepte `null` **et** l'absence (Decap peut écrire des clés vides) ; le schéma
   souple le fait déjà, contrôler le strict et le parcours.
3. Médias : Decap enregistrera des chemins absolus `/media/<slug>/fichier.jpg`. `mediaUrl()` les accepte déjà ;
   ajouter un test.
4. Script `npm run verifier-cms` (Node) qui compare les listes statiques de `public/admin/config.yml`
   (icônes, filtres) avec `data/icones.json` et `content/profil.json`, et échoue en cas d'écart. L'ajouter à la CI au lot 3C.

Critères de fin : build et tests verts, rendu identique (bandeau inchangé à l'écran).

## Lot 3B — Authentification GitHub pour Decap

Decap a besoin d'un petit serveur OAuth. Le placer dans les **Pages Functions** du même projet.

Tâches
1. 👤 Hamed crée une OAuth App GitHub (Settings → Developer settings → OAuth Apps) :
   - Homepage URL : `https://<projet>.pages.dev`
   - Authorization callback URL : `https://<projet>.pages.dev/api/callback`
2. 👤 Secrets Cloudflare Pages (Production) : `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`.
3. `functions/api/auth.ts` : redirige vers `https://github.com/login/oauth/authorize` avec `client_id`, `scope=repo`
   (dépôt privé ; `public_repo` si public), `state` aléatoire stocké en cookie `HttpOnly; Secure; SameSite=Lax`.
4. `functions/api/callback.ts` : vérifie `state`, échange `code` contre un jeton (`POST https://github.com/login/oauth/access_token`),
   renvoie la page HTML attendue par Decap, qui fait un `postMessage` vers la fenêtre parente au format
   `authorization:github:success:{"token":"…","provider":"github"}` (et `…:error:…` en cas d'échec).
   S'inspirer des implémentations connues pour Cloudflare (« decap-proxy », « netlify-cms-cloudflare-pages », « sveltia-cms-auth »).
5. Exclure `functions/` du `tsconfig.json` de Next, ou ajouter `@cloudflare/workers-types` et un `tsconfig` dédié dans `functions/`.
6. **⚠️ À vérifier** : les Functions sont bien déployées alors que la sortie de build est `out`. Repli : un Worker séparé
   (`decap-oauth.<compte>.workers.dev`) et `base_url` pointé dessus.

Critères de fin : `GET /api/auth` redirige vers GitHub ; après autorisation, la fenêtre se ferme et Decap est connecté (lot 3C).

## Lot 3C — `/admin` : Decap CMS avec brouillons

Tâches
1. `public/admin/index.html` : page minimale qui charge Decap CMS **version épinglée** (`decap-cms@3.18.0`, la plus récente
   au 28/11/2026 ; vérifier) depuis un CDN, `<meta name="robots" content="noindex">`.
2. `public/admin/config.yml` (squelette ci-dessous, à compléter champ par champ d'après `lib/content.ts`).
3. Libellés et aides de champs en français, reprenant les règles de `CLAUDE.md` (ex. « Le mot entre *étoiles* est mis en bleu »).
4. `npm run verifier-cms` ajouté à la CI.
5. Lien depuis `/admin` vers la page GitHub Actions « Importer ce dépôt » (lot 4B), via `site_url`/`logo` ou une note dans la collection.
6. **⚠️ À vérifier** : le lien d'aperçu. Cloudflare publie un statut sur chaque commit de branche ; Decap peut l'afficher
   comme « Voir l'aperçu ». Si ce n'est pas le cas, documenter le repli : l'URL d'aperçu est
   `https://<branche-normalisée>.<projet>.pages.dev`, visible aussi dans la PR GitHub.

Squelette de configuration (à valider contre la documentation Decap 3.x) :

```yaml
backend:
  name: github
  repo: kango-hamed/portfolio
  branch: main
  base_url: https://<projet>.pages.dev
  auth_endpoint: api/auth
publish_mode: editorial_workflow
locale: fr
site_url: https://<projet>.pages.dev
media_folder: public/media
public_folder: /media

collections:
  - name: projets
    label: Projets
    label_singular: Projet
    folder: content/projets
    create: true
    extension: md
    format: frontmatter
    slug: "{{slug}}"
    identifier_field: nom
    summary: "{{nom}} — {{statut}}"
    sortable_fields: [ordre, nom]
    media_folder: /public/media/{{slug}}
    public_folder: /media/{{slug}}
    fields:
      - { name: nom, label: Nom court, widget: string }
      - { name: visible, label: Visible en ligne, widget: boolean, default: false }
      - { name: titre, label: Titre, widget: string, required: false }
      - { name: ordre, label: Ordre, widget: number, value_type: int, default: 99, required: false }
      - { name: depot, label: Dépôt GitHub (owner/repo), widget: string, required: false }
      - { name: icone, label: Icône, widget: select, options: [robot, leaf, print, chat, card, nodes, cube, lambda, talk, calc, rfid, docs, palette, affiche] }
      - { name: accent, label: Couleur, widget: select, options: [bleu, orange], default: bleu }
      - { name: categorie, label: Catégorie, widget: string, required: false }
      - { name: statut, label: Statut, widget: string, required: false }
      - { name: filtres, label: Filtres, widget: select, multiple: true, options: [devops, backend, web, mobile, iot, robot, data, ia], required: false }
      - { name: accroche, label: Accroche, hint: "Le mot entre *étoiles* est mis en bleu", widget: string, required: false }
      - { name: resume, label: Résumé, widget: text, required: false }
      - { name: lien, label: Démo en ligne, widget: string, required: false }
      - { name: code, label: Code source (dépôt public), widget: string, required: false }
      - { name: points, label: Points de la carte, widget: list, field: { name: point, label: Point, widget: string }, required: false }
      - { name: stack, label: Stack (carte), widget: list, required: false }
      - name: stackDetail
        label: Stack détaillée
        widget: list
        required: false
        fields:
          - { name: groupe, label: Groupe, widget: string }
          - { name: techs, label: Technologies, widget: list }
      - name: fonctionnalites
        label: Points forts
        widget: list
        required: false
        fields: [{ name: titre, label: Titre, widget: string }, { name: texte, label: Texte, widget: text }]
      - name: architecture
        label: Architecture
        widget: list
        required: false
        fields:
          - { name: ligne, label: Ligne, widget: string }
          - name: etapes
            label: Étapes
            widget: list
            fields: [{ name: nom, label: Nom, widget: string }, { name: role, label: Rôle, widget: string }]
      - name: defis
        label: Défis
        widget: list
        required: false
        fields: [{ name: titre, label: Titre, widget: string }, { name: texte, label: Texte, widget: text }]
      - { name: suite, label: La suite, widget: list, required: false }
      - name: medias
        label: Médias
        widget: list
        required: false
        fields:
          - { name: type, label: Type, widget: select, options: [image, video] }
          - { name: legende, label: Légende, widget: string }
          - { name: fichier, label: Fichier ou URL (vidéos → R2), widget: file, required: false }
          - { name: poster, label: Image d'aperçu (vidéo), widget: image, required: false }
      - { name: body, label: Description longue, widget: markdown, required: false }

  - name: parcours
    label: Parcours
    label_singular: Élément de parcours
    folder: content/parcours
    create: true
    extension: md
    format: frontmatter
    slug: "{{slug}}"
    identifier_field: titre
    summary: "{{titre}} ({{type}}, {{debut}})"
    fields:
      - { name: titre, label: Titre, widget: string }
      - { name: type, label: Type, widget: select, options: [formation, experience, engagement, competition] }
      - { name: structure, label: Structure, widget: string, required: false }
      - { name: lieu, label: Lieu, widget: string, required: false }
      - { name: debut, label: Début, hint: "AAAA ou AAAA-MM", widget: string, pattern: ['^\d{4}(-(0[1-9]|1[0-2]))?$', "AAAA ou AAAA-MM"] }
      - { name: fin, label: Fin, hint: "AAAA, AAAA-MM, « en cours » ou vide", widget: string, required: false,
          pattern: ['^(\d{4}(-(0[1-9]|1[0-2]))?|en cours)?$', "AAAA, AAAA-MM ou en cours"] }
      - { name: projets, label: Projets liés, widget: relation, collection: projets, value_field: "{{slug}}",
          search_fields: [nom], display_fields: [nom], multiple: true, required: false }
      - { name: visible, label: Visible en ligne, widget: boolean, default: true }
      - { name: body, label: Description, widget: markdown, required: false }

  - name: profil
    label: Profil
    files:
      - name: profil
        label: Infos personnelles
        file: content/profil.json
        fields:
          # nom, prenom, nomFamille, role, bio, recherche, bandeau (avant/valeur), contact (object),
          # cv (object : fichier = widget file vers public/cv, majLe), filtres (list id/label),
          # competences (list groupe/techs/apprentissage), maintenant (list titre/texte)
```

Points d'attention
- Les champs `required: false` sont volontaires : un brouillon masqué peut être incomplet. La rigueur vient du build
  (validation stricte quand `visible: true`), qui fera échouer l'aperçu avec le champ manquant.
- Vérifier que Decap n'écrit pas de clés inattendues (ex. `title`) ; sinon les ignorer dans le schéma ou les configurer.
- Le CV : le champ `cv.fichier` doit enregistrer exactement `/cv/Hamed-Diakite-CV.pdf` (même nom, remplacé).

Critères de fin (à faire avec Hamed, sur PC **et** téléphone)
- Connexion à `/admin` ; modifier l'accroche d'un projet → « Enregistrer » crée une PR `cms/projets/<slug>` → aperçu correct →
  « Publier » → production à jour.
- Créer une fiche de parcours ; masquer un projet ; remplacer le CV ; ajouter une image à un projet.
- Une fiche visible incomplète fait échouer l'aperçu avec un message clair.

---

## Lot 4A — Script d'import (exécutable en local)

`scripts/importer-depot.mjs <owner/repo> [--sec]` (`--sec` = sans IA, pour tester).

Entrées (variables d'environnement) : `IMPORT_GITHUB_TOKEN` (jeton à grain fin, **lecture seule** : Contents + Metadata sur les
dépôts de Hamed), `GROQ_API_KEY`, `GROQ_MODEL` (défaut : un modèle Groq capable de sortie JSON, ex. `openai/gpt-oss-120b`).

Étapes
1. Refuser si un fichier de `content/projets/` a déjà `depot: <owner/repo>` (message clair, code de sortie 2).
2. Lire via l'API REST GitHub : `GET /repos/{r}` (nom, description, homepage, topics, private, html_url),
   `GET /repos/{r}/languages`, `GET /repos/{r}/readme` (base64 → texte, tronqué à ~30 000 caractères).
3. Slug = nom du dépôt en minuscules, accents retirés, `[^a-z0-9-]` → `-`. Si le fichier existe déjà : suffixe `-2`.
4. Pré-remplissage sans IA :
   - `nom` (nom lisible), `titre` = `nom`, `visible: false`, `depot`, `ordre: 99`, `statut: "Brouillon importé"`,
   - `resume` = description du dépôt, sinon premier paragraphe du README,
   - `lien` = homepage, `code` = `html_url` **seulement si le dépôt est public**,
   - `stack` = langages (par taille) + topics reconnus (table de correspondance topic → libellé : `docker` → « Docker », `nextjs` → « Next.js »…),
   - `filtres` déduits des topics (table : `devops|docker|ci|aws|cloud` → `devops`, `iot|arduino|esp32` → `iot`, etc.),
   - `icone: docs`, `accent: bleu`, corps = début du README (sans badges ni images).
5. IA (Groq, endpoint compatible OpenAI `https://api.groq.com/openai/v1/chat/completions`, `response_format: json_object`) :
   - Demande en français : `accroche` (≤ 70 caractères, un mot entre `*étoiles*`), `points` (3 × ≤ 70 caractères),
     `fonctionnalites` (2–4 × titre + texte), `categorie`, `stack` complémentaire.
   - Consigne stricte : **n'utiliser que des informations présentes dans le README** ; ne pas inventer de chiffres ni d'outils.
   - Valider la réponse avec zod ; **garde-fou anti-invention** : retirer de `stack` tout terme absent (insensible à la casse)
     du README, des langages et des topics ; retirer tout point contenant un nombre absent du README.
   - En cas d'échec IA : continuer sans, et noter `# Pré-rédaction IA indisponible` en commentaire dans la fiche.
6. Écrire `content/projets/<slug>.md` avec gray-matter (`matter.stringify`), puis valider avec le schéma de `lib/content.ts`
   (le projet est masqué : schéma souple).
7. Sortie : chemin du fichier + résumé de ce qui a été pré-rempli.

Tests : fixtures de réponses GitHub/Groq (pas d'appel réseau en test) ; dépôt déjà importé ; dépôt privé (`code` vide) ;
réponse IA invalide ; terme inventé retiré.

Critères de fin : en local, `node scripts/importer-depot.mjs kango-hamed/aeemci-plateform` refuse (déjà présent) ;
un dépôt absent produit une fiche masquée valide, et `npm run build` passe.

## Lot 4B — Workflow « Importer ce dépôt »

`.github/workflows/importer-depot.yml`

```yaml
on:
  workflow_dispatch:
    inputs:
      depot: { description: "Dépôt à importer (owner/repo)", required: true }
      ia: { description: "Pré-rédaction par IA", type: boolean, default: true }
permissions: { contents: write, pull-requests: write }
```

Job : checkout → Node 22 → `npm ci` → script (secrets `IMPORT_GITHUB_TOKEN`, `GROQ_API_KEY`) →
si une PR **fermée** existe déjà pour `cms/projets/<slug>` : arrêter (brouillon déjà refusé) →
`git switch -c cms/projets/<slug>` → commit « Import du dépôt <owner/repo> » → push →
`gh label create decap-cms/draft --force` → `gh pr create --label decap-cms/draft --title "Importer <nom>" --body …`.

👤 Secrets à saisir par Hamed : `IMPORT_GITHUB_TOKEN`, `GROQ_API_KEY`.

**⚠️ À vérifier en premier** : Decap affiche-t-il dans « Brouillons » une PR créée hors de Decap ?
Faire le test à la main avant d'écrire le workflow : créer la branche `cms/projets/test-import` + PR avec l'étiquette
`decap-cms/draft`, et regarder `/admin`. Si Decap exige d'autres métadonnées, les reproduire ; sinon, repli documenté :
la PR GitHub sert de brouillon (aperçu Cloudflare dessus, fusion = publier, fermeture = refuser).

Notes
- Une PR créée avec `GITHUB_TOKEN` ne déclenche pas les autres workflows Actions : le build de contrôle ne tournera pas dessus,
  mais l'aperçu Cloudflare (application GitHub de Cloudflare) se déclenche bien. Si le contrôle est voulu, utiliser
  `workflow_run` ou lancer `npm test && npm run build` dans le workflow d'import lui-même avant le push.
- Lancement depuis le téléphone : app GitHub → dépôt → Actions → « Importer ce dépôt » → Run workflow.

Critères de fin : depuis l'app GitHub mobile, importer un dépôt → brouillon dans `/admin` (ou PR, selon le repli) →
aperçu avec « Masqué » → compléter → `visible: true` → publier → en ligne.

---

## Lot 5 — Finitions

1. README : section « Mettre à jour le site » côté Hamed (connexion `/admin`, brouillon, aperçu, publier, importer un dépôt,
   où sont les secrets, que faire si un aperçu échoue).
2. `CLAUDE.md` : mettre à jour la section État et les règles (CMS, import).
3. Vérifier les performances (Lighthouse sur la page d'accueil et une page projet) et l'accessibilité de base
   (contrastes, focus visibles, `prefers-reduced-motion`).
4. Reporter dans un ticket ou une note : domaine personnalisé, vidéos sur R2 (bucket + domaine public + envoi depuis le téléphone).

## Hors périmètre

Domaine personnalisé, stockage R2 des vidéos, tests de bout en bout, versions du portfolio par candidature,
refonte graphique. Ne pas les commencer sans demande explicite de Hamed.
