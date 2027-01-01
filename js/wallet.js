// Le portefeuille : toucher une carte la fait monter en plein écran, les autres se rangent en bas.
// Le bouton Retour du téléphone referme la carte, et chaque carte a son adresse (#docline, #contact…).
const root = document.documentElement;
const GAP = 8; // marge autour de la carte ouverte
const PEEK = 72; // hauteur des cartes rangées en bas
let openId = null;
let timer = 0;

const wallet = () => document.getElementById('wallet');
const cards = () => [...document.querySelectorAll('#wallet .wcard')];
const byId = (id) => cards().find((c) => c.dataset.card === id);

// place les cartes par rapport à l'écran
function place() {
  const w = wallet();
  if (!w || !openId) return;
  const top = w.getBoundingClientRect().top;
  const H = window.innerHeight;
  const all = cards();
  const rest = all.filter((c) => c.dataset.card !== openId);
  const step = Math.min(9, 40 / Math.max(1, rest.length - 1));
  const base = H - PEEK - top;
  rest.forEach((c, k) => c.style.setProperty('--o', base + k * step + 'px'));
  const me = byId(openId);
  me.style.setProperty('--o', GAP - top + 'px');
  me.style.setProperty('--h', H - PEEK - GAP * 2 + 'px');
  const last = rest[rest.length - 1];
  const peek = w.querySelector('.wpeek');
  if (peek && last) { peek.style.cssText = last.getAttribute('style').match(/--ct:[^;]+/)[0]; }
}

function show(id) {
  const me = byId(id);
  if (!me || openId === id) return;
  clearTimeout(timer);
  if (openId) hideBody(byId(openId));
  openId = id;
  const body = me.querySelector('.wbody');
  body.hidden = false;
  body.scrollTop = 0;
  cards().forEach((c) => {
    const on = c === me;
    c.classList.toggle('is-open', on);
    const b = c.querySelector('.wtop');
    b.setAttribute('aria-expanded', String(on));
    b.tabIndex = on ? 0 : -1;
  });
  place();
  root.classList.add('card-open');
  wallet().querySelector('.wpeek').hidden = false;
}

function hideBody(c) { if (c) { c.querySelector('.wbody').hidden = true; c.classList.remove('is-open'); } }

function hide() {
  if (!openId) return;
  const me = byId(openId);
  openId = null;
  root.classList.remove('card-open');
  root.classList.add('card-closing');
  const w = wallet();
  if (w) w.querySelector('.wpeek').hidden = true;
  cards().forEach((c) => { const b = c.querySelector('.wtop'); b.setAttribute('aria-expanded', 'false'); b.tabIndex = 0; });
  // la carte garde sa taille le temps de redescendre
  clearTimeout(timer);
  timer = setTimeout(() => { hideBody(me); root.classList.remove('card-closing'); }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 480);
  if (me) { me.classList.add('going'); setTimeout(() => me.classList.remove('going'), 480); me.querySelector('.wtop').focus({ preventScroll: true }); }
}

export function toggleCard(id) {
  if (openId === id) { closeCard(); return; }
  const was = openId;
  show(id);
  if (was) history.replaceState({ card: id }, '', '#' + id);
  else history.pushState({ card: id }, '', '#' + id);
}

export function closeCard() {
  if (!openId) return;
  if (history.state && history.state.card) history.back(); // déclenche popstate, qui referme
  else { history.replaceState(null, '', location.pathname + location.search); hide(); }
}

// ouvre la carte demandée par l'adresse (lien direct, bouton Retour)
function sync() {
  const id = decodeURIComponent(location.hash.slice(1));
  if (id && byId(id)) show(id); else hide();
}

export function startWallet() {
  window.addEventListener('popstate', sync);
  window.addEventListener('hashchange', sync);
  window.addEventListener('resize', place);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeCard(); });
  sync();
}

// après un nouvel affichage (le contenu a changé dans la base) : on rouvre la même carte
export function restoreWallet() {
  const id = openId;
  openId = null;
  root.classList.remove('card-open');
  if (id && byId(id)) show(id);
}
