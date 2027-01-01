import './errors.js';
import { $ } from './dom.js';
import { fillChrome } from './common.js';
import { homeView, bindActions } from './cards.js';
import { startWallet, restoreWallet } from './wallet.js';
import { live } from './live.js';

let started = false;
function render(data, st) {
  if (st.same) return;
  fillChrome(data.profile);
  document.title = data.profile.name + ', ' + (data.profile.role || 'portfolio');
  if (!st.isStatic) $('#main').replaceChildren(...homeView(data));
  if (!started) { started = true; startWallet(); } else restoreWallet();
}

bindActions();
live(render, true);
