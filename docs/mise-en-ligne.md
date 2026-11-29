# Guide de mise en ligne

Ce guide suit l'ordre à respecter : chaque étape se termine par une **vérification**. Ne passe pas à la suivante tant
qu'elle n'est pas bonne. Durée totale : environ 1 h.

| Étape | Résultat | Où |
|---|---|---|
| 1. Créer le projet Cloudflare Pages | Le site est en ligne sur `https://<projet>.pages.dev` | Cloudflare |
| 2. Renseigner `SITE_URL` | Les aperçus de lien (LinkedIn, WhatsApp…) pointent vers le bon site | Cloudflare |
| 3. Connexion GitHub de `/admin` | Tu te connectes à `/admin` | GitHub + Cloudflare |
| 4. Premier brouillon | Brouillon → aperçu → publication fonctionne | `/admin` |
| 5. Import de dépôts | Le bouton « Importer ce dépôt » fonctionne | GitHub |
| 6. Protéger `main` (conseillé) | Plus aucune modification directe de la production | GitHub |

---

## Étape 1 — Créer le projet Cloudflare Pages

**Ce que ça fait :** Cloudflare se branche sur le dépôt GitHub. À chaque push sur `main`, il lance `npm run build` sur ses
serveurs et publie le dossier `out/` (la **production**). À chaque autre branche, il publie un **aperçu** à une adresse à part.

1. Crée un compte sur <https://dash.cloudflare.com> (gratuit) si ce n'est pas fait.
2. Menu de gauche **Workers & Pages** → **Create** → onglet **Pages** → **Connect to Git** (ou « Import an existing Git repository »).
   > Choisis bien **Pages**, pas « Worker » : le site et les fonctions `functions/` sont prévus pour Pages.
3. Autorise Cloudflare sur GitHub : il suffit de lui donner accès au seul dépôt `kango-hamed/portfolio`.
4. Sélectionne `portfolio` → **Begin setup**, puis remplis :

   | Champ | Valeur |
   |---|---|
   | Project name | `hamed-diakite` (donne l'adresse `hamed-diakite.pages.dev` ; choisis autre chose si c'est pris) |
   | Production branch | `main` |
   | Framework preset | `None` |
   | Build command | `npm run build` |
   | Build output directory | `out` |
   | Root directory | *(vide)* |

5. **Environment variables** (même écran, ou plus tard dans Settings → Variables and Secrets) — en **Production et Preview** :

   | Nom | Valeur | Pourquoi |
   |---|---|---|
   | `NODE_VERSION` | `22` | Le projet exige Node ≥ 22.18 |
   | `NEXT_TELEMETRY_DISABLED` | `1` | Pas d'envoi de statistiques à Next.js |

6. **Save and Deploy**. Le premier build prend 1 à 3 minutes.

**Vérifications**

- [ ] Le log de build contient `[portfolio] Cloudflare Pages — branche « main »` (c'est notre trace dans `next.config.ts`)
      et se termine par un succès.
- [ ] `https://<projet>.pages.dev` affiche le site ; les 9 projets s'ouvrent ; le bouton CV télécharge le PDF.
- [ ] `https://<projet>.pages.dev/nimporte-quoi` affiche **notre** page 404.
- [ ] `https://<projet>.pages.dev/api/auth` affiche « La connexion a échoué » : **c'est le bon résultat à ce stade**.
      Il prouve que les fonctions `functions/` sont déployées (elles se plaignent juste qu'il manque `GITHUB_CLIENT_ID`).
      Si tu obtiens à la place la page 404 du site, les fonctions ne sont pas déployées : arrête-toi et préviens Claude.
- [ ] Settings → **Builds** → **Preview deployments** est réglé sur **All non-production branches**.

## Étape 2 — Renseigner l'adresse du site

**Ce que ça fait :** `SITE_URL` sert à construire les adresses complètes des métadonnées (`app/layout.tsx`), utilisées
quand on partage un lien du site.

1. Settings → Variables and Secrets → **Add** : `SITE_URL` = `https://<projet>.pages.dev`, environnement **Production**.
2. Une variable ne s'applique qu'au **prochain** build : Deployments → dernier déploiement → **⋯** → **Retry deployment**.

**Vérification :** dans le code source de la page d'accueil (clic droit → Afficher le code source), les balises
`og:` contiennent `https://<projet>.pages.dev` et plus `portfolio.exemple.com`.

## Étape 3 — Connexion GitHub de `/admin`

**Ce que ça fait :** `/admin` a besoin d'un jeton GitHub pour lire et écrire le dépôt à ta place. Une **OAuth App** GitHub
délivre ce jeton après ta connexion. Son *secret* ne doit jamais aller dans le navigateur : ce sont nos deux fonctions
`/api/auth` et `/api/callback`, côté Cloudflare, qui l'utilisent.

1. GitHub → photo de profil → **Settings** → **Developer settings** → **OAuth Apps** → **New OAuth App** :

   | Champ | Valeur |
   |---|---|
   | Application name | `Portfolio admin` |
   | Homepage URL | `https://<projet>.pages.dev` |
   | Authorization callback URL | `https://<projet>.pages.dev/api/callback` |

2. **Register application**, puis note le **Client ID** et clique **Generate a new client secret** (copie-le tout de suite :
   il ne sera plus affiché).
3. Cloudflare → ton projet → Settings → Variables and Secrets → **Add**, environnement **Production** :

   | Nom | Type | Valeur |
   |---|---|---|
   | `GITHUB_CLIENT_ID` | Text | le Client ID |
   | `GITHUB_CLIENT_SECRET` | **Secret** | le client secret |

   Le type *Secret* chiffre la valeur : personne ne peut la relire, même toi (il faudra en générer une autre si tu la perds).
4. **Retry deployment** (comme à l'étape 2).

**Vérifications**

- [ ] `https://<projet>.pages.dev/api/auth` t'envoie maintenant sur une page GitHub « Authorize Portfolio admin ».
- [ ] `https://<projet>.pages.dev/admin/` → **Se connecter avec GitHub** → autoriser → la fenêtre se ferme
      et la liste des projets s'affiche.
- [ ] Même test depuis le **téléphone**.

Utilise toujours `/admin` sur l'adresse de **production** : l'OAuth App ne connaît que celle-ci.

En cas d'échec, la petite fenêtre affiche la raison :
- « Secrets GitHub manquants » → variables absentes ou pas de redéploiement après les avoir ajoutées ;
- « redirect_uri is not associated » → l'Authorization callback URL ne correspond pas exactement à l'adresse du site ;
- « Requête invalide (state) » → recommence la connexion (lien de plus de 10 minutes, ou cookies bloqués).

## Étape 4 — Premier brouillon, de bout en bout

**Ce que ça fait :** valide tout le circuit réel : Decap crée une branche et une pull request, Cloudflare construit un aperçu,
« Publier » fusionne dans `main` et met la production à jour.

1. `/admin` → Projets → MUSIA → change un mot de l'accroche → **Enregistrer**.
2. Sur GitHub, onglet **Pull requests** : une PR `cms/projets/musia` est apparue.
3. L'aperçu se construit (1–3 min). Son adresse : `https://cms-projets-musia.<projet>.pages.dev`
   (les `/` de la branche deviennent `-`). Elle apparaît aussi dans la PR et dans Cloudflare → Deployments.
4. Dans `/admin`, regarde si un lien **« Voir l'aperçu »** apparaît en haut de la fiche. *(Point à vérifier : s'il n'apparaît pas,
   ce n'est pas bloquant, utilise l'adresse ci-dessus.)*
5. Statut → **Prêt** → **Publier** → **Publier maintenant**.

**Vérifications**

- [ ] Le log de build de l'aperçu affiche `branche « cms/projets/musia »` (la variable `CF_PAGES_BRANCH` est bien fournie).
      Sinon : Settings → Variables and Secrets → `PORTFOLIO_APERCU` = `1` en **Preview uniquement**.
- [ ] L'aperçu montre la nouvelle accroche, la production l'ancienne.
- [ ] Après « Publier », la PR est fusionnée et la production montre la nouvelle accroche en 1–3 minutes.
- [ ] Crée un projet de test masqué (Visible en ligne : non) → son aperçu l'affiche avec « Masqué », la production non.
      Puis supprime-le dans `/admin`.
- [ ] Ajoute une image à un projet et remplace le CV (même nom `Hamed-Diakite-CV.pdf`).

## Étape 5 — Import de dépôts GitHub

**Ce que ça fait :** le workflow « Importer ce dépôt » tourne sur les serveurs de GitHub. Il lit un de tes dépôts, demande à
Groq une première rédaction, et ouvre un brouillon. Il a besoin de deux secrets.

1. **Jeton de lecture** — GitHub → Settings → Developer settings → **Personal access tokens** → **Fine-grained tokens** →
   **Generate new token** :
   - Token name : `portfolio-import` ; Expiration : 1 an (note la date de renouvellement) ;
   - Repository access : **All repositories** (ou seulement ceux à importer) ;
   - Permissions → Repository permissions : **Contents : Read-only** (Metadata : Read-only est ajouté automatiquement).

   Lecture seule : même s'il fuitait, ce jeton ne permettrait de rien modifier.
2. **Clé Groq** — <https://console.groq.com> → API Keys → Create API Key.
3. Dépôt `portfolio` sur GitHub → **Settings** → **Secrets and variables** → **Actions** → **New repository secret** :
   `IMPORT_GITHUB_TOKEN` puis `GROQ_API_KEY`.
4. Onglet **Actions** → **Importer ce dépôt** → **Run workflow** → `kango-hamed/mode-etude` → **Run workflow**.
   (Sur téléphone : app GitHub → dépôt `portfolio` → Actions.)

**Vérifications**

- [ ] Le workflow se termine en vert ; une PR « Importer Mode Etude » avec l'étiquette `decap-cms/draft` est ouverte.
- [ ] La fiche contient une accroche et des points proposés par l'IA (sinon, le commentaire en tête de fiche dit pourquoi).
- [ ] *(Point à vérifier)* Le brouillon apparaît dans `/admin` → **Flux éditorial**. S'il n'y est pas, la PR sert de brouillon :
      aperçu Cloudflare dessus, la fusionner = publier, la fermer = refuser.
- [ ] Relancer l'import de `kango-hamed/aeemci-plateform` échoue avec « déjà importé » : c'est voulu.

## Étape 6 — Protéger `main` (conseillé)

**Ce que ça fait :** empêche toute modification de la production qui ne passerait pas par une pull request
(donc par un brouillon et son aperçu).

Dépôt → Settings → **Rules** → **Rulesets** → **New branch ruleset** :
- Name : `main` ; Enforcement status : **Active** ; Target branches : **Include default branch** ;
- coche **Restrict deletions**, **Block force pushes**, **Require a pull request before merging** (Required approvals : `0`).

N'ajoute **pas** « Require status checks » : les PR créées par l'import n'exécutent pas le workflow `build`
(GitHub ne déclenche pas de workflow depuis une PR ouverte par un autre workflow) ; la vérification est faite dans le workflow
d'import lui-même, et Cloudflare refuse de toute façon un aperçu invalide.

---

## Après la mise en ligne

- Ajoute l'adresse du site à ton CV, à ton profil GitHub (champ *Website*) et à LinkedIn.
- Mets à jour `content/profil.json` → `contact.linkedin` avec ta vraie URL LinkedIn.
- Quota gratuit Cloudflare Pages : 500 builds par mois ; chaque « Enregistrer » dans `/admin` en déclenche un.
- Un fichier est limité à 25 Mo sur Pages : les vidéos iront sur Cloudflare R2 (voir `docs/a-faire.md`).

## Si quelque chose casse

| Symptôme | Où regarder | Cause habituelle |
|---|---|---|
| Le build Cloudflare échoue | Cloudflare → Deployments → le déploiement → **View details** | Une fiche invalide : le log cite le fichier et le champ |
| Un aperçu échoue après « Enregistrer » | Idem, ou la PR GitHub | Fiche visible incomplète : compléter ou la repasser en masquée |
| `/admin` reste sur l'écran de connexion | Message dans la petite fenêtre | Voir l'étape 3 |
| La production ne se met pas à jour | Cloudflare → Deployments | Le build a échoué, ou la PR n'est pas fusionnée |
| Le workflow d'import est rouge | GitHub → Actions → le run → l'étape en rouge | Dépôt déjà importé, nom mal écrit, ou secret manquant |

Pour revenir à une version précédente du site : Cloudflare → Deployments → un ancien déploiement → **⋯** → **Rollback to this deployment**
(immédiat, sans toucher au code).
