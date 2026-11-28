---
titre: "AEEMCI Studio — documents de l'association"
nom: "AEEMCI Studio"
ordre: 1
visible: true   # false = masqué en ligne (reste visible dans les aperçus de brouillon)
depot: "kango-hamed/aeemci-studio"   # dépôt GitHub source, ex. kango-hamed/nom (sert à l'import)
icone: docs
accent: bleu
categorie: "DevOps · Associatif"
statut: "En production"
filtres: [devops, web, backend]
accroche: "Une plateforme associative, *livrée* en continu."   # le mot entre *étoiles* est mis en couleur
resume: "L'outil unique de l'AEEMCI, section ESATIC : affiches, documents officiels et activités produits à partir de gabarits Photoshop. Conçu, développé et exploité en production sur AWS."
code: ""   # lien GitHub du dépôt (github.com/kango-hamed/aeemci-studio s'il est public)
points:
  - "Image Docker multi-étapes, exécutée en utilisateur non-root"
  - "CI/CD GitHub Actions jusqu'à GitHub Container Registry"
  - "AWS EC2 + Docker Compose + Caddy (HTTPS automatique)"
  - "Déploiement continu par cron, retour arrière par commit"
stack: ["Next.js", "Docker", "GitHub Actions", "AWS EC2", "Caddy", "Neon", "Cloudflare R2"]
stackDetail:
  - groupe: "Application"
    techs: ["Next.js", "Moteur de rendu Chromium (PNG/PDF)", "PostgreSQL · Neon", "PWA installable"]
  - groupe: "Conteneurs"
    techs: ["Docker multi-étapes", "Docker Compose", "GitHub Container Registry"]
  - groupe: "CI/CD"
    techs: ["GitHub Actions", "Dependabot", "cron"]
  - groupe: "Infrastructure"
    techs: ["AWS EC2 · Ubuntu 24.04", "Caddy · Let's Encrypt", "Cloudflare R2"]
fonctionnalites:
  - titre: "Affiches en deux minutes"
    texte: "Le membre remplit un formulaire avec aperçu en direct ; l'affiche sort en haute définition. Les gabarits viennent directement des fichiers Photoshop de la cellule communication, via le plugin MCP DesignHub."
  - titre: "Documents officiels"
    texte: "Lettres, PV, convocations, attestations : rédaction, validation par le président, numérotation sans trou, signature et cachet apposés par le serveur. Lettres en nombre générées depuis un fichier CSV."
  - titre: "Activités et passation"
    texte: "Fiche, photos et bilan de chaque activité ; clôture du mandat, dossiers de passation et archives avec recherche plein texte."
  - titre: "Pipeline CI/CD"
    texte: "Lint, typage, tests sur une base PostgreSQL jetable, build, puis publication de l'image sur GitHub Container Registry, avec cache de build et étiquette par commit."
  - titre: "Déploiement continu"
    texte: "Un script lancé par cron tire la nouvelle image, applique les migrations au démarrage et nettoie les anciennes images. Retour arrière possible par version de commit."
  - titre: "Architecture sans état"
    texte: "Base PostgreSQL managée (Neon) et fichiers sur Cloudflare R2 : on peut changer d'hébergeur sans perte."
architecture:
  - ligne: "Livraison"
    etapes:
      - { nom: "Push GitHub", role: "commit" }
      - { nom: "GitHub Actions", role: "lint · tests · build" }
      - { nom: "GHCR", role: "image étiquetée" }
      - { nom: "cron sur EC2", role: "pull + migrations" }
      - { nom: "Docker Compose", role: "redémarrage" }
  - ligne: "Production"
    etapes:
      - { nom: "Caddy", role: "HTTPS · compression" }
      - { nom: "Next.js + Chromium", role: "rendu PNG/PDF" }
      - { nom: "Neon", role: "PostgreSQL managé" }
      - { nom: "Cloudflare R2", role: "fichiers" }
  - ligne: "Gabarits"
    etapes:
      - { nom: "Photoshop", role: "plugin DesignHub" }
      - { nom: "Écran Gabarits", role: "réglages + aperçu" }
      - { nom: "Publication", role: "révisions" }
      - { nom: "Formulaire", role: "pour les membres" }
defis:
  - titre: "Contenir Chromium"
    texte: "Le rendu des documents est gourmand : plafonds mémoire et swap, file de rendus bornée et limite par compte."
  - titre: "Redémarrer sans casser"
    texte: "Page de maintenance servie par Caddy pendant les redémarrages, healthcheck et redémarrage automatique."
  - titre: "Coût et durabilité"
    texte: "Budget AWS à dépense nulle, mises à jour de sécurité avec Dependabot, documentation d'exploitation et guides (membre, designer, président) pour les bureaux suivants."
suite:
  - "Bascule complète depuis la V1, le générateur d'affiches"
  - "Prise en charge des gabarits Illustrator"
# Médias : fichiers dans public/media/aeemci-studio/ (ou URL complète). "poster" = image affichée avant la lecture d'une vidéo.
medias:
  - type: video
    legende: "Présentation d'AEEMCI Studio : affiches, documents officiels, activités"
    fichier: "presentation.mp4"
    poster: "presentation-poster.jpg"
  - type: image
    legende: "L'écran Gabarits : réglage des champs d'un PSD et aperçu en direct"
    fichier: "ecran-gabarits.jpg"
---

Successeur du générateur d'affiches (V1), AEEMCI Studio est le premier composant d'une plateforme de gestion de l'association : centralisation des documents par délégation, archives et passation des bureaux.
