---
titre: "MCP DesignHub — bibliothèque de créations"
nom: "MCP DesignHub"
ordre: 3
visible: true   # false = masqué en ligne (reste visible dans les aperçus de brouillon)
depot: ""   # dépôt GitHub source, ex. kango-hamed/nom (sert à l'import)
icone: palette
accent: bleu
categorie: "DevOps · Associatif"
statut: "Octobre 2026"
filtres: [devops, backend, web]
accroche: "Les créations d'une association, *rangées* et sauvegardées."   # le mot entre *étoiles* est mis en couleur
resume: "Bibliothèque collaborative des créations graphiques de la section AEEMCI-ESATIC, avec bot Telegram et plugin Photoshop."
code: ""   # lien GitHub du dépôt
points:
  - "3 conteneurs Docker Compose : Caddy, API + bot, worker"
  - "CI avec PostgreSQL et un S3 local (SeaweedFS)"
  - "Envoi direct du navigateur vers R2 (multipart, reprise)"
  - "104 tests serveur et 5 tests du plugin"
stack: ["TypeScript", "Express 5", "Prisma", "Neon", "Next.js", "Docker Compose", "Cloudflare R2"]
stackDetail:
  - groupe: "Back"
    techs: ["TypeScript", "Express 5", "Prisma 7", "grammY (bot Telegram)"]
  - groupe: "Front"
    techs: ["Next.js", "Plugin Photoshop (UXP)"]
  - groupe: "Données"
    techs: ["Neon · PostgreSQL 16", "Cloudflare R2", "SeaweedFS (tests)"]
  - groupe: "Infra & CI"
    techs: ["Docker Compose", "Caddy", "GitHub Actions"]
fonctionnalites:
  - titre: "Des packages complets"
    texte: "Chaque création est rangée avec son fichier modifiable, ses exports, ses ressources, un manifest et une documentation relue par le designer : la passation entre bureaux ne perd rien."
  - titre: "Retrouvé dans Telegram"
    texte: "Recherche tolérante aux accents et aux fautes, aperçus et téléchargement sélectif depuis le bot ; connexion au site par Telegram."
  - titre: "Trois conteneurs"
    texte: "Caddy (HTTPS et front statique), l'API avec le bot Telegram, et un worker de traitement des fichiers, orchestrés par Docker Compose."
  - titre: "Envoi direct vers R2"
    texte: "Du navigateur vers le stockage S3, en multipart avec reprise ; règles CORS et cycle de vie ; empreinte SHA256 des fichiers."
  - titre: "CI réaliste"
    texte: "GitHub Actions lance PostgreSQL et un stockage S3 local (SeaweedFS) à la place de R2 ; 104 tests serveur et 5 tests du plugin."
  - titre: "Exploitation"
    texte: "Sauvegarde et restauration testées, contrôles de cohérence, healthcheck léger qui laisse la base Neon se mettre en veille."
architecture:
  - ligne: "Requêtes"
    etapes:
      - { nom: "Navigateur · Photoshop", role: "front + plugin UXP" }
      - { nom: "Caddy", role: "HTTPS + front statique" }
      - { nom: "API + bot Telegram", role: "Express 5" }
      - { nom: "Worker", role: "traitement des fichiers" }
  - ligne: "Données"
    etapes:
      - { nom: "Neon", role: "PostgreSQL 16" }
      - { nom: "Cloudflare R2", role: "fichiers, envoi direct" }
defis:
  - titre: "Tester sans le cloud"
    texte: "Dans la CI, SeaweedFS remplace Cloudflare R2 : les tests touchent un vrai stockage S3 sans dépendre du service en ligne."
  - titre: "Ne pas réveiller la base"
    texte: "Un healthcheck léger qui ne sollicite pas la base, pour laisser Neon se mettre en veille."
# Médias : ajoute "fichier" (dans public/media/mcp-designhub/ ou une URL complète) et "poster" pour les vidéos.
medias:
  - type: video
    legende: "Déposer une création et la retrouver dans la bibliothèque"
    fichier: ""
  - type: image
    legende: "Le plugin Photoshop"
    fichier: ""
  - type: image
    legende: "Le bot Telegram"
    fichier: ""
---

Bibliothèque collaborative des créations graphiques de la section AEEMCI-ESATIC, avec bot Telegram et plugin Photoshop.
