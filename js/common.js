// Ce qui est commun aux pages publiques.
import { initTheme } from './theme.js';
import { initials, $ } from './dom.js';
import { resolveSrc } from './media.js';
import { fail } from './errors.js';

// Remplit un rond avec la photo, ou avec les initiales si pas de photo.
export async function fillAvatar(el, profile) {
  el.textContent = initials(profile.name);
  if (!profile.photo) return;
  try {
    const url = await resolveSrc(profile.photo);
    if (url) {
      el.style.backgroundImage = 'url("' + url + '")';
      el.classList.add('has-photo');
      el.textContent = '';
    }
  } catch (e) {
    fail(e, 'Photo introuvable');
  }
}

export const projectHref = (p, extra = '') => 'projet.html?id=' + encodeURIComponent(p.id) + extra;

export function canRun(p) {
  return (p.mode === 'py' && !!p.code) || (p.mode === 'html' && !!p.html) || (p.mode === 'embed' && !!p.url);
}

const setText = (el, t) => { if (el && el.textContent !== t) el.textContent = t; };

export function fillChrome(profile) {
  initTheme(profile);
  setText($('#top-name'), profile.name || 'Portfolio');
  setText($('#footer-name'), '© ' + new Date().getFullYear() + ' ' + (profile.name || ''));
}
