import './errors.js';
import { h, $, safeUrl } from './dom.js';
import { fail } from './errors.js';
import { canRun, fillChrome } from './common.js';
import { btn, bindActions, paint, projectBody, tone } from './cards.js';
import { runnerSection } from './render.js';
import { newId } from './legacy.js';
import { live, sig } from './live.js';

const params = new URLSearchParams(location.search);
const asked = params.get('id') || '';
const autostart = params.get('run') === '1';
let shown = '';

const sheet = (t, title, kind, ...kids) => h('article', { class: 'wcard sheet', style: t.style }, h('header', { class: 'wtop' }, h('span', { class: 'wname' }, h('h1', null, title), kind ? h('span', null, kind) : null)), h('div', { class: 'wbody' }, ...kids));

function view({ profile, projects }) {
  const p = projects.find((x) => x.id === asked) || projects.find((x) => x.id === newId(asked));
  if (!p) return null;
  document.title = p.title + ', par ' + (profile.name || 'moi');
  const run = canRun(p);
  return [
    sheet(tone(paint(projects)[p.id]), p.title, p.kind, projectBody(p, true)),
    run ? h('div', { class: 'run-zone' }, runnerSection(p, { autostart })) : null
  ].filter(Boolean);
}

const missing = () => sheet(tone('#ececf1'), 'Projet introuvable', '', h('p', { class: 'say' }, 'Ce projet n’existe pas ou n’est plus publié.'), h('div', { class: 'btns' }, btn('Voir toutes les cartes', 'index.html')));

function goToRunner() {
  if (!autostart && location.hash !== '#essayer') return;
  const t = $('#essayer');
  if (t) setTimeout(() => t.scrollIntoView({ block: 'start' }), 150);
}

function render(data, st) {
  if (st.same) { if (!shown) { document.title = 'Projet introuvable'; $('#main').replaceChildren(missing()); } return; }
  fillChrome(data.profile);
  const p = data.projects.find((x) => x.id === asked) || data.projects.find((x) => x.id === newId(asked));
  const s = p ? sig(p) : '';
  if (s && s === shown) return; // rien n'a changé pour ce projet : on ne redessine pas
  const v = view(data);
  if (v) { shown = s; $('#main').replaceChildren(...v); goToRunner(); }
  else if (!st.first) { shown = ''; document.title = 'Projet introuvable'; $('#main').replaceChildren(missing()); }
}

// Aperçu d'un brouillon depuis l'éditeur : il faut être connecté, donc on passe par Firebase.
async function preview() {
  const { getStore } = await import('./store.js');
  const store = await getStore();
  await new Promise((ok) => { const off = store.onAuth(() => { ok(); setTimeout(() => off && off(), 0); }); });
  const [profile, project, list] = await Promise.all([store.getProfile(), store.getProject(asked), store.listProjects({ all: false })]);
  const projects = project ? [project, ...list.filter((x) => x.id !== project.id)] : list;
  render({ profile, projects }, { first: false });
}

bindActions();
(params.get('preview') === '1' ? preview() : live(render, false)).catch((err) => {
  fail(err, 'La page du projet n’a pas pu charger');
  if (!shown) $('#main').replaceChildren(missing());
});
