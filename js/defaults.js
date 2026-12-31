// Contenu livré avec le site. Il s'affiche tout de suite, sans attendre la base.
// Tout se modifie ensuite depuis l'admin : ce que tu enregistres là-bas passe toujours devant.
export const DEFAULT_PROFILE = {
  name: 'Amir Eddahmani',
  role: 'Étudiant en BTS CIEL',
  headline: 'Quand une appli me manque, je la construis.',
  seeking: 'un stage en informatique, en Île-de-France',
  cvUrl: '',
  intro: 'Étudiant en BTS CIEL (cybersécurité, informatique et réseaux). Mes applis sont en ligne et s’ouvrent en un clic.',
  bio: 'Je code avec une IA et je ne le cache pas. Je décide de ce que l’appli doit faire, je la teste sur mon téléphone, et je cherche d’où vient le problème quand ça casse.',
  photo: '',
  email: '',
  github: 'https://github.com/awabeleperdu',
  linkedin: '',
  phone: '',
  cardCode: '031',
  skills: [
    { name: 'JavaScript', detail: 'toutes mes applis' },
    { name: 'HTML et CSS', detail: 'pages et mises en page' },
    { name: 'Firebase', detail: 'comptes et données' },
    { name: 'Python', detail: 'les bases' },
    { name: 'Linux et Bash', detail: 'en TP au BTS' },
    { name: 'PHP', detail: 'en cours au BTS' }
  ],
  theme: 'ciel',
  visitorThemes: true,
  sections: { projets: true, apropos: true, contact: true }
};

export const DEFAULT_CATEGORIES = [
  { id: 'web', label: 'Applications web', order: 1 },
  { id: 'outils', label: 'Outils', order: 2 },
  { id: 'ecole', label: 'Projets scolaires', order: 3 }
];

const at = 1798758000000;
const base = { v: 3, role: '', note: '', demo: '', tags: [], mode: 'none', code: '', inputs: '', html: '', url: '', sameOrigin: false, appUrl: '', link: '', visible: true, featured: false, cover: '', cover2: '', badges: [], badgeText: '', createdAt: at, updatedAt: at };
const T = (id, text) => ({ id, type: 'title', text });
const P = (id, text) => ({ id, type: 'text', text });

export const DEFAULT_PROJECTS = [
  {
    ...base, id: 'stride-me', title: 'Stride Me', categoryId: 'web', order: 1, featured: true,
    desc: 'Les applis de musculation étaient pleines de pubs et d’abonnements. La mienne réorganise tout le planning quand je décale une séance.',
    note: 'JavaScript et Firebase, avec un compte de démo prêt à l’emploi.',
    demo: 'demo@stride-me.app, mot de passe stridemedemo',
    appUrl: 'https://awabeleperdu.github.io/Stride-Me/', link: 'https://github.com/awabeleperdu/Stride-Me',
    cover: 'assets/projets/stride-home.webp', cover2: 'assets/projets/stride-progress.webp',
    tags: ['JavaScript', 'Firebase', 'GitHub Pages'],
    blocks: [
      {
        id: 'b0', type: 'screens', items: [
          { src: 'assets/projets/stride-home.webp', label: 'Accueil', caption: 'La séance du jour, choisie par le planning. Un appui et ça démarre.' },
          { src: 'assets/projets/stride-session.webp', label: 'Séance', caption: 'Chaque série se valide une par une. Un minuteur sonne à la fin du repos.' },
          { src: 'assets/projets/stride-calendar.webp', label: 'Planning', caption: 'Je déplace une séance d’un jour à l’autre, tout le reste du calendrier suit.' },
          { src: 'assets/projets/stride-progress.webp', label: 'Progrès', caption: 'Une courbe par exercice, pour voir tout de suite si je progresse ou si je stagne.' }
        ]
      },
      T('b1', 'Le problème'), P('b2', 'Des pubs partout, des abonnements pour débloquer le minimum, et impossible de décaler une séance sans tout casser.'),
      T('b3', 'Mon rôle'), P('b4', 'J’ai décidé de chaque écran, testé sur mon téléphone et corrigé, pendant plusieurs semaines. Le code est écrit avec Claude : c’est un projet entièrement vibe codé.'),
      T('b5', 'Ce qui a cassé'), P('b6', 'Un menu admin qui n’apparaissait pas, et un cache qui gardait l’ancienne version du site. J’ai appris à chercher d’où vient le problème avant de demander une correction.'),
      T('b7', 'Ce que j’en retiens'), P('b8', 'Gérer des comptes et une base Firebase, écrire des règles pour que chacun ne voie que ses données, et mettre un site en ligne de A à Z.')
    ]
  },
  {
    ...base, id: 'docline', title: 'Docline', categoryId: 'outils', order: 2, featured: true,
    desc: 'Mes comptes rendus de TP, sans me battre avec Word. Je colle l’énoncé et le terminal, Docline numérote et exporte en PDF ou en Word.',
    note: 'Marche hors ligne, même depuis une clé USB.',
    appUrl: 'https://awabeleperdu.github.io/docline/', link: 'https://github.com/awabeleperdu/docline',
    cover: 'assets/projets/docline.webp', coverKind: 'wide',
    tags: ['JavaScript', 'PWA', 'GitHub Pages'],
    blocks: [
      { id: 'b0', type: 'image', src: 'assets/projets/docline.webp', caption: 'Un compte rendu mis en page par Docline.' },
      T('b1', 'Le problème'), P('b2', 'Dans Word, la mise en page d’un compte rendu prend vite plus de temps que le TP lui-même.'),
      T('b3', 'Ce que fait l’appli'), P('b4', 'J’écris par blocs : titres, questions, réponses, captures, tableaux, code. Tout se numérote seul. Un énoncé collé devient des questions, un terminal collé devient un bloc de code.'),
      T('b5', 'Ce que j’ai soigné'), P('b6', 'Elle fonctionne sans connexion et sans compte. Les TP restent sur l’appareil, avec une copie automatique dans un dossier ou sur une clé USB.')
    ]
  },
  {
    ...base, id: 'lecture', title: 'Lecture', categoryId: 'web', order: 3, featured: true,
    desc: 'Mes livres et mes scans sur le téléphone. Je reprends exactement là où je me suis arrêté.',
    note: 'S’installe comme une appli, sans compte.',
    appUrl: 'https://awabeleperdu.github.io/EPUB/', link: 'https://github.com/awabeleperdu/EPUB',
    cover: 'assets/projets/lecture.webp',
    tags: ['JavaScript', 'PWA', 'GitHub Pages'],
    blocks: [
      { id: 'b0', type: 'screens', items: [{ src: 'assets/projets/lecture.webp', label: 'Bibliothèque', caption: 'La bibliothèque, avec le livre à ouvrir en premier.' }] },
      T('b1', 'Le problème'), P('b2', 'Je voulais lire mes livres et mes scans au même endroit, sur mon téléphone, sans perdre ma page.'),
      T('b3', 'Ce que fait l’appli'), P('b4', 'Elle copie les fichiers .epub et .cbz sur le téléphone et retient la position de lecture. Une liste « À lire » et des statistiques complètent le tout.'),
      T('b5', 'Ce que j’en retiens'), P('b6', 'Sur un téléphone, il n’y a pas de console : j’ai fait en sorte que chaque erreur s’affiche à l’écran.')
    ]
  },
  {
    ...base, id: 'ma-journee', title: 'Ma journée', categoryId: 'outils', order: 4,
    desc: 'Mes tâches et mes révisions, avec mon emploi du temps Pronote récupéré toutes les heures',
    link: 'https://github.com/awabeleperdu/ma-journee',
    tags: ['JavaScript', 'Firebase', 'GitHub Actions'],
    blocks: [
      T('b1', 'Le problème'), P('b2', 'Mes tâches étaient d’un côté et mon emploi du temps de l’autre. Je voulais une seule page, la même sur le téléphone et le PC.'),
      T('b3', 'Comment ça marche'), P('b4', 'Un programme lancé toutes les heures par GitHub Actions récupère l’emploi du temps sur Pronote et l’envoie dans la base. Il n’y a pas de serveur à payer.'),
      T('b5', 'Côté sécurité'), P('b6', 'Chaque compte ne peut lire et écrire que ses propres données, et chaque champ est vérifié par les règles de la base.')
    ]
  },
  {
    ...base, id: 'family-clean-hub', title: 'Family Clean Hub', categoryId: 'web', order: 5,
    desc: 'Le ménage de la famille, réparti chacun son tour',
    tags: ['HTML', 'JavaScript'],
    blocks: [
      T('b1', 'Le problème'), P('b2', 'À la maison, il fallait toujours se demander à qui c’était le tour.'),
      T('b3', 'Ce que fait l’appli'), P('b4', 'Les pièces tournent automatiquement entre les enfants. On peut se faire dépanner avec un joker, et l’appli retient ce qu’on doit rendre. Une photo prouve que c’est fait.')
    ]
  },
  {
    ...base, id: 'ultron', title: 'ULTRON', categoryId: 'ecole', order: 6,
    desc: 'Un robot qui repère une balle, projet de NSI au lycée',
    tags: ['Python'],
    blocks: [
      T('b1', 'Le projet'), P('b2', 'Un robot qui détecte une balle, avec une page web pour suivre ce qu’il voit. C’était mon projet de NSI en terminale.'),
      P('b3', 'Il dépend du robot : il ne peut pas se lancer depuis ce site.')
    ]
  }
];
