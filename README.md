# Portfolio — Hamed Diakité

Site statique construit avec [Next.js](https://nextjs.org) (App Router, export statique). Le **contenu est séparé du code** : pour mettre le site à jour, tu modifies des fichiers texte, pas les composants.

```bash
npm install        # une seule fois
npm run dev        # aperçu local sur http://localhost:3000 (rechargement automatique)
npm run build      # génère le site final, 100 % statique, dans out/
npm start          # sert out/ pour vérifier avant de déployer
```

## Où modifier quoi

Tout le contenu est dans `content/`, en trois niveaux :

| Niveau | Fichier(s) | Ajouter | Retirer |
|---|---|---|---|
| **Profil** (bio, contacts, CV, compétences, « En ce moment ») | `content/profil.json` | — | — |
| **Projets** | `content/projets/<projet>.md` | Créer un fichier (le nom devient l'adresse `/projets/<projet>/`) | `visible: false` (ou supprimer le fichier) |
| **Parcours** (formations, expériences, engagements, compétitions) | `content/parcours/<élément>.md` | Créer un fichier | `visible: false` (ou supprimer le fichier) |

Autres fichiers : médias dans `public/media/<projet>/`, CV dans `public/cv/Hamed-Diakite-CV.pdf`, couleurs dans `app/globals.css`.

### Visible, masqué et aperçus

- `visible: false` : l'élément **n'apparaît jamais sur le site en ligne**.
- Il apparaît en revanche, avec une pastille « Masqué », en développement (`npm run dev`) et dans les **aperçus** :
  un déploiement Cloudflare Pages d'une autre branche que `main`, ou un build lancé avec `PORTFOLIO_APERCU=1`.
- Un projet masqué peut être **incomplet** (seul `nom` est obligatoire) : c'est un brouillon.
  Dès qu'il passe en `visible: true`, la validation devient stricte : titre, catégorie, accroche, résumé,
  points, stack et fonctionnalités deviennent obligatoires, sinon le build échoue avec le champ manquant.

### Fiche parcours

```yaml
titre: "Développeur Power Apps junior"
type: experience        # formation | experience | engagement | competition
structure: "Kyria Consultancy Services"
lieu: ""
debut: "2025-03"        # AAAA ou AAAA-MM
fin: "2025-09"          # AAAA, AAAA-MM, "en cours", ou vide pour un événement ponctuel
projets: []             # projets liés (noms de fichiers de content/projets, sans .md)
visible: true
```

Le texte sous l'en-tête est la description. L'affichage de la période (« Depuis sept. 2025 »,
« Mars – sept. 2025 », « 2022 – 2025 ») et le tri (en cours d'abord, puis du plus récent au plus ancien)
sont automatiques ; les éléments sont regroupés par type sur la page. Le build refuse une date mal écrite,
une fin antérieure au début ou un projet lié qui n'existe pas.

## Charte graphique

- **Principal :** noir `#0b0b0c` et blanc `#f1f1ef`.
- **Secondaire :** bleu `#6f9bff` et orange `#f28c28`.
- Chaque projet a `accent: bleu` ou `accent: orange`. Convention : **orange = matériel, IoT, robotique** ; **bleu = logiciel, web, data**.

## Fiche projet (front matter)

Les champs sont vérifiés au build par `lib/content.ts` (zod) : une faute de frappe dans un champ fait échouer `npm run build` avec un message clair, au lieu de casser la page en silence.

Projet visible — obligatoires : `nom`, `titre`, `categorie`, `accroche`, `resume`, `points`, `stack`, `fonctionnalites`. Brouillon masqué : seul `nom` l'est.
Autres champs utiles : `ordre`, `visible`, `depot` (dépôt GitHub source, ex. `kango-hamed/aeemci-studio`, utilisé par l'import), `icone`, `accent`, `statut`, `filtres`, `stackDetail`.
Facultatifs : `lien` (démo en ligne), `code` (GitHub), `architecture`, `defis`, `suite`, `medias`. Une section dont le champ est absent ou vide n'est pas affichée.

- `accroche` : le mot entre `*étoiles*` s'affiche en bleu.
- `icone` : une des clés de `data/icones.json` (robot, leaf, print, chat, card, nodes, cube, lambda, talk, calc, rfid, docs, palette, affiche).
- `filtres` : identifiants de `content/profil.json > filtres` (devops, backend, web, mobile, iot, robot, data, ia).
- Le texte sous le front matter (corps Markdown) s'affiche comme description longue sur la page du projet s'il diffère du résumé.

## Médias (démonstrations)

```yaml
medias:
  - type: video
    legende: "Démo : réveil « AKWABA », question, réponse vocale"
    fichier: demo.mp4          # → public/media/musia/demo.mp4
    poster: demo-poster.jpg    # image affichée avant lecture
  - type: image
    legende: "Le robot en entier"
    fichier: robot.jpg
```

- Un média sans `fichier` est ignoré. Si **aucun** média n'a de fichier, la section Démonstration n'apparaît pas et la carte du projet reste sans image : la page reste textuelle. Les légendes déjà écrites servent de liste de choses à filmer.
- Le **premier média qui fournit une image** (une image, ou le `poster` d'une vidéo) sert de couverture sur la page d'accueil.
- `fichier` peut aussi être une URL complète (`https://…`) : c'est la solution conseillée pour les **vidéos**, à héberger sur un stockage objet (S3, Cloudflare R2) plutôt que dans Git.

Préparer les fichiers :

```bash
# Vidéo : 720p, H.264, sans piste inutile, démarrage rapide sur le web
ffmpeg -i brut.mov -vf "scale=-2:720" -c:v libx264 -preset veryfast -crf 26 -c:a aac -b:a 96k -movflags +faststart demo.mp4
# Poster : une image tirée de la vidéo à 2 s
ffmpeg -ss 2 -i demo.mp4 -frames:v 1 -q:v 3 demo-poster.jpg
# Photo : 1600 px de large max
ffmpeg -i photo.jpg -vf "scale='min(1600,iw)':-2" -q:v 4 robot.jpg
```

## Structure

```
content/projets/*.md        contenu des projets
content/profil.json         infos personnelles
content/parcours/*.md       formations, expériences, engagements, compétitions
data/icones.json            tracés SVG des icônes
lib/content.ts              lecture + validation (zod) des trois niveaux, règle visible/aperçu, dates, médias, CV
lib/scroll.ts               défilement façon ArtCraft (Lenis, règle, titres qui voyagent)
lib/gallery.ts              galerie de démonstration
components/                 Icon, Section, ClientEffects (effets côté navigateur)
app/layout.tsx              nav, règle de défilement, HUD, pied de page
app/page.tsx                accueil
app/projets/[slug]/page.tsx page de chaque projet (générée pour chaque .md)
app/globals.css             styles et charte
public/                     fichiers servis tels quels (cv/, media/, favicon)
.github/workflows/build.yml vérifie que le site se construit à chaque push
```

## Déploiement (Cloudflare Pages)

Le site est hébergé sur **Cloudflare Pages**, relié au dépôt GitHub `kango-hamed/portfolio` :

- **Production** : chaque push (ou fusion de PR) sur `main` reconstruit et publie le site en 1–2 minutes.
- **Aperçus** : chaque autre branche reçoit sa propre URL `https://<branche>.<projet>.pages.dev`, où les éléments
  masqués apparaissent avec la pastille « Masqué ». C'est ce qui sert de brouillon.
- **Contrôle** : GitHub Actions (`.github/workflows/build.yml`) lance `npm test` puis `npm run build` sur chaque PR.

Réglages du projet Cloudflare : build `npm run build`, dossier publié `out`, variables `NODE_VERSION=22` et
`NEXT_TELEMETRY_DISABLED=1` (Production et Preview), `SITE_URL=https://<projet>.pages.dev` (Production).
`public/_headers` règle le cache (fichiers `/_next/static` gardés un an) et quelques en-têtes de sécurité.
Le log de build affiche `[portfolio] Cloudflare Pages — branche « … »` : c'est ainsi qu'on vérifie qu'un aperçu sait qu'il en est un.

`{projets}` dans le bandeau de `content/profil.json` est remplacé automatiquement par le nombre de projets.
