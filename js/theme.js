import { h } from './dom.js';

// Deux thèmes sobres. Un ancien choix (Brut, Néon…) enregistré dans la base retombe sur Noir.
export const THEMES = {
  noir: { name: 'Noir', desc: 'Fond noir, texte blanc. Les captures des projets apportent la couleur.', bg: '#000000', a: '#f5f5f7' },
  blanc: { name: 'Blanc', desc: 'Le même site, sur fond blanc.', bg: '#ffffff', a: '#111113' }
};
const BASE = 'noir';
export const themeKey = (key) => (THEMES[key] ? key : BASE);

export function applyTheme(key, el = document.documentElement) {
  const k = themeKey(key);
  if (el.getAttribute('data-theme') !== k) el.setAttribute('data-theme', k);
  if (el === document.documentElement) {
    const m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute('content', THEMES[k].bg);
  }
  return k;
}

export const initTheme = (profile) => applyTheme(profile.theme);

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
