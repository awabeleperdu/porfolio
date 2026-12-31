// Morceaux d'affichage partagés par l'accueil et la page projet.
import { h, safeUrl } from './dom.js';
import { projectHref, canRun, fillAvatar } from './common.js';
import { loadImage } from './render.js';
import { resolveSrc } from './media.js';
import { fail } from './errors.js';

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

/* captures d'un projet : une ou deux images posées dans un panneau */
export function shots(p, eager) {
  const list = [p.cover, p.cover2].filter(Boolean);
  if (!list.length) return null;
  const box = h('div', { class: 'shots' + (p.coverKind === 'wide' ? ' wide' : '') + (list.length > 1 ? ' two' : '') });
  list.forEach((src) => {
    const img = h('img', { alt: p.title + ', capture d’écran', loading: eager ? 'eager' : 'lazy', decoding: 'async' });
    if (!p.coverKind) img.addEventListener('load', () => { if (img.naturalWidth > img.naturalHeight) box.classList.add('wide'); });
    if (src.startsWith('m:')) loadImage(img, src); else img.src = safeUrl(src);
    box.append(img);
  });
  return box;
}

/* un projet mis en avant : une carte, avec dans l'ordre son nom, ce que c'est, l'image, les boutons */
export function projectRow(p, i) {
  const main = p.appUrl ? btn('Ouvrir l’appli', safeUrl(web(p.appUrl))) : canRun(p) ? btn('Lancer la démo', projectHref(p, '&run=1#essayer')) : null;
  return h('article', { class: 'proj' },
    h('header', null, h('h3', null, h('a', { href: projectHref(p) }, p.title)), p.kind ? h('p', { class: 'kind' }, p.kind) : null),
    shots(p, i === 0),
    h('div', { class: 'proj-text' },
      h('p', null, p.desc),
      p.note || p.role ? h('p', { class: 'small' }, p.note || p.role) : null,
      h('div', { class: 'btns' }, main, btn('En savoir plus', projectHref(p), main ? 'line' : 'primary'))));
}

/* les autres projets, en liste */
export const otherRow = (p) => h('a', { class: 'other', href: projectHref(p) }, h('strong', null, p.title), h('span', null, p.desc));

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

/* la carte qui se retourne */
export function flipCard(p) {
  const rows = contactRows(p);
  return h('div', { class: 'flip-card' },
    h('div', { class: 'flip-inner' },
      h('div', { class: 'face front' },
        h('span', { class: 'chip-gold', 'aria-hidden': 'true' }),
        h('div', null, h('div', { class: 'card-name' }, p.name), h('div', { class: 'card-sub' }, p.role || ''))),
      h('div', { class: 'face back', inert: true },
        h('div', { class: 'stripe' }),
        h('div', { class: 'sign-row' }, h('span', { class: 'sign' }, p.name), p.cardCode ? h('span', { class: 'cvv' }, p.cardCode) : null),
        h('div', { class: 'back-rows' }, rows.map(([l, v, href]) => h('div', { class: 'back-row' }, h('span', null, l), href ? h('a', { href, ...out(href) }, v) : h('span', null, v)))))),
    h('button', { type: 'button', class: 'flip-hit', 'data-act': 'flip', 'aria-label': 'Retourner la carte' }));
}

export function homeView({ profile: p, projects, cats }) {
  const show = { projets: true, apropos: true, contact: true, ...(p.sections || {}) };
  const rows = contactRows(p);
  const mail = rows.find((r) => r[0] === 'E-mail');
  const git = rows.find((r) => r[0] === 'GitHub');
  const cv = hasCv(p);

  const top = projects.filter((x) => x.featured);
  const featured = top.length ? top : projects.slice(0, 3);
  const others = projects.filter((x) => !featured.includes(x));

  // chaque zone a sa couleur de fond et son grand titre
  const zone = (cls, id, title, sub, ...kids) => h('section', { class: 'zone ' + cls, id }, h('div', { class: 'wrap' }, title ? h('div', { class: 'zone-head' }, h('h2', null, title), sub ? h('p', null, sub) : null) : null, ...kids));

  const seeking = String(p.seeking || '').trim().replace(/[.\s]+$/, '');
  const hero = zone('z-ink hero', 'accueil', '', '',
    h('h1', null, p.headline || p.name),
    p.intro ? h('p', { class: 'lead' }, p.intro) : null,
    seeking ? h('p', { class: 'seek' }, 'Je cherche ' + seeking.charAt(0).toLowerCase() + seeking.slice(1) + '.') : null,
    h('div', { class: 'btns' },
      mail ? btn('M’écrire', mail[2]) : btn('Voir mes projets', '#projets'),
      cv ? cvBtn(p, 'Voir mon CV', 'line') : mail ? btn('Voir mes projets', '#projets', 'line') : git ? btn('Mon GitHub', git[2], 'line') : null));

  let autres = null;
  if (others.length) {
    const used = (cats || []).filter((c) => others.some((x) => x.categoryId === c.id));
    const list = h('div', { class: 'others' }, others.map((x) => { const r = otherRow(x); r.dataset.cat = x.categoryId || ''; return r; }));
    const chips = others.length > 6 && used.length > 1 ? h('div', { class: 'chips', role: 'group', 'aria-label': 'Filtrer' }, [{ id: '', label: 'Tout' }, ...used].map((c, i) => h('button', { type: 'button', class: 'chip', 'data-act': 'filter', 'data-cat': c.id, 'aria-pressed': String(i === 0) }, c.label))) : null;
    autres = h('div', { class: 'more' }, h('h3', null, 'J’ai aussi fait'), chips, list);
  }
  const projets = show.projets && projects.length
    ? zone('z-soft', 'projets', 'Mes projets', featured.some((x) => x.appUrl) ? 'Ils sont en ligne : ouvre-les pour essayer.' : '', h('div', { class: 'projs' }, featured.map(projectRow)), autres) : null;

  const face = p.photo ? h('span', { class: 'avatar avatar-m', 'aria-hidden': 'true' }) : null;
  if (face) fillAvatar(face, p);
  const skills = (p.skills || []).filter((s) => s.name);
  const travail = show.apropos ? zone('z-plain', 'travail', 'Comment je travaille', '', h('div', { class: 'work' },
    h('div', { class: 'paras' }, face, String(p.bio || '').split(/\n{2,}/).filter((t) => t.trim()).map((t) => h('p', null, t.trim()))),
    skills.length ? h('div', { class: 'tools' }, h('h3', null, 'Ce que j’utilise'), h('dl', { class: 'skills' }, skills.map((s) => h('div', null, h('dt', null, s.name), h('dd', null, s.detail || ''))))) : null)) : null;

  const contact = show.contact ? zone('z-ink', 'contact', 'Me contacter', '', h('div', { class: 'contact' },
    h('div', { class: 'contact-card' }, flipCard(p), h('p', { class: 'small' }, 'Touche la carte pour la retourner')),
    h('div', { class: 'contact-side' },
      h('div', { class: 'btns col' },
        mail ? btn('Écrire un e-mail', mail[2]) : null,
        rows.filter((r) => r !== mail && r[2]).map((r, i) => btn({ Téléphone: 'M’appeler', GitHub: 'Mon GitHub', LinkedIn: 'Mon LinkedIn' }[r[0]] || r[0], r[2], !mail && i === 0 ? 'primary' : 'line')),
        cv ? cvBtn(p, 'Mon CV', 'line') : null),
      h('div', { class: 'share' },
        h('button', { type: 'button', class: 'txt', 'data-act': 'share' }, 'Partager ce portfolio'),
        h('button', { type: 'button', class: 'txt', 'data-act': 'qr', 'aria-expanded': 'false' }, 'Afficher le QR code')),
      h('p', { class: 'small', id: 'share-note', role: 'status', hidden: true }),
      h('div', { class: 'qr', id: 'qr', hidden: true, role: 'img', 'aria-label': 'QR code du portfolio' })))) : null;

  return [hero, projets, travail, contact].filter(Boolean);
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
  flip(b) {
    const card = b.closest('.flip-card');
    const on = card.classList.toggle('flipped');
    card.querySelector('.front').inert = on;
    card.querySelector('.back').inert = !on;
  },
  filter(b) {
    b.parentElement.querySelectorAll('.chip').forEach((c) => c.setAttribute('aria-pressed', String(c === b)));
    b.closest('.more').querySelectorAll('.other').forEach((o) => { o.hidden = !!b.dataset.cat && o.dataset.cat !== b.dataset.cat; });
  },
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
