---
titre: "BMAN — borne d'accès numérique"
nom: "BMAN"
ordre: 7
visible: true   # false = masqué en ligne (reste visible dans les aperçus de brouillon)
depot: ""   # dépôt GitHub source, ex. kango-hamed/nom (sert à l'import)
icone: print
accent: orange
categorie: "Web · Entrepreneuriat"
statut: "MVP logiciel"
filtres: [web, backend]
accroche: "Imprimer et scanner, *payé* en Mobile Money."   # le mot entre *étoiles* est mis en couleur
resume: "Une borne d'impression et de scan pour les zones rurales et périurbaines, payée par Mobile Money."
code: ""   # lien GitHub du dépôt
points:
  - "Session lancée par QR code depuis une PWA"
  - "Paiement Orange Money, MTN et Wave"
  - "Impression pilotée via CUPS ; V2 matérielle (ESP32, 4G)"
stack: ["Next.js", "PWA", "FastAPI", "PostgreSQL", "CUPS"]
stackDetail:
  - groupe: "Front"
    techs: ["Next.js", "PWA"]
  - groupe: "Back"
    techs: ["FastAPI", "PostgreSQL"]
  - groupe: "Paiement"
    techs: ["Orange Money", "MTN", "Wave"]
  - groupe: "Impression"
    techs: ["CUPS", "SumatraPDF", "Windows"]
fonctionnalites:
  - titre: "Session par QR code"
    texte: "L'usager scanne le QR code de la borne pour ouvrir sa session depuis son téléphone."
  - titre: "Paiement mobile"
    texte: "Orange Money, MTN et Wave. Impression à partir de 50 FCFA, scan à 25 FCFA la page."
  - titre: "Impression pilotée"
    texte: "Le backend envoie les travaux à l'imprimante via CUPS ou SumatraPDF sur le poste Windows."
architecture:
  - ligne: "Parcours"
    etapes:
      - { nom: "QR code", role: "borne" }
      - { nom: "PWA Next.js", role: "téléphone" }
      - { nom: "Mobile Money", role: "paiement" }
      - { nom: "FastAPI", role: "backend" }
      - { nom: "PostgreSQL", role: "données" }
      - { nom: "CUPS", role: "impression" }
defis:
  - titre: "Logiciel d'abord"
    texte: "Un MVP 100 % logiciel pour valider l'usage avant d'investir dans le matériel."
suite:
  - "V2 matérielle : mini PC industriel, écran tactile, imprimante laser, scanner, pont ESP32, bac verrouillé, 4G"
  - "Candidature au Moov Startup Challenge 2026"
# Médias : ajoute "fichier" (dans public/media/bman/ ou une URL complète) et "poster" pour les vidéos.
medias:
  - type: video
    legende: "Parcours complet : QR code, paiement, impression"
    fichier: ""
  - type: image
    legende: "Les écrans de la PWA"
    fichier: ""
  - type: image
    legende: "Le prototype de borne"
    fichier: ""
---

Une borne d'impression et de scan pour les zones rurales et périurbaines, payée par Mobile Money.
