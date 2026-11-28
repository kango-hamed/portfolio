---
titre: "Djoss CV — CV assisté par IA"
nom: "Djoss CV"
ordre: 2
visible: true   # false = masqué en ligne (reste visible dans les aperçus de brouillon)
depot: ""   # dépôt GitHub source, ex. kango-hamed/nom (sert à l'import)
icone: chat
accent: bleu
categorie: "Mobile · IA · DevOps"
statut: "En cours"
filtres: [devops, web, backend, ia, mobile]
accroche: "Le CV assisté par IA, *déployé* en deux temps."   # le mot entre *étoiles* est mis en couleur
resume: "Application mobile (PWA) de CV assistée par IA, nouvelle version de CV Chap : monorepo Next.js + Fastify, déployé en continu."
code: ""   # lien GitHub du dépôt
points:
  - "Déploiement continu en deux temps : API, puis web"
  - "API Fastify conteneurisée sur Oracle Cloud"
  - "Front en export statique sur Cloudflare Pages"
  - "Sauvegardes PostgreSQL quotidiennes, gardées 30 jours"
stack: ["Next.js", "Fastify", "Drizzle", "Zod", "PostgreSQL", "Docker", "Oracle Cloud", "Cloudflare Pages"]
stackDetail:
  - groupe: "Monorepo pnpm"
    techs: ["Next.js (PWA, export statique)", "Fastify", "Drizzle", "Zod", "Better Auth"]
  - groupe: "IA & documents"
    techs: ["Groq", "Vercel AI SDK", "pg-boss", "Playwright (PDF)", "unpdf"]
  - groupe: "Infrastructure"
    techs: ["Docker", "Oracle Cloud", "Caddy", "Cloudflare Pages"]
  - groupe: "CI/CD & exploitation"
    techs: ["GitHub Actions", "SSH", "pg_dump · cron", "Rotation des journaux"]
fonctionnalites:
  - titre: "Adapter un CV à une offre"
    texte: "On colle l'offre : Djoss en extrait le poste et les compétences, montre l'écart avec le profil, puis propose chaque modification en avant / après. La nouvelle version reste liée à l'offre, l'ancienne est conservée."
  - titre: "Une IA qui n'invente rien"
    texte: "Un vérificateur, couvert par des tests, écarte toute proposition qui ajoute une compétence, un outil, un diplôme ou un chiffre absent du profil. L'utilisateur valide tout."
  - titre: "Pensé pour le téléphone"
    texte: "PWA installable, lisible hors ligne ; un CV importé en PDF est lu en mémoire puis jeté, sans envoyer le nom ni les coordonnées à l'IA."
  - titre: "Déploiement en deux temps"
    texte: "L'API d'abord, migrations comprises, puis l'application web : après une CI verte, ou à la demande sur un commit précis."
  - titre: "Déploiement sécurisé"
    texte: "Connexion SSH avec l'empreinte du serveur connue d'avance ; vérification de santé en HTTPS et retour arrière par commit."
  - titre: "Front statique + relais"
    texte: "Export statique sur Cloudflare Pages ; une fonction relaie l'API vers Caddy, protégée par une clé secrète."
  - titre: "Données protégées"
    texte: "Sauvegardes quotidiennes de la base (pg_dump, cron), conservées 30 jours avec des droits restreints, car ce sont des données personnelles."
architecture:
  - ligne: "Déploiement"
    etapes:
      - { nom: "CI verte", role: "GitHub Actions" }
      - { nom: "API", role: "migrations + SSH" }
      - { nom: "Healthcheck HTTPS", role: "retour arrière si échec" }
      - { nom: "Web", role: "export statique" }
  - ligne: "Production"
    etapes:
      - { nom: "Cloudflare Pages", role: "front statique" }
      - { nom: "Fonction Pages", role: "relais + clé secrète" }
      - { nom: "Caddy", role: "Oracle Cloud" }
      - { nom: "API Fastify", role: "conteneur" }
      - { nom: "PostgreSQL", role: "pg_dump quotidien" }
suite:
  - "Succède à CV Chap, dont elle reprend l'idée : créer et adapter son CV en discutant avec une IA"
# Médias : ajoute "fichier" (dans public/media/djoss-cv/ ou une URL complète) et "poster" pour les vidéos.
medias:
  - type: video
    legende: "Créer un CV en discutant, sur téléphone"
    fichier: ""
  - type: image
    legende: "Les écrans de la PWA"
    fichier: ""
  - type: image
    legende: "Le workflow de déploiement en deux temps"
    fichier: ""
---

Application mobile (PWA) de CV assistée par IA, nouvelle version de CV Chap : monorepo Next.js + Fastify, déployé en continu.
