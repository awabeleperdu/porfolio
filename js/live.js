// Affiche tout de suite ce qu'on a (contenu livré ou dernière visite), puis met à jour
// depuis la base, et ne redessine que si quelque chose a vraiment changé.
import { instantData, freshData } from './public.js';
import { explain } from './errors.js';
import { $ } from './dom.js';

const sorted = (v) => (Array.isArray(v) ? v.map(sorted) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).filter((k) => k !== 'v').sort().map((k) => [k, sorted(v[k])])) : v);
// empreinte courte d'un contenu, indépendante de l'ordre des clés
function sig(d) {
  const t = JSON.stringify(sorted(d));
  let a = 5381; let b = 52711;
  for (let i = 0; i < t.length; i++) { const c = t.charCodeAt(i); a = (a * 33) ^ c; b = (b * 33) ^ c; }
  return t.length + '-' + (a >>> 0).toString(36) + (b >>> 0).toString(36);
}

export async function live(render, isStatic) {
  let cur = instantData();
  render(cur, { first: true, isStatic: isStatic && sig(cur) === $('#main').dataset.sig });
  try {
    const next = await freshData();
    if (sig(next) !== sig(cur)) { cur = next; render(cur, { first: false, isStatic: false }); }
    else render(cur, { same: true });
  } catch (e) {
    // Le visiteur garde un site complet ; toi, tu vois pourquoi il n'est pas à jour.
    console.error(e);
    const n = $('#base-note');
    if (n) { n.textContent = 'Version enregistrée affichée. ' + explain(e).message; n.hidden = false; }
    render(cur, { same: true });
  }
}
export { sig };
