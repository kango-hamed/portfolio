# Reporté (hors périmètre du plan, à lancer sur demande de Hamed)

## Domaine personnalisé
- Acheter / choisir un domaine, l'ajouter dans Cloudflare Pages → Custom domains.
- Mettre à jour : `SITE_URL` (variable Pages), Homepage et callback de l'OAuth App GitHub, README, CV, profil GitHub.

## Vidéos sur Cloudflare R2
- Créer un bucket R2 (ex. `portfolio-media`) et lui donner un domaine public (`media.<domaine>` ou l'URL `r2.dev`).
- Envoyer les vidéos (720p H.264, commande ffmpeg dans le README) ; coller l'URL dans `medias[].fichier`.
- Envoi depuis le téléphone : à étudier (tableau de bord Cloudflare mobile, ou petit formulaire protégé dans `/admin`).

## Contrôles à refaire une fois le site en ligne
- Lighthouse (accueil + une page projet) : performance, accessibilité, SEO.
- Contrastes, focus visibles (`:focus-visible` en place), `prefers-reduced-motion` (géré dans `globals.css` et `lib/scroll.ts`).
