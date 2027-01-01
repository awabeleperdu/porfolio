import './errors.js';
import { h, $ } from './dom.js';
import { fail } from './errors.js';
import { canRun, fillChrome } from './common.js';
import { bindActions, missingView, projectView } from './view.js';
import { runnerSection } from './render.js';
import { newId } from './legacy.js';
import { live, sig } from './live.js';

const params = new URLSearchParams(location.search);
const asked = params.get('id') || '';
const autostart = params.get('run') === '1';
let shown = '';

function view({ profile, projects }) {
  const p = projects.find((x) => x.id === asked) || projects.find((x) => x.id === newId(asked));
  if (!p) return null;
  document.title = p.title + ', par ' + (profile.name || 'moi');
  const runner = canRun(p) ? h('div', { class: 'run-zone' }, runnerSection(p, { autostart })) : null;
  const next = projects.length > 1 ? projects[(projects.indexOf(p) + 1) % projects.length] : null;
  return projectView(p, next, runner);
}

function goToRunner() {
  if (!autostart && location.hash !== '#essayer') return;
  const t = $('#essayer');
  if (t) setTimeout(() => t.scrollIntoView({ block: 'start' }), 150);
}

function render(data, st) {
  if (st.same) { if (!shown) { document.title = 'Projet introuvable'; $('#main').replaceChildren(...missingView()); } return; }
  fillChrome(data.profile);
  const p = data.projects.find((x) => x.id === asked) || data.projects.find((x) => x.id === newId(asked));
  const s = p ? sig(p) : '';
  if (s && s === shown) return; // rien n'a changé pour ce projet : on ne redessine pas
  const v = view(data);
  if (v) { shown = s; $('#main').replaceChildren(...v); goToRunner(); }
  else if (!st.first) { shown = ''; document.title = 'Projet introuvable'; $('#main').replaceChildren(...missingView()); }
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
  if (!shown) $('#main').replaceChildren(...missingView());
});
