// Affichage : l'accueil (un portefeuille de cartes) et le contenu d'un projet.
import { h, safeUrl } from './dom.js';
import { projectHref, canRun, fillAvatar } from './common.js';
import { loadImage, renderBlock } from './render.js';
import { resolveSrc } from './media.js';
import { fail } from './errors.js';
import { badgeRow } from './model.js';
import { toggleCard, closeCard } from './wallet.js';

const web = (u) => (u && !/^(https?:|m:|assets\/|\.\/)/i.test(u) ? 'https://' + u : u);
const out = (href) => (/^https?:/i.test(href) ? { target: '_blank', rel: 'noopener noreferrer' } : {});
export const btn = (label, href, kind = 'primary', extra = {}) => h('a', { class: 'btn btn-' + kind, href: href || undefined, ...out(href || ''), ...extra }, label);

export const hasCv = (p) => !!(p.cvUrl && (String(p.cvUrl).startsWith('m:') || safeUrl(web(p.cvUrl))));
// Le PDF peut venir de la base : il est récupéré au clic, pas avant (page plus légère).
export const cvBtn = (p, label, kind) => (String(p.cvUrl).startsWith('m:') ? btn(label, '#contact', kind, { 'data-cv': p.cvUrl }) : btn(label, safeUrl(web(p.cvUrl)), kind));

export async function openCv(a) {
  const label = a.textContent;
  a.textContent = 'Ouverture…';
  try {
    const data = await resolveSrc(a.dataset.cv);
    if (!data) throw new Error('Le CV n’est plus dans la base : renvoie-le depuis Admin → Profil.');
    const bytes = Uint8Array.from(atob(data.split(',')[1] || ''), (c) => c.charCodeAt(0));
    location.href = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }));
  } catch (e) { fail(e, 'CV indisponible'); }
  a.textContent = label;
}

/* ── couleurs : le texte s'adapte à la couleur de la carte ── */
const SPARE = ['#19d3dc', '#3ddc84', '#6248f0', '#ff8a5c', '#ff9ccf', '#c7f04a'];
const lum = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  const f = (v) => { const x = v / 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * f((n >> 16) & 255) + 0.7152 * f((n >> 8) & 255) + 0.0722 * f(n & 255);
};
export function tone(color) {
  const c = /^#[0-9a-f]{6}$/i.test(color || '') ? color : SPARE[0];
  const dark = lum(c) > 0.22;
  return { c, style: '--c:' + c + ';--ct:' + (dark ? '#08080c' : '#ffffff') + ';--ci:' + (dark ? '#ffffff' : '#08080c') };
}

// Chaque projet sans couleur choisie prend la première couleur encore libre : la même sur l'accueil et sur sa page.
export function paint(projects) {
  const used = new Set(projects.map((p) => String(p.color || '').toLowerCase()).filter(Boolean));
  const map = {};
  projects.forEach((p, i) => {
    map[p.id] = p.color || SPARE.find((c) => !used.has(c)) || SPARE[i % SPARE.length];
    used.add(map[p.id].toLowerCase());
  });
  return map;
}

/* ── contenu d'un projet : captures, phrase, boutons, puis les détails à déplier ── */
const pic = (src, alt, cls, lazy) => {
  const img = h('img', { class: cls || null, alt, decoding: 'async', loading: lazy ? 'lazy' : null });
  if (src.startsWith('m:')) loadImage(img, src); else img.src = safeUrl(src);
  return img;
};

function gallery(p) {
  const scr = (p.blocks || []).find((b) => b.type === 'screens');
  let items = scr ? (scr.items || []).filter((x) => x.src) : [];
  if (!items.length) items = [p.cover, p.cover2].filter(Boolean).map((src) => ({ src }));
  if (!items.length) return null;
  const box = h('div', { class: 'gal' + (items.length > 1 ? ' many' : ''), tabindex: items.length > 1 ? '0' : null, role: items.length > 1 ? 'group' : null, 'aria-label': items.length > 1 ? 'Captures d’écran, à faire défiler' : null });
  items.forEach((it) => {
    const img = pic(it.src, p.title + (it.label ? ', écran ' + it.label : ', capture d’écran'), '', true);
    const fig = h('figure', null, img);
    if (p.coverKind === 'wide') fig.classList.add('wide');
    else img.addEventListener('load', () => { if (img.naturalWidth > img.naturalHeight) fig.classList.add('wide'); });
    box.append(fig);
  });
  return box;
}

const row = (title, sub, ...kids) => h('details', null, h('summary', null, h('span', null, h('strong', null, title), sub ? h('span', null, sub) : null)), h('div', { class: 'in' }, ...kids));

// Chaque titre de la page du projet devient une ligne à déplier.
function details(p, live) {
  const out = [];
  let cur = null;
  (p.blocks || []).forEach((b) => {
    if (b.type === 'screens' || b.type === 'divider' || (b.type === 'run' && !live)) return;
    if (b.type === 'image' && (b.src === p.cover || b.src === p.cover2)) return;
    if (b.type === 'run') { cur = null; return; }
    if (b.type === 'title') { cur = { t: b.text, kids: [] }; out.push(cur); return; }
    if (!cur) { cur = { t: 'En détail', kids: [] }; out.push(cur); }
    cur.kids.push(renderBlock(b, { project: p }));
  });
  const list = out.filter((x) => x.kids.length).map((x) => row(x.t, '', ...x.kids));
  const tags = (p.tags || []).join(', ').replace(/, ([^,]*)$/, ' et $1');
  if (tags) list.push(h('p', { class: 'with' }, h('strong', null, 'Fait avec '), tags));
  return list.length ? h('div', { class: 'panel' }, list) : null;
}

const appBtn = (p) => (p.appUrl ? btn('Ouvrir l’appli', safeUrl(web(p.appUrl))) : canRun(p) ? btn('Lancer la démo', projectHref(p, '&run=1#essayer')) : null);

export function projectBody(p, live) {
  const main = live && canRun(p) && !p.appUrl ? h('a', { class: 'btn btn-primary', href: '#essayer' }, 'Essayer ici') : appBtn(p);
  const code = p.link ? btn('Voir le code', safeUrl(web(p.link)), main ? 'line' : 'primary') : null;
  return [
    gallery(p),
    p.desc ? h('p', { class: 'say' }, p.desc) : null,
    main || code ? h('div', { class: 'btns' }, main, code) : null,
    p.demo ? h('p', { class: 'demo' }, h('strong', null, 'Pour essayer sans compte'), h('br'), p.demo) : null,
    p.note || p.role ? h('p', null, p.note || p.role) : null,
    badgeRow(p),
    details(p, live)
  ].filter(Boolean);
}

/* coordonnées : [libellé, valeur affichée, lien] */
export function contactRows(p) {
  const short = (u, re) => String(u || '').replace(re, '').replace(/\/$/, '');
  return [
    ['E-mail', p.email, p.email ? 'mailto:' + p.email : ''],
    ['GitHub', short(p.github, /^(https?:\/\/)?(www\.)?github\.com\//i), safeUrl(web(p.github))],
    ['LinkedIn', short(p.linkedin, /^(https?:\/\/)?(www\.)?linkedin\.com\/(in\/)?/i), safeUrl(web(p.linkedin))],
    ['Téléphone', p.phone, p.phone ? 'tel:' + p.phone.replace(/\s+/g, '') : '']
  ].filter((r) => r[1]);
}

// un mot à trait d'union (« Île-de-France ») ne se coupe pas en fin de ligne
const whole = (t) => t.split(/(\s+)/).map((w) => (/\S-\S/.test(w) ? h('span', { class: 'nw' }, w) : w));

/* ── une carte du portefeuille ── */
function card({ id, color, title, sub, extra, thumb, cls, body }) {
  const t = tone(color);
  return h('section', { class: 'wcard ' + (cls || ''), id: 'c-' + id, 'data-card': id, style: t.style },
    h('button', { type: 'button', class: 'wtop', 'data-act': 'card', 'aria-expanded': 'false', 'aria-controls': 'b-' + id },
      h('span', { class: 'wname' }, h('strong', null, title), sub ? h('span', null, sub) : null, extra ? h('b', null, whole(extra)) : null),
      thumb ? h('span', { class: 'wthumb', 'aria-hidden': 'true' }, thumb) : null,
      h('span', { class: 'wclose', 'aria-hidden': 'true' }, 'Fermer')),
    h('div', { class: 'wbody', id: 'b-' + id, hidden: true }, body));
}

export function homeView({ profile: p, projects }) {
  const show = { projets: true, apropos: true, contact: true, ...(p.sections || {}) };
  const rows = contactRows(p);
  const cv = hasCv(p);
  const top = projects.filter((x) => x.featured);
  const featured = top.length ? top : projects.slice(0, 3);
  const others = projects.filter((x) => !featured.includes(x));
  const seeking = String(p.seeking || '').trim().replace(/[.\s]+$/, '');
  const cards = [];

  // 1. moi
  const face = p.photo ? h('span', { class: 'avatar avatar-m', 'aria-hidden': 'true' }) : null;
  if (face) fillAvatar(face, p);
  const paras = String(p.bio || '').split(/\n{2,}/).map((t) => t.trim()).filter(Boolean);
  const skills = (p.skills || []).filter((s) => s.name);
  cards.push(card({
    id: 'moi', cls: 'me', color: '#2350e8', title: p.name, sub: p.role, thumb: h('i', { class: 'chip-gold' }),
    extra: seeking ? 'Je cherche ' + seeking.charAt(0).toLowerCase() + seeking.slice(1) : '',
    body: [
      p.intro ? h('p', { class: 'say' }, p.intro) : null,
      show.apropos && (paras.length || face) ? h('div', { class: 'panel pad' }, face, paras.map((t, i) => h('p', { class: i ? null : 'big' }, t))) : null,
      show.apropos && skills.length ? h('div', { class: 'panel' }, skills.map((s) => h('p', { class: 'skill' }, h('strong', null, s.name), h('span', null, s.detail || '')))) : null,
      cv ? h('div', { class: 'btns' }, cvBtn(p, 'Voir mon CV', 'primary')) : null
    ]
  }));

  // 2. une carte par projet mis en avant
  if (show.projets) {
    const colors = paint(projects);
    featured.forEach((x) => cards.push(card({ id: x.id, color: colors[x.id], title: x.title, sub: x.kind || '', thumb: x.cover ? pic(x.cover, '', x.coverKind === 'wide' ? 'wide' : '') : null, body: projectBody(x) })));
    if (others.length) {
      cards.push(card({
        id: 'autres', color: '#ececf1', title: 'Mes autres projets', sub: others.slice(0, 3).map((x) => x.title).join(', '),
        body: h('div', { class: 'panel' }, others.map((x) => row(x.title, x.kind || '', h('p', null, x.desc), h('div', { class: 'btns' }, appBtn(x), btn('Voir le projet', projectHref(x), appBtn(x) ? 'line' : 'primary')))))
      }));
    }
  }

  // 3. contact
  if (show.contact) {
    const names = { 'E-mail': 'Écrire un e-mail', Téléphone: 'M’appeler', GitHub: 'Mon GitHub', LinkedIn: 'Mon LinkedIn' };
    const list = rows.filter((r) => r[2]).map((r) => [names[r[0]], r[2]]);
    const btns = list.map(([l, href], i) => btn(l, href, i ? 'line' : 'primary'));
    if (cv) btns.splice(1, 0, cvBtn(p, 'Mon CV', btns.length ? 'line' : 'primary'));
    cards.push(card({
      id: 'contact', cls: 'last', color: '#ffc94a', title: 'Me contacter', sub: [...rows.filter((r) => r[2]).map((r) => r[0]), cv ? 'CV' : ''].filter(Boolean).join(', '),
      body: [
        h('div', { class: 'stripe' }),
        h('div', { class: 'sign-row' }, h('span', { class: 'sign' }, p.name), p.cardCode ? h('span', { class: 'cvv' }, p.cardCode) : null),
        h('div', { class: 'btns col' }, btns),
        h('div', { class: 'share' },
          h('button', { type: 'button', class: 'txt', 'data-act': 'share' }, 'Partager ce portfolio'),
          h('button', { type: 'button', class: 'txt', 'data-act': 'qr', 'aria-expanded': 'false' }, 'Afficher le QR code')),
        h('p', { id: 'share-note', role: 'status', hidden: true }),
        h('div', { class: 'qr', id: 'qr', hidden: true, role: 'img', 'aria-label': 'QR code du portfolio' })
      ]
    }));
  }

  // position de chaque carte dans la pile (fermée)
  const ME = 184; const STEP = 92; const LAST = 150;
  let y = 0;
  cards.forEach((c, i) => {
    c.style.setProperty('--y', y + 'px');
    const vis = i === cards.length - 1 ? LAST : i === 0 ? ME : STEP;
    c.style.setProperty('--vis', vis + (i === cards.length - 1 ? 0 : 34) + 'px');
    y += vis;
  });

  return [
    h('header', { class: 'intro' }, h('h1', null, p.headline || p.name), p.intro ? h('p', { class: 'lead' }, p.intro) : null, h('p', { class: 'hint' }, 'Touche une carte pour l’ouvrir')),
    h('div', { class: 'wallet', id: 'wallet', style: 'height:' + y + 'px' }, cards, h('button', { type: 'button', class: 'wpeek', 'data-act': 'close', hidden: true }, 'Toutes les cartes'))
  ];
}

/* ── actions (un seul écouteur pour toute la page : marche aussi sur le HTML déjà présent) ── */
const siteUrl = () => new URL('./', location.href).href;
const say = (t) => { const n = document.getElementById('share-note'); if (n) { n.textContent = t; n.hidden = false; } };
const loadScript = (src) => new Promise((res, rej) => {
  const el = document.createElement('script');
  el.src = src; el.onload = res; el.onerror = () => rej(new Error('Le QR code n’a pas pu se charger.'));
  document.head.append(el);
});

const ACTIONS = {
  card: (b) => toggleCard(b.closest('.wcard').dataset.card),
  close: () => closeCard(),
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
