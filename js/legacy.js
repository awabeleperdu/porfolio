// Les anciens textes d'exemple du site (« Je construis des outils web. », « Décris le projet… »).
// Tant qu'un texte est resté tel quel dans la base, le site affiche à la place le contenu de
// js/defaults.js. Dès que tu enregistres quelque chose dans l'admin, c'est TA version qui compte.
import { DEFAULT_PROFILE, DEFAULT_PROJECTS } from './defaults.js';

export const DATA_VERSION = 3;

const OLD_PROFILE = {
  name: 'Amir Eddahmani',
  role: 'Étudiant en BTS CIEL · maths et NSI',
  headline: 'Je construis des outils web.',
  highlight: 'outils web.',
  seeking: '',
  cvUrl: '',
  intro: 'Des applis que j’imagine, que je code, et que tu peux lancer ici même, dans le navigateur.',
  bio: 'Bac en poche avec les spécialités maths et NSI, aujourd’hui en BTS CIEL. J’aime partir d’une idée, la coder, et la voir tourner pour de vrai.',
  photo: '',
  email: '',
  github: '',
  linkedin: '',
  phone: '',
  cardCode: '031',
  skills: [
    { name: 'Python', detail: 'les bases, Flask' },
    { name: 'Flask', detail: 'petites interfaces web' },
    { name: 'JavaScript', detail: 'apps web et PWA' },
    { name: 'HTML / CSS', detail: 'pages et mises en page' }
  ],
  theme: 'nuit'
};

// texte livré avec la version précédente, remplacé seulement s'il est resté tel quel
const OLD_BIO = 'Je code avec une IA et je ne le cache pas.\n\nJe décide de ce que l’appli doit faire, je la teste sur mon téléphone, et je cherche d’où vient le problème quand ça casse.';

// ancien identifiant → [ancien titre, identifiant qui le remplace (ou null : retiré)]
const OLD_PROJECTS = {
  lecture: ['Lecture', 'lecture'],
  muscu: ['Suivi musculation', 'stride-me'],
  clean: ['Family Clean Hub', 'family-clean-hub'],
  premiers: ['Nombres premiers', null],
  devine: ['Devine le nombre', null],
  ultron: ['ULTRON', 'ultron']
};

// comparaison qui ignore l'ordre des clés (Firestore les renvoie dans le désordre)
function same(a, b) {
  if (a === b) return true;
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object') return false;
  const ka = Object.keys(a);
  return ka.length === Object.keys(b).length && ka.every((k) => same(a[k], b[k]));
}

export function upgradeProfile(p) {
  const out = { ...DEFAULT_PROFILE, ...(p || {}) };
  delete out.highlight; // n'est plus utilisé
  if (out.bio === OLD_BIO) out.bio = DEFAULT_PROFILE.bio;
  if (out.v >= DATA_VERSION) return out;
  for (const k of Object.keys(OLD_PROFILE)) if (same(out[k], OLD_PROFILE[k])) out[k] = DEFAULT_PROFILE[k];
  return out;
}

export const isOldSample = (p) => !!p && !p.v && !!OLD_PROJECTS[p.id] && OLD_PROJECTS[p.id][0] === p.title && p.createdAt === p.updatedAt;
export const newId = (id) => (OLD_PROJECTS[id] ? OLD_PROJECTS[id][1] : id);
export const defaultProject = (id) => DEFAULT_PROJECTS.find((p) => p.id === id) || null;

// Que des exemples intacts → contenu du site ; mélange → on ne remplace que les exemples intacts.
export function upgradeProjects(list) {
  if (!list.some(isOldSample)) return list;
  if (list.every(isOldSample)) return DEFAULT_PROJECTS.map((p) => ({ ...p }));
  const mine = list.filter((p) => !isOldSample(p));
  const back = list.filter(isOldSample).map((p) => defaultProject(newId(p.id))).filter((p) => p && !mine.some((x) => x.id === p.id));
  return [...mine, ...back.map((p) => ({ ...p }))];
}
