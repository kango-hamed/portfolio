# CLAUDE.md — Portfolio de Hamed Diakité

Portfolio personnel de Hamed Diakité (étudiant en Master 2 Ingénierie Data & Cloud Computing à l'ESATIC, Abidjan),
pour sa recherche de **stage DevOps / cloud**. Site statique Next.js, contenu en fichiers, déployé sur Cloudflare Pages.
Hamed est le seul à modifier le site. Langue de l'interface, du contenu, des commits et des échanges : **français**.

Mise en ligne pas à pas : [`docs/mise-en-ligne.md`](docs/mise-en-ligne.md).
La suite du travail : décisions dans [`docs/feuille-de-route.md`](docs/feuille-de-route.md), plan détaillé (lots, tâches,
critères de fin, actions réservées à Hamed) dans [`docs/plan-implementation.md`](docs/plan-implementation.md). Lis les deux avant de commencer.

## Commandes

```bash
npm install
npm run dev        # http://localhost:3000 — relit le contenu à chaque requête, affiche aussi les éléments masqués
npm run build      # export statique dans out/ ; échoue si une fiche de contenu est invalide
npm start          # sert out/ (npx serve)
npm run check      # tsc --noEmit
npm test           # vitest : contenu, OAuth, correspondance config.yml ↔ schémas, import
npm run verifier-cms               # icônes et filtres de public/admin/config.yml = data/icones.json et profil.json
npm run importer -- owner/repo [--sec]   # import d'un dépôt en brouillon (Node ≥ 22.18 exécute le .mts/.ts directement)
npm run cms [-- --brouillons]      # /admin en local (backend local Decap) ; --brouillons = clone .cms-test/ en mode git
npm run apercu-local -- <branche>  # build « aperçu » d'une branche du clone .cms-test/
npm run serveur-local              # sert out/ + functions/api/ sur :8788 (secrets OAuth de dev dans .dev.vars)
PORTFOLIO_APERCU=1 npm run build   # build « aperçu » : inclut les éléments masqués (visible: false)
```

Toujours lancer `npm test` puis `npm run build` après une modification : le build valide le contenu (zod) et TypeScript.
Vérifier aussi à la main les pages concernées (accueil, une page projet).
Le paquet est en ESM (`"type": "module"`) ; les imports entre fichiers .ts lus par Node (scripts) portent l'extension `.ts`.

## Architecture

- **Next.js 16 (App Router), React 19, TypeScript strict**, `output: 'export'`, `trailingSlash: true`, images non optimisées.
  Aucun serveur, aucune route API Next, aucune base de données. Tout est généré au build.
- `lib/content.ts` — **point d'entrée unique du contenu** : lecture des fichiers, schémas zod, règle visible/aperçu,
  formatage des dates du parcours, chemins des médias, détection du CV. Les pages n'importent jamais un fichier de contenu directement.
- `app/layout.tsx` — nav, pied de page, règle de défilement et HUD (balises vides remplies par `lib/scroll.ts`).
- `app/page.tsx` — accueil (hero, projets + filtres, compétences, parcours groupé par type, en ce moment, contact).
- `app/projets/[slug]/page.tsx` — une page par projet (`generateStaticParams`, `dynamicParams = false`).
- `components/ClientEffects.tsx` — seuls composants client : `ScrollEffects` et `GalleryEffects` (relancés à chaque changement
  de route, avec nettoyage), `Filters`.
- `lib/scroll.ts` — défilement façon getartcraft.com : Lenis, règle graduée fixe à droite (pourcentage en compteur),
  titres de section `[data-hud]` dont les lettres voyagent, croix aux coins des `.frame`, apparition `.rv`. Retourne une fonction de nettoyage.
- `lib/gallery.ts` — galerie de démonstration (vidéo/image, miniatures, flèches clavier, agrandissement).
- `app/globals.css` — tout le style (pas de Tailwind). Variables de couleur en tête.
- `public/admin/` — Decap CMS 3.18 (`editorial_workflow`) ; `config.yml` doit refléter **exactement** les schémas de
  `lib/content.ts` (contrôlé par `tests/cms.test.ts` et `npm run verifier-cms`). Toute modification d'un schéma → config.yml aussi.
- `functions/api/{auth,callback}.ts` + `lib/oauth.ts` — OAuth GitHub pour Decap (Cloudflare Pages Functions).
- `lib/import.ts` + `scripts/importer-depot.mts` + `.github/workflows/importer-depot.yml` — import d'un dépôt en brouillon
  (`cms/projets/<slug>` + PR `decap-cms/draft`), pré-rédaction Groq filtrée par un garde-fou anti-invention.

## Contenu — trois niveaux, tous dans `content/`

| Niveau | Fichier(s) | Format |
|---|---|---|
| Profil (identité, bio, contacts, CV, compétences, « En ce moment », filtres) | `content/profil.json` | JSON, un seul fichier |
| Projets | `content/projets/<slug>.md` | front matter YAML + corps Markdown (description longue) |
| Parcours (formation, expérience, engagement, compétition) | `content/parcours/<slug>.md` | front matter YAML + corps = description |

Règles (implémentées dans `lib/content.ts`, à respecter partout, y compris dans la future config du CMS) :

- **`visible: false`** : l'élément n'apparaît **jamais** en production. Il apparaît avec la pastille « Masqué »
  (`components/Masque.tsx`) en développement et dans les **aperçus** : `APERCU` = `NODE_ENV !== 'production'`
  ou `PORTFOLIO_APERCU=1` ou `CF_PAGES_BRANCH` défini et différent de `main`.
- **Validation à deux niveaux pour les projets** : un projet masqué n'exige que `nom` (brouillon importé incomplet accepté) ;
  un projet visible exige `titre`, `categorie`, `accroche`, `resume`, `points`, `stack`, `fonctionnalites`.
- Projet : `icone` ∈ clés de `data/icones.json` ; `accent` ∈ `bleu | orange` (orange = matériel/IoT/robotique, bleu = logiciel/data) ;
  `filtres` ∈ ids de `content/profil.json > filtres` ; `depot` = `owner/repo` GitHub source (sert à l'import, évite les doublons) ;
  `accroche` : le mot entre `*étoiles*` est mis en bleu.
- **Médias** : `medias[].fichier` relatif à `public/media/<slug>/` ou URL complète. Un média sans `fichier` est ignoré ;
  sans aucun média renseigné, la section Démonstration et la couverture de la carte n'existent pas (page textuelle).
  Couverture = premier média qui fournit une image (image, ou `poster` d'une vidéo).
  Cloudflare Pages limite un fichier à 25 Mo : les vidéos doivent aller sur Cloudflare R2 (URL dans `fichier`).
- Parcours : `debut` = `AAAA` ou `AAAA-MM` ; `fin` = idem, `"en cours"`, ou vide (événement ponctuel) ;
  `projets` = slugs existants de `content/projets` (vérifié au build). Période (« Depuis sept. 2025 ») et tri calculés.
- Une section dont le champ est absent ou vide n'est pas affichée (architecture, défis, suite, points forts, stack…).
- `{projets}` dans `profil.bandeau` est remplacé par le nombre de projets affichés.
- Le CV : `public/cv/Hamed-Diakite-CV.pdf` ; les boutons CV n'apparaissent que si le fichier existe.

## Charte graphique (validée par Hamed — ne pas changer sans lui demander)

- Principal : noir `#0b0b0c` et blanc `#f1f1ef`. Secondaire : bleu `#6f9bff`, orange `#f28c28`. Aucune autre couleur.
- Polices : Archivo (étendu, titres), Inter (texte), Geist Mono (étiquettes) via Google Fonts dans `app/layout.tsx`.
- Style inspiré de getartcraft.com (sombre, colonnes à filets, sections numérotées « 01 / … », règle de défilement)
  et d'un hero Dribbble (nom à gauche, portrait en orbites au centre, fiches flottantes à droite).
- Icônes de projet : tuile noire, tracé dans la couleur d'accent.

## Conventions

- Contenu et interface en français, typographie française (espaces avant `: ; ? !`, guillemets « »).
- Ne jamais inventer de contenu sur Hamed (dates, résultats, chiffres) : ce qui n'est pas connu reste vide ou est demandé.
- Pas de données personnelles sensibles sur le site : pas de téléphone ni d'adresse (ils restent dans le PDF du CV).
- `public/favicon.svg` est le logo de Hamed : ne pas l'écraser.
- Secrets (jetons GitHub, Groq, OAuth) : uniquement en secrets GitHub Actions / variables Cloudflare, jamais dans le dépôt.
- Hamed apprend le DevOps : pour la partie déploiement/infra, expliquer ce qui est fait et pourquoi.

## État

- ✅ Site complet : accueil, 9 projets, pages projet, parcours structuré, CV téléchargeable, effets de défilement.
- ✅ Étape 1 : contenu restructuré en trois niveaux, `visible`, `depot`, validation à deux niveaux.
- ✅ Lots 2A → 5 fusionnés dans `main` (dépôt public `kango-hamed/portfolio`, CI, tests, Cloudflare, `/admin`, OAuth, import),
  plus l'outillage de test local (`npm run cms`, `apercu-local`, `serveur-local`), testé : brouillon → aperçu → publication.
- ⏭️ Mise en ligne par Hamed en suivant `docs/mise-en-ligne.md` (Cloudflare Pages, OAuth App + secrets, secrets d'import),
  puis tests sur PC et téléphone (critères de fin des lots 2C, 3C, 4B dans `docs/plan-implementation.md`).
  Points ⚠️ restant à vérifier : `CF_PAGES_BRANCH` au build, Functions déployées avec sortie `out`, lien d'aperçu dans Decap,
  PR d'import visible dans le flux éditorial. Reports : `docs/a-faire.md`.
