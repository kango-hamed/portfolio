---
titre: "MUSIA — robot guide de musée"
nom: "MUSIA"
ordre: 5
visible: true   # false = masqué en ligne (reste visible dans les aperçus de brouillon)
depot: ""   # dépôt GitHub source, ex. kango-hamed/nom (sert à l'import)
icone: robot
accent: orange
categorie: "Robotique"
statut: "Prototype fonctionnel"
filtres: [robot, backend, mobile]
accroche: "Un guide de musée qui *écoute* et répond."   # le mot entre *étoiles* est mis en couleur
resume: "Un robot qui accueille les visiteurs : il se réveille au mot « AKWABA », comprend les questions orales et répond à voix haute."
code: ""   # lien GitHub du dépôt
points:
  - "Nœuds ROS 2 Jazzy : pont Arduino, audio, téléop, gestionnaire de visite"
  - "Voix : Vosk, Whisper, LLaMA via Groq, synthèse Piper"
  - "FastAPI + Socket.IO, app React Native de pilotage"
  - "Raspberry Pi 5 sous Ubuntu, sans écran, services systemd"
stack: ["ROS 2", "Raspberry Pi 5", "Arduino", "LiDAR", "FastAPI", "React Native"]
stackDetail:
  - groupe: "Robotique"
    techs: ["ROS 2 Jazzy", "Raspberry Pi 5", "Arduino Uno", "LiDAR", "Caméra CSI"]
  - groupe: "Audio & IA"
    techs: ["Vosk", "Whisper", "LLaMA · Groq", "Piper TTS", "MAX98357A · I2S"]
  - groupe: "Logiciel"
    techs: ["FastAPI", "Socket.IO", "React Native", "Expo"]
  - groupe: "Exploitation"
    techs: ["Ubuntu 24.04", "systemd", "SSH"]
fonctionnalites:
  - titre: "Réveil à la voix"
    texte: "Détection hors ligne du mot d'éveil « AKWABA » avec Vosk."
  - titre: "Conversation"
    texte: "Transcription Whisper, réponse LLaMA via Groq, voix synthétisée par Piper et jouée sur un ampli I2S."
  - titre: "Pilotage et démo"
    texte: "App React Native reliée en Socket.IO : téléopération, visite guidée et mode démo avec boutons EXPO et Q&R indépendants."
  - titre: "Déclinaison AgriTech"
    texte: "AGRIBOT SCOUT, présenté au hackathon STIC'26 : détection de maladies des cultures par YOLOv8 hors ligne et rapports géolocalisés."
architecture:
  - ligne: "Chaîne vocale"
    etapes:
      - { nom: "Micro I2S", role: "capture" }
      - { nom: "Vosk", role: "mot d'éveil" }
      - { nom: "Whisper", role: "voix → texte" }
      - { nom: "LLaMA · Groq", role: "réponse" }
      - { nom: "Piper", role: "texte → voix" }
      - { nom: "MAX98357A", role: "haut-parleur" }
  - ligne: "Contrôle"
    etapes:
      - { nom: "App React Native", role: "pilotage" }
      - { nom: "FastAPI + Socket.IO", role: "backend" }
      - { nom: "ROS 2 Jazzy", role: "ponts + visite" }
      - { nom: "Arduino", role: "moteurs" }
      - { nom: "LiDAR · caméra", role: "perception" }
defis:
  - titre: "Build Android"
    texte: "Build EAS bloqué par un dossier android/ obsolète et la compatibilité reanimated v4 / worklets."
  - titre: "Connexion au backend"
    texte: "Adresse IP du Raspberry Pi qui change et HTTP en clair refusé par Android."
  - titre: "Démarrage autonome"
    texte: "Raspberry Pi 5 sans écran : services lancés par systemd au démarrage, administration en SSH."
suite:
  - "Nouveau châssis : plus moderne, mieux équilibré, modulaire"
  - "Préparer le passage à une version quadrupède (« robot chien »)"
# Médias : ajoute "fichier" (dans public/media/musia/ ou une URL complète) et "poster" pour les vidéos.
medias:
  - type: video
    legende: "Démo : réveil « AKWABA », question posée à l'oral, réponse vocale"
    fichier: ""
  - type: image
    legende: "Le robot en entier"
    fichier: ""
  - type: video
    legende: "Déplacement et visite guidée"
    fichier: ""
  - type: image
    legende: "L'app React Native de pilotage"
    fichier: ""
  - type: image
    legende: "L'intérieur : Raspberry Pi, Arduino, ampli audio"
    fichier: ""
---

Un robot qui accueille les visiteurs : il se réveille au mot « AKWABA », comprend les questions orales et répond à voix haute.
