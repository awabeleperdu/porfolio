import './errors.js';
import { $ } from './dom.js';
import { fillChrome } from './common.js';
import { homeView, bindActions } from './view.js';
import { live } from './live.js';

// Lien direct vers une partie (#contact, #docline…) : on y va une fois la page remplie.
function goToHash() {
  const id = decodeURIComponent(location.hash.slice(1));
  const el = id && document.getElementById(id);
  if (el) el.scrollIntoView({ block: 'start', behavior: 'instant' });
}

function render(data, st) {
  if (st.same) return;
  fillChrome(data.profile);
  document.title = data.profile.name + ', ' + (data.profile.role || 'portfolio');
  if (st.isStatic) return;
  $('#main').replaceChildren(...homeView(data));
  if (st.first) goToHash();
}

bindActions();
live(render, true);
