# Portfolio

Un portfolio sobre, qui se lit d'un trait : une phrase, ce que je cherche, trois projets, le contact.
Un espace admin permet de changer les textes, les projets, les captures et le CV.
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

- `index.html` : tout le portfolio sur une page (`#projets`, `#a-propos`, `#contact`, et `#docline` pour aller droit à un projet)
- `projet.html?id=…` : la page d'un projet, avec la zone d'essai pour ceux qui tournent dans le navigateur
- `projets.html` et `contact.html` renvoient vers `index.html` (anciens liens)

## D'où vient le contenu

1. `js/defaults.js` est livré avec le site et s'affiche tout de suite. Son rendu est aussi écrit en dur dans `index.html`.
2. `js/public.js` lit ensuite Firestore directement (sans la bibliothèque Firebase) et met la page à jour si tu as changé quelque chose.
3. Ce que tu enregistres dans l'admin passe toujours devant. `js/legacy.js` remplace seulement les anciens textes d'exemple restés intacts.

La bibliothèque Firebase n'est chargée que dans l'admin et l'éditeur. C'est ce qui rend le site rapide sur téléphone.

## Garder le site sobre

- Une phrase d'accueil de moins de 10 mots, et ce que tu cherches juste en dessous, avec tes dates.
- 3 projets mis en avant. Les autres vont dans la liste « Autres projets ».
- Une seule police, du noir et du blanc. La couleur vient des captures : mets-en de belles, en 780 px de large minimum.
- Chaque bloc « Titre » d'un projet ouvre une partie de sa page. Deux ou trois phrases par partie suffisent.

Le code : `js/view.js` (ce qui s'affiche), `css/site.css` (la mise en page), `css/themes.css` (noir et blanc).
