# Portfolio

Un portfolio en forme de portefeuille : une carte de couleur par projet, une pour moi, une pour me contacter. On touche une carte, elle s'ouvre en grand.
Un espace admin permet de changer les textes, les projets, les couleurs et le CV.
Certains projets (Python, pages HTML) **tournent directement dans le navigateur**.
Site statique : aucun build, il se publie tel quel sur **GitHub Pages**.

## Structure

```
/
├── index.html           ← accueil (le site)
├── projet.html          ← page d'un projet
├── admin.html           ← espace admin
├── editeur.html         ← éditeur de projet par blocs
├── manifest.webmanifest ← appli installable (PWA)
├── sw.js                ← service worker (hors connexion)
├── .nojekyll
├── css/                 ← fonts, base, themes, site, admin
├── js/                  ← le code
│   └── firebase-config.js   ← LE fichier à remplir avec ta config Firebase
├── assets/              ← images (favicon…)
└── docs/
    ├── TUTO.md          ← mise en ligne pas à pas (GitHub Pages + Firebase)
    └── ADMIN.md         ← utiliser l'admin, limites, thèmes
```

`firestore.rules` est fourni à part : il se colle dans Firebase (Firestore → Règles), pas sur GitHub.

## Démarrer

1. Mets **tout le contenu** de ce dossier à la racine d'un dépôt GitHub, puis active Pages.
2. Suis [docs/TUTO.md](docs/TUTO.md) pour brancher Firebase.
3. Ensuite [docs/ADMIN.md](docs/ADMIN.md).

Sans config Firebase, le site fonctionne en mode local (données dans ton navigateur) : pratique pour essayer.
Pour tester sur ton ordinateur : `python -m http.server 8000`, puis http://localhost:8000 (double-clic sur `index.html` ne marche pas).


## Pages

- `index.html` : le portefeuille. Chaque carte a son lien direct (`#docline`, `#contact`…) et le bouton Retour la referme
- `projet.html?id=…` : la page d'un projet, avec la zone d'essai pour ceux qui tournent dans le navigateur
- `projets.html` et `contact.html` renvoient vers `index.html` (anciens liens)

## D'où vient le contenu

1. `js/defaults.js` est livré avec le site et s'affiche tout de suite. Son rendu est aussi écrit en dur dans `index.html`.
2. `js/public.js` lit ensuite Firestore directement (sans la bibliothèque Firebase) et met la page à jour si tu as changé quelque chose.
3. Ce que tu enregistres dans l'admin passe toujours devant. `js/legacy.js` remplace seulement les anciens textes d'exemple restés intacts.

La bibliothèque Firebase n'est chargée que dans l'admin et l'éditeur. C'est ce qui rend le site rapide sur téléphone.

## Garder le site lisible

- Une phrase d'accueil de moins de 10 mots. Ce que tu cherches s'affiche sur la carte bleue.
- 3 projets mis en avant, une carte chacun. Les autres vont dans « Mes autres projets ».
- Une couleur par appli (Admin → projet → Couleur de la carte). Le bleu est pris par ta carte, le jaune par le contact.
- Une phrase par projet sur la carte. Le reste va dans les lignes à déplier : chaque bloc « Titre » en crée une.

Le code du portefeuille : `js/cards.js` (contenu des cartes), `js/wallet.js` (ouverture et fermeture), `css/site.css`.
