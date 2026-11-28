# Feuille de route — système de mise à jour du portfolio

Ce document reprend les décisions prises avec Hamed (27/11/2026) et décrit les étapes restantes.
Chaque étape se termine par une vérification ; ne pas passer à la suivante tant que la précédente ne fonctionne pas.

## Décisions prises

| Sujet | Décision |
|---|---|
| Qui modifie | Hamed seul |
| D'où | PC **et** téléphone → interface web `/admin` |
| Publication | **Brouillon d'abord** : rien ne part en ligne sans aperçu et validation |
| Granularité des brouillons | **Option 1** : un brouillon par élément (projet, fiche de parcours, profil), chacun avec son aperçu |
| Outil d'administration | **Decap CMS** (3.18 au 28/11/2026), `publish_mode: editorial_workflow`, backend GitHub |
| Hébergement | **Cloudflare Pages**, domaine par défaut `*.pages.dev` (domaine personnalisé plus tard) |
| Import d'un dépôt GitHub | **Bouton « Importer ce dépôt »** (workflow GitHub Actions lancé à la main, nom du dépôt en entrée) |
| Pré-rédaction | **Oui** : accroche et points forts proposés par une IA (Groq) à partir du README, à relire dans le brouillon |
| Versions par candidature | Non nécessaire (`visible` suffit) |
| Alternatives écartées | Sveltia CMS (brouillons par branche non confirmés), CMS hébergé, backoffice maison |

## Circuit cible

```
/admin (PC ou téléphone) → « Enregistrer » = branche cms/<collection>/<slug> + pull request (brouillon)
   → Cloudflare Pages construit un APERÇU de la branche (éléments masqués visibles, pastille « Masqué »)
   → Hamed relit, corrige → « Publier » = fusion dans main → production (1–2 min)
```

---

## Étape 2 — Dépôt GitHub + mise en ligne sur Cloudflare Pages

**Objectif** : chaque push sur `main` met le site en ligne ; chaque autre branche reçoit une URL d'aperçu.

1. `git init` dans `D:\work\portfolio`, branche `main`, premier commit. Vérifier `.gitignore`
   (`node_modules/`, `.next/`, `out/`, `next-env.d.ts`, `*.tsbuildinfo`, `.env*`).
   Attention : ne jamais committer de `.env`.
2. Hamed crée le dépôt `kango-hamed/portfolio` sur GitHub (privé ou public, à lui de choisir) ; ajouter le remote, pousser.
3. Vérifier que `.github/workflows/build.yml` (build de contrôle) passe sur GitHub Actions.
4. Hamed crée le projet Cloudflare Pages relié au dépôt (Workers & Pages → Create → Pages → Connect to Git) :
   - Framework preset : None (ou Next.js static export) ; **Build command** `npm run build` ; **Build output** `out` ;
   - Variable d'environnement `NODE_VERSION=22` ; `NEXT_TELEMETRY_DISABLED=1`.
   - Production branch : `main` ; preview deployments : toutes les branches.
5. Vérifications :
   - le site en production n'affiche **aucun** élément `visible: false` ;
   - créer une branche de test avec un projet `visible: false` → l'URL d'aperçu l'affiche avec « Masqué » ;
   - `CF_PAGES_BRANCH` est bien fourni au build (sinon, définir `PORTFOLIO_APERCU=1` dans les variables « Preview » de Pages).
6. Renseigner `SITE_URL` (variable Pages, production) avec l'URL `*.pages.dev` pour les métadonnées.

Points d'attention :
- Les vidéos : `public/media/aeemci-studio/presentation.mp4` (≈ 0,7 Mo) peut rester dans le dépôt. Les suivantes iront sur R2.
- Quota Pages gratuit : 500 builds/mois (chaque brouillon enregistré déclenche un build d'aperçu).

## Étape 3 — `/admin` avec Decap CMS et brouillons

**Objectif** : modifier les trois niveaux depuis un navigateur (PC ou téléphone), avec brouillon + aperçu + publication.

1. `public/admin/index.html` qui charge Decap CMS (version épinglée, ex. `decap-cms@3.18.0`) et
   `public/admin/config.yml`. Comme le site est un export statique, `/admin` est servi tel quel par Pages.
2. Authentification GitHub : Decap a besoin d'un petit serveur OAuth. Le placer dans **Cloudflare Pages Functions**
   du même projet (`functions/api/auth.ts`, `functions/api/callback.ts`, modèle : dépôts « decap-proxy » /
   « netlify-cms-cloudflare-pages »), ou un Worker séparé. Créer une OAuth App GitHub (callback = `https://<site>.pages.dev/api/callback`),
   secrets `GITHUB_CLIENT_ID` / `GITHUB_CLIENT_SECRET` dans les variables Pages.
   À vérifier : que le dossier `functions/` est bien déployé avec un projet en sortie `out` (sinon Worker séparé).
3. `config.yml` — correspondre **exactement** aux schémas de `lib/content.ts` :
   - `backend: { name: github, repo: kango-hamed/portfolio, branch: main, base_url: <site>, auth_endpoint: api/auth }`
   - `publish_mode: editorial_workflow`
   - `media_folder: public/media`, `public_folder: /media` (et `media_folder` par collection pour `public/media/<slug>/`)
   - collection **projets** (`folder: content/projets`, `extension: md`, `format: frontmatter`, `slug: '{{slug}}'`) :
     tous les champs du schéma (listes d'objets pour `fonctionnalites`, `architecture[].etapes`, `defis`, `medias`…),
     `visible` (boolean, défaut false pour un nouveau projet), `accent` (select bleu/orange), `icone` (select des clés de `data/icones.json`),
     `filtres` (select multiple des ids de `content/profil.json`), `body` (markdown, description longue).
   - collection **parcours** (`folder: content/parcours`) : `titre`, `type` (select), `structure`, `lieu`,
     `debut`/`fin` (string avec motif `^\d{4}(-\d{2})?$`, `fin` accepte aussi `en cours`), `projets` (relation vers projets, multiple),
     `visible`, `body`.
   - collection de type **files** pour `content/profil.json` (un fichier, format json) avec `cv.fichier` en champ `file`.
   - `preview_path` pour ouvrir l'aperçu Pages du brouillon (Decap lit les statuts de commit GitHub publiés par Pages).
4. Protéger `main` (règle de branche) si besoin, pour que seule la fusion depuis Decap/PR publie.
5. Vérifications : créer un projet depuis `/admin` sur téléphone → PR créée → aperçu OK → « Publier » → en ligne ;
   masquer un projet ; ajouter une fiche de parcours ; remplacer le CV ; une fiche invalide fait échouer l'aperçu.
6. Documenter dans le README la marche à suivre côté Hamed (connexion, brouillon, publication).

## Étape 4 — Bouton « Importer ce dépôt » (+ pré-rédaction IA)

**Objectif** : à partir d'un nom de dépôt, créer un brouillon de projet pré-rempli qui apparaît dans `/admin`.

1. Workflow `.github/workflows/importer-depot.yml`, déclenché par `workflow_dispatch` avec l'entrée `depot`
   (ex. `kango-hamed/aeemci-studio`). Lançable depuis GitHub (web ou app mobile → Actions → Run workflow).
   Ajouter dans `/admin` un lien vers cette page Actions.
2. Le job (script Node dans `scripts/importer-depot.mjs`, testable en local) :
   - refuse si un projet a déjà `depot: <owner/repo>`, ou si une PR fermée existe pour la branche `cms/projets/<slug>` (brouillon refusé) ;
   - lit via l'API GitHub : nom, description, homepage, topics, langages, visibilité, README ;
   - appelle Groq (secret `GROQ_API_KEY`) avec le README pour proposer `accroche` (avec un mot entre `*étoiles*`),
     3 `points`, `categorie`, `stack` ; consigne : ne rien inventer qui ne soit pas dans le README ; sortie JSON validée ;
   - écrit `content/projets/<slug>.md` : `visible: false`, `depot`, `nom`, `titre`, `resume` (description ou 1er paragraphe du README),
     `lien` (homepage), `code` (URL du dépôt **seulement s'il est public**), `stack`, `filtres` déduits des topics, propositions de l'IA,
     corps = extrait du README ;
   - crée la branche `cms/projets/<slug>`, commit, ouvre la PR avec l'étiquette Decap de brouillon (préfixe `decap-cms/`).
3. Secrets : `PORTFOLIO_IMPORT_TOKEN` = jeton GitHub à grain fin, **lecture seule** sur les dépôts de Hamed (pour les privés),
   + le `GITHUB_TOKEN` du workflow pour la branche/PR du portfolio (permissions `contents: write`, `pull-requests: write`).
4. **À vérifier en premier** : que Decap affiche bien dans « Brouillons » une PR créée hors de Decap
   (nom de branche + étiquette + éventuelles métadonnées). Si ce n'est pas le cas, la PR reste utilisable depuis GitHub
   (fusionner = publier, fermer = refuser) ; documenter ce repli.
5. Vérifications : importer `kango-hamed/aeemci-plateform` (déjà présent → refus attendu), puis un dépôt absent →
   brouillon visible dans `/admin`, aperçu avec « Masqué », compléter, passer `visible: true`, publier.

---

## À compléter par Hamed (contenu)

- Dates exactes (mois) : hackathon STIC'26, APEX, pitchs PNE et MASS (`content/parcours/*.md`, actuellement `2026`).
- URL LinkedIn (`content/profil.json > contact`).
- Dépôts publics ? → remplir `code:` dans les fiches projets concernées.
- Capture `public/media/aeemci-studio/ecran-gabarits.jpg` : elle montre un nom complet sur une affiche d'exemple ;
  confirmer qu'il peut être publié ou la remplacer.
- Photo détourée pour le hero (`app/page.tsx`, bloc `portrait`, commentaire en place).
- Médias des autres projets (listes de légendes déjà prêtes dans chaque fiche).
- Le schéma d'architecture de `D:\work\design-tools/docs/diagrammes` (FastAPI/aiogram) ne correspond plus au README (Express/grammY).
