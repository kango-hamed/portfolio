---
titre: "Générateur d'affiches AEEMCI (V1)"
nom: "Générateur d'affiches"
ordre: 4
visible: true   # false = masqué en ligne (reste visible dans les aperçus de brouillon)
depot: "kango-hamed/aeemci-plateform"   # dépôt GitHub source, ex. kango-hamed/nom (sert à l'import)
icone: affiche
accent: bleu
categorie: "Web · Associatif"
statut: "V1, remplacée par AEEMCI Studio"
filtres: [web, backend]
accroche: "Des affiches *sans designer*, pour toute la section."   # le mot entre *étoiles* est mis en couleur
resume: "Première application de la cellule informatique de l'AEEMCI-ESATIC : les délégations créent leurs visuels de communication à partir de modèles validés, sans compétence en design."
code: ""   # lien GitHub du dépôt (github.com/kango-hamed/aeemci-plateform s'il est public)
points:
  - "Modèles validés : annonces, communiqués, rappels"
  - "Formulaire adapté au modèle, aperçu en temps réel"
  - "Image générée dans le navigateur (html2canvas)"
  - "Migration de Supabase vers Neon (Data API, RLS)"
stack: ["React", "Vite", "Tailwind CSS", "Neon", "PostgreSQL", "Vercel"]
stackDetail:
  - groupe: "Front"
    techs: ["React", "Vite", "Tailwind CSS", "Zustand", "html2canvas"]
  - groupe: "Données & comptes"
    techs: ["Neon · Data API", "Managed Better Auth", "PostgreSQL RLS", "Supabase (première version)"]
  - groupe: "Hébergement"
    techs: ["Vercel"]
fonctionnalites:
  - titre: "Libre-service"
    texte: "Chaque délégation (culturelle, organisationnelle, bureau exécutif) produit ses visuels récurrents sans passer par la cellule informatique."
  - titre: "Identité cohérente"
    texte: "Des modèles validés garantissent la charte AEEMCI sur toutes les communications."
  - titre: "Sans serveur applicatif"
    texte: "Le navigateur parle directement à Neon via sa Data API ; l'accès aux lignes est contrôlé par des politiques PostgreSQL (RLS), et les comptes sont vérifiés par code envoyé par e-mail."
architecture:
  - ligne: "Parcours"
    etapes:
      - { nom: "Connexion", role: "code par e-mail" }
      - { nom: "Type de contenu", role: "annonce, rappel…" }
      - { nom: "Modèle", role: "validé" }
      - { nom: "Formulaire", role: "aperçu en direct" }
      - { nom: "html2canvas", role: "image PNG" }
  - ligne: "Données"
    etapes:
      - { nom: "React · Vite", role: "Vercel" }
      - { nom: "Neon Data API", role: "requêtes" }
      - { nom: "PostgreSQL", role: "politiques RLS" }
defis:
  - titre: "Changer de backend"
    texte: "Migration de Supabase vers Neon : réécriture du schéma et des politiques RLS ; les comptes existants ne sont pas transférables et doivent être recréés."
suite:
  - "Remplacée par AEEMCI Studio : rendu côté serveur, gabarits Photoshop, documents officiels"
medias: []
---

Point de départ d'AEEMCI Studio : libérer la cellule informatique des tâches répétitives en donnant aux délégations un outil en libre-service.
