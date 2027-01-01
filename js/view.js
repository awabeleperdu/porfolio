// Affichage du site : l'accueil et la page d'un projet. Une page qui se lit de haut en bas, rien à ouvrir pour comprendre.
import { h, safeUrl } from './dom.js';
import { projectHref, canRun, fillAvatar } from './common.js';
import { loadImage, renderBlock } from './render.js';
import { resolveSrc } from './media.js';
import { fail } from './errors.js';
import { badgeRow } from './model.js';

const web = (u) => (u && !/^(https?:|m:|assets\/|\.\/)/i.test(u) ? 'https://' + u : u);
const out = (href) => (/^https?:/i.test(href) ? { target: '_blank', rel: 'noopener noreferrer' } : {});
const a = (label, href, cls, extra = {}) => h('a', { class: cls || 'lk', href: href || undefined, ...out(href || ''), ...extra }, label);
export const pill = (label, href, extra) => a(label, href, 'btn btn-primary', extra);
const lower = (t) => t.charAt(0).toLowerCase() + t.slice(1);
const trimEnd = (t) => String(t || '').trim().replace(/[.\s]+$/, '');
const andList = (l) => l.join(', ').replace(/, ([^,]*)$/, ' et $1');
// un mot à trait d'union (« Île-de-France ») ne se coupe pas en fin de ligne
const whole = (t) => t.split(/(\s+)/).map((w) => (/\S-\S/.test(w) ? h('span', { class: 'nw' }, w) : w));

/* ── CV : le PDF peut venir de la base, il est récupéré au clic, pas avant ── */
const hasCv = (p) => !!(p.cvUrl && (String(p.cvUrl).startsWith('m:') || safeUrl(web(p.cvUrl))));
const cvLink = (p, label, cls) => (String(p.cvUrl).startsWith('m:') ? a(label, '#contact', cls, { 'data-cv': p.cvUrl }) : a(label, safeUrl(web(p.cvUrl)), cls));

async function openCv(el) {
  const label = el.textContent;
  el.textContent = 'Ouverture…';
  try {
    const data = await resolveSrc(el.dataset.cv);
    if (!data) throw new Error('Le CV n’est plus dans la base : renvoie-le depuis Admin → Profil.');
    const bytes = Uint8Array.from(atob(data.split(',')[1] || ''), (c) => c.charCodeAt(0));
    location.href = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }));
  } catch (e) { fail(e, 'CV indisponible'); }
  el.textContent = label;
}

/* ── captures ── */
function pic(src, alt) {
  const img = h('img', { alt, decoding: 'async', loading: 'lazy' });
  if (src.startsWith('m:')) loadImage(img, src); else img.src = safeUrl(src);
  return img;
}
function shots(p) {
  const scr = (p.blocks || []).find((b) => b.type === 'screens');
  const items = scr ? (scr.items || []).filter((x) => x.src) : [];
  return items.length ? items : [p.cover, p.cover2].filter(Boolean).map((src) => ({ src }));
}
// une image plus large que haute prend toute la largeur
function wideWhenLoaded(img, box, p) {
  if (p.coverKind === 'wide') box.classList.add('wide');
  else img.addEventListener('load', () => { if (img.naturalWidth > img.naturalHeight) box.classList.add('wide'); });
}

/* ── les liens d'un projet ── */
const appHref = (p) => (p.appUrl ? safeUrl(web(p.appUrl)) : '');
const codeHref = (p) => (p.link ? safeUrl(web(p.link)) : '');

/* ── accueil ── */
function project(p) {
  const list = shots(p).slice(0, 3);
  const box = h('a', { class: 'shot', href: projectHref(p), tabindex: '-1', 'aria-hidden': 'true' });
  list.forEach((it) => { const img = pic(it.src, ''); wideWhenLoaded(img, box, p); box.append(img); });
  const open = appHref(p) ? a('Ouvrir l’appli', appHref(p)) : canRun(p) ? a('Lancer la démo', projectHref(p, '&run=1#essayer')) : null;
  return h('article', { class: 'proj', id: p.id },
    list.length ? box : null,
    h('div', { class: 'ptext' },
      h('h3', null, h('a', { href: projectHref(p) }, p.title), p.kind ? h('span', null, p.kind) : null),
      p.desc ? h('p', null, p.desc) : null,
      h('p', { class: 'lks' }, open, a('Le projet en détail', projectHref(p)))));
}

const section = (id, title, ...kids) => h('section', { class: 'sec', id }, h('h2', null, title), h('div', { class: 'secin' }, ...kids));

/* coordonnées : [libellé, valeur affichée, lien] */
function contactRows(p) {
  const short = (u, re) => String(u || '').replace(re, '').replace(/\/$/, '');
  return [
    ['E-mail', p.email, p.email ? 'mailto:' + p.email : ''],
    ['Téléphone', p.phone, p.phone ? 'tel:' + p.phone.replace(/\s+/g, '') : ''],
    ['LinkedIn', short(p.linkedin, /^(https?:\/\/)?(www\.)?linkedin\.com\/(in\/)?/i), safeUrl(web(p.linkedin))],
    ['GitHub', short(p.github, /^(https?:\/\/)?(www\.)?github\.com\//i), safeUrl(web(p.github))]
  ].filter((r) => r[1] && r[2]);
}

export function homeView({ profile: p, projects }) {
  const show = { projets: true, apropos: true, contact: true, ...(p.sections || {}) };
  const starred = projects.filter((x) => x.featured);
  const main = starred.length ? starred : projects.slice(0, 3);
  const others = projects.filter((x) => !main.includes(x));
  const seeking = trimEnd(p.seeking);
  const role = trimEnd(p.role);
  const line = seeking ? (role ? role + ', je cherche ' : 'Je cherche ') + lower(seeking) + '.' : p.intro;

  const face = p.photo ? h('span', { class: 'avatar', 'aria-hidden': 'true' }) : null;
  if (face) fillAvatar(face, p);
  const paras = [line === p.intro ? '' : p.intro, ...String(p.bio || '').split(/\n{2,}/)].map((t) => String(t || '').trim()).filter(Boolean);
  const skills = (p.skills || []).filter((s) => s.name);

  return [
    h('header', { class: 'hero' },
      h('h1', null, p.headline || p.name),
      line ? h('p', null, whole(line)) : null,
      hasCv(p) ? h('p', { class: 'lks' }, cvLink(p, 'Voir mon CV', 'btn btn-primary')) : null),
    show.projets && main.length ? h('section', { class: 'work', id: 'projets', 'aria-label': 'Projets' }, main.map(project)) : null,
    show.projets && others.length ? section('autres', 'Autres projets', h('ul', { class: 'rows' }, others.map((x) => h('li', null, h('a', { href: projectHref(x) }, h('strong', null, x.title), h('span', null, trimEnd(x.kind || x.desc))))))) : null,
    show.apropos && (paras.length || skills.length) ? section('a-propos', 'À propos',
      face,
      paras.map((t) => h('p', { class: 'say' }, t)),
      skills.length ? h('dl', { class: 'skills' }, skills.map((s) => h('div', null, h('dt', null, s.name), h('dd', null, s.detail || '')))) : null) : null,
    show.contact ? section('contact', 'Contact',
      h('ul', { class: 'rows' }, [...contactRows(p).map(([l, v, u]) => h('li', null, a([h('strong', null, l), h('span', null, v)], u, ' '))), hasCv(p) ? h('li', null, cvLink(p, 'Mon CV en PDF', 'cv')) : null]),
      h('p', { class: 'lks' },
        h('button', { type: 'button', class: 'lk', 'data-act': 'share' }, 'Partager ce site'),
        h('button', { type: 'button', class: 'lk', 'data-act': 'qr', 'aria-expanded': 'false' }, 'Afficher le QR code')),
      h('p', { id: 'share-note', role: 'status', hidden: true }),
      h('div', { class: 'qr', id: 'qr', hidden: true, role: 'img', 'aria-label': 'QR code du portfolio' })) : null
  ].filter(Boolean);
}

/* ── page d'un projet ── */
function gallery(p) {
  const list = shots(p);
  if (!list.length) return null;
  const many = list.length > 1;
  const box = h('div', { class: 'gal' + (many ? ' many n' + Math.min(list.length, 4) : ''), tabindex: many ? '0' : null, role: many ? 'group' : null, 'aria-label': many ? 'Captures d’écran, à faire défiler' : null });
  list.forEach((it) => {
    const img = pic(it.src, p.title + (it.label ? ', écran ' + it.label : ', capture d’écran'));
    const fig = h('figure', null, h('span', { class: 'frame' }, img), it.caption && many ? h('figcaption', null, it.caption) : null);
    wideWhenLoaded(img, fig, p);
    box.append(fig);
  });
  return box;
}

// Chaque bloc « Titre » ouvre une partie : le titre à gauche, le texte à droite.
function parts(p) {
  const list = [];
  let cur = null;
  (p.blocks || []).forEach((b) => {
    if (b.type === 'screens' || b.type === 'divider') return;
    if (b.type === 'image' && (b.src === p.cover || b.src === p.cover2)) return;
    if (b.type === 'run') { cur = null; return; }
    if (b.type === 'title') { cur = { t: b.text, kids: [] }; list.push(cur); return; }
    if (!cur) { cur = { t: 'Le projet', kids: [] }; list.push(cur); }
    cur.kids.push(renderBlock(b, { project: p }));
  });
  const res = list.filter((x) => x.kids.length).map((x) => h('section', { class: 'sec' }, h('h2', null, x.t), h('div', { class: 'secin' }, ...x.kids)));
  if ((p.tags || []).length) res.push(h('section', { class: 'sec' }, h('h2', null, 'Fait avec'), h('div', { class: 'secin' }, h('p', null, andList(p.tags) + '.'))));
  return res;
}

export function projectView(p, next, runner) {
  const main = appHref(p) ? pill('Ouvrir l’appli', appHref(p)) : runner ? h('a', { class: 'btn btn-primary', href: '#essayer' }, 'Essayer ici') : null;
  const code = codeHref(p) ? (main ? a('Voir le code', codeHref(p)) : pill('Voir le code', codeHref(p))) : null;
  const note = p.note || p.role;
  return [
    h('header', { class: 'hero hero-p' },
      h('h1', null, p.title, p.kind ? h('span', null, p.kind) : null),
      p.desc ? h('p', null, p.desc) : null,
      main || code ? h('p', { class: 'lks' }, main, code) : null,
      p.demo ? h('p', { class: 'demo' }, whole('Pour essayer sans compte : ' + p.demo)) : null,
      note ? h('p', { class: 'demo' }, note) : null,
      badgeRow(p)),
    gallery(p),
    runner || null,
    h('div', { class: 'parts' }, parts(p)),
    next ? h('a', { class: 'next', href: projectHref(next) }, h('span', null, 'Projet suivant'), h('strong', null, next.title)) : null
  ].filter(Boolean);
}

export const missingView = () => [h('header', { class: 'hero hero-p' }, h('h1', null, 'Projet introuvable'), h('p', null, 'Ce projet n’existe pas ou n’est plus publié.'), h('p', { class: 'lks' }, pill('Voir les projets', 'index.html#projets')))];

/* ── actions (un seul écouteur pour toute la page : marche aussi sur le HTML déjà présent) ── */
const siteUrl = () => new URL('./', location.href).href;
const say = (t) => { const n = document.getElementById('share-note'); if (n) { n.textContent = t; n.hidden = false; } };
const loadScript = (src) => new Promise((res, rej) => {
  const el = document.createElement('script');
  el.src = src; el.onload = res; el.onerror = () => rej(new Error('Le QR code n’a pas pu se charger.'));
  document.head.append(el);
});

const ACTIONS = {
  async share() {
    const url = siteUrl();
    if (navigator.share) {
      try { await navigator.share({ title: document.title, url }); return; } catch (e) { if (e && e.name === 'AbortError') return; }
    }
    try { await navigator.clipboard.writeText(url); say('Lien copié : ' + url); } catch (e) { say('Voici le lien : ' + url); }
  },
  async qr(b) {
    const box = document.getElementById('qr');
    const open = box.hidden;
    if (open && !box.firstChild) {
      if (!window.qrcode) await loadScript('js/vendor/qrcode.js');
      const q = window.qrcode(0, 'M');
      q.addData(siteUrl());
      q.make();
      box.innerHTML = q.createSvgTag({ cellSize: 6, margin: 4, scalable: true });
    }
    box.hidden = !open;
    b.setAttribute('aria-expanded', String(open));
    b.textContent = open ? 'Masquer le QR code' : 'Afficher le QR code';
  }
};

export function bindActions() {
  document.addEventListener('click', (e) => {
    const cv = e.target.closest('[data-cv]');
    if (cv) { e.preventDefault(); openCv(cv); return; }
    const b = e.target.closest('[data-act]');
    if (b && ACTIONS[b.dataset.act]) Promise.resolve(ACTIONS[b.dataset.act](b)).catch((x) => fail(x, 'Action impossible'));
  });
}
