# Portfolio

Un portfolio avec un espace admin : catégories, projets, page de présentation, 9 thèmes, carte de contact qui se retourne.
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
├── css/                 ← fonts, base, themes (les 9 thèmes), site, admin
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

- `index.html` : tout le portfolio sur une page (accueil, projets, comment je travaille, contact)
- `projet.html?id=…` : la page d'un projet
- `projets.html` et `contact.html` renvoient vers `index.html` (anciens liens)

## D'où vient le contenu

1. `js/defaults.js` est livré avec le site et s'affiche tout de suite. Son rendu est aussi écrit en dur dans `index.html`.
2. `js/public.js` lit ensuite Firestore directement (sans la bibliothèque Firebase) et met la page à jour si tu as changé quelque chose.
3. Ce que tu enregistres dans l'admin passe toujours devant. `js/legacy.js` remplace seulement les anciens textes d'exemple restés intacts.

La bibliothèque Firebase n'est chargée que dans l'admin et l'éditeur. C'est ce qui rend le site rapide sur téléphone.

## Garder le site lisible

- Une phrase d'accueil de moins de 10 mots, et ce que tu cherches juste en dessous.
- 3 projets mis en avant, pas plus. Les autres vont dans la liste.
- Le jaune ne sert qu'à ce que tu cherches.
