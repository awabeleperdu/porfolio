import { h } from './dom.js';

export const THEMES = {
  ciel: { name: 'Ciel', desc: 'Le thème du site : clair, très lisible, avec un bouton jour/nuit pour les visiteurs.', bg: '#dde9f5', a: '#0a1b3d' },
  'ciel-nuit': { name: 'Ciel, la nuit', desc: 'Le même, en bleu nuit par défaut. Le bouton jour/nuit reste.', bg: '#0c1a38', a: '#ffc94a' },
  nuit: { name: 'Nuit', desc: 'Sombre, bleu électrique, pensé pour le téléphone.', bg: '#0b0d12', a: '#6c8dff' },
  pro: { name: 'Pro', desc: 'Clair, sobre et professionnel. Bleu profond, ombres douces.', bg: '#f6f5f1', a: '#1d4ed8' },
  minuit: { name: 'Minuit', desc: 'Sombre et net, accent menthe.', bg: '#09090b', a: '#5eead4' },
  studio: { name: 'Studio', desc: 'Papier crème et serif éditorial, façon magazine.', bg: '#f4efe6', a: '#c2410c' },
  verre: { name: 'Verre', desc: 'Panneaux de verre flou sur un fond de lumières.', bg: '#0b1020', a: '#7dd3fc' },
  brut: { name: 'Brut', desc: 'Jaune, bordures épaisses, ombres dures.', bg: '#ffe14d', a: '#ff6fa5' },
  neon: { name: 'Néon', desc: 'Nuit violette, grille et lueurs fuchsia.', bg: '#07040f', a: '#e879f9' }
};
const DAY = 'ciel';
const NIGHT = 'ciel-nuit';
const paired = (k) => k === DAY || k === NIGHT;

// Les anciens thèmes utilisent des polices Google : on ne les charge que s'ils servent.
function loadOldFonts() {
  if (document.getElementById('old-fonts') || document.querySelector('link[href*="family=Inter"]')) return;
  document.head.append(h('link', { id: 'old-fonts', rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Instrument+Serif:ital@0;1&family=Space+Grotesk:wght@500;700&family=JetBrains+Mono:wght@400;500&display=swap' }));
}

export function applyTheme(key, el = document.documentElement) {
  const k = THEMES[key] ? key : DAY;
  if (!paired(k)) loadOldFonts();
  if (el.getAttribute('data-theme') !== k) el.setAttribute('data-theme', k);
  if (el === document.documentElement) {
    const m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute('content', { [DAY]: '#0a1b3d', [NIGHT]: '#070e22' }[k] || THEMES[k].bg);
  }
  return k;
}

// Thème du site = celui choisi dans l'admin ; avec « Ciel », le visiteur peut passer en jour ou en nuit.
export function initTheme(profile) {
  let key = THEMES[profile.theme] ? profile.theme : DAY;
  if (paired(key) && profile.visitorThemes !== false) {
    try {
      const v = localStorage.getItem('pf:mode');
      if (v) key = v === 'nuit' ? NIGHT : DAY;
    } catch (e) { /* stockage bloqué : on garde le thème du site */ }
  }
  return applyTheme(key);
}

export const canToggle = (profile) => profile.visitorThemes !== false && paired(document.documentElement.getAttribute('data-theme'));

export function toggleMode() {
  const night = document.documentElement.getAttribute('data-theme') !== NIGHT;
  applyTheme(night ? NIGHT : DAY);
  try { localStorage.setItem('pf:mode', night ? 'nuit' : 'jour'); } catch (e) { /* le choix ne sera pas retenu */ }
  return night;
}

export function themeDot(key, on) {
  const t = THEMES[key];
  return h('span', { class: 'tdot' + (on ? ' on' : ''), style: { background: 'linear-gradient(135deg, ' + t.bg + ' 50%, ' + t.a + ' 50%)' } });
}

// Pastilles de choix de thème (aperçu dans l'éditeur). onPick(key) est appelé au clic.
export function themePicker(container, current, onPick) {
  container.replaceChildren();
  Object.keys(THEMES).forEach((k) => {
    const b = h('button', { type: 'button', class: 'tbtn', 'aria-pressed': String(k === current), 'aria-label': 'Thème ' + THEMES[k].name, title: THEMES[k].name }, themeDot(k, k === current));
    b.addEventListener('click', () => {
      onPick(k);
      themePicker(container, k, onPick);
    });
    container.append(b);
  });
}
