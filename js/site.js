import './errors.js';
import { $ } from './dom.js';
import { fillChrome, bindChrome } from './common.js';
import { homeView, bindActions } from './cards.js';
import { live } from './live.js';

let spy = null;
// la barre du bas suit la section affichée
function watchSections() {
  if (spy) spy.disconnect();
  const tabs = [...document.querySelectorAll('.tabbar a')];
  const set = (id) => tabs.forEach((a) => { const on = a.dataset.tab === id; a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
  spy = new IntersectionObserver((list) => { list.forEach((x) => { if (x.isIntersecting) set(x.target.id); }); }, { rootMargin: '-45% 0px -50% 0px' });
  ['accueil', 'projets', 'contact'].forEach((id) => { const s = document.getElementById(id); if (s) spy.observe(s); });
}

function render(data, st) {
  if (st.same) return;
  fillChrome(data.profile);
  document.title = data.profile.name + ', ' + (data.profile.role || 'portfolio');
  if (!st.isStatic) $('#main').replaceChildren(...homeView(data));
  const s = { projets: true, apropos: true, contact: true, ...(data.profile.sections || {}) };
  document.querySelectorAll('[data-sec]').forEach((a) => { a.hidden = s[a.dataset.sec] === false; });
  watchSections();
  if (location.hash.length > 1 && !st.first) { const t = document.getElementById(location.hash.slice(1)); if (t && scrollY < 40) t.scrollIntoView(); }
}

bindChrome();
bindActions();
live(render, true);
