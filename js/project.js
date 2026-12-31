import './errors.js';
import { h, $, safeUrl } from './dom.js';
import { fail } from './errors.js';
import { projectHref, canRun, fillChrome, bindChrome } from './common.js';
import { btn, bindActions } from './cards.js';
import { renderBlock, runnerSection } from './render.js';
import { badgeRow } from './model.js';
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
  const run = canRun(p);
  const blocks = p.blocks || [];
  const links = [
    p.appUrl ? btn('Ouvrir l’appli', safeUrl(p.appUrl)) : run ? h('a', { class: 'btn btn-primary', href: '#essayer' }, 'Essayer ici') : null,
    p.link ? btn('Voir le code', safeUrl(p.link), p.appUrl || run ? 'line' : 'primary') : null
  ].filter(Boolean);
  const head = h('header', { class: 'zone z-ink p-head' }, h('div', { class: 'wrap' },
    h('h1', null, p.title),
    p.kind ? h('p', { class: 'kind' }, p.kind) : null,
    p.desc ? h('p', { class: 'lead' }, p.desc) : null,
    links.length ? h('div', { class: 'btns' }, links) : null,
    p.demo ? h('p', { class: 'seek' }, h('strong', null, 'Pour essayer sans compte'), h('br'), p.demo) : null,
    badgeRow(p)));

  // chaque titre ouvre une nouvelle carte : une partie = un bloc visible
  const wrap = h('div', { class: 'wrap parts' });
  let part = null;
  blocks.forEach((b) => {
    const wide = ['image', 'screens', 'video', 'code', 'run'].includes(b.type);
    const el = h('div', { class: 'block' }, renderBlock(b, { project: p, autostart }));
    if (wide) { part = null; wrap.append(h('div', { class: 'part media' }, el)); return; }
    if (b.type === 'divider') { part = null; return; }
    if (!part || b.type === 'title') { part = h('section', { class: 'part' }); wrap.append(part); }
    part.append(el);
  });
  if (run && !blocks.some((b) => b.type === 'run')) wrap.append(h('div', { class: 'part media' }, runnerSection(p, { autostart })));
  if ((p.tags || []).length) wrap.append(h('section', { class: 'part' }, h('h2', { class: 'b-title' }, 'Fait avec'), h('p', { class: 'b-text' }, p.tags.join(', ').replace(/, ([^,]*)$/, ' et $1') + '.')));
  const i = projects.indexOf(p);
  const next = projects.length > 1 ? projects[(i + 1) % projects.length] : null;
  if (next) wrap.append(h('a', { class: 'next', href: projectHref(next) }, h('span', null, 'Projet suivant'), h('strong', null, next.title)));
  return [head, h('div', { class: 'zone z-soft' }, wrap)];
}

const missing = () => h('header', { class: 'zone z-ink p-head' }, h('div', { class: 'wrap' }, h('h1', null, 'Projet introuvable'), h('p', { class: 'lead' }, 'Ce projet n’existe pas ou n’est plus publié.'), h('div', { class: 'btns' }, btn('Voir les projets', 'index.html#projets'))));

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

bindChrome();
bindActions();
(params.get('preview') === '1' ? preview() : live(render, false)).catch((err) => {
  fail(err, 'La page du projet n’a pas pu charger');
  if (!shown) $('#main').replaceChildren(missing());
});
