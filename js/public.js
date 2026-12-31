// Lecture seule, pour les visiteurs : on interroge Firestore directement, sans charger
// la bibliothèque Firebase (environ 400 Ko). C'est ce qui rend le site rapide sur téléphone.
import { configured, firebaseConfig } from './firebase-config.js';
import { DEFAULT_PROFILE, DEFAULT_CATEGORIES, DEFAULT_PROJECTS } from './defaults.js';
import { upgradeProfile, upgradeProjects } from './legacy.js';

const BASE = 'https://firestore.googleapis.com/v1/projects/' + firebaseConfig.projectId + '/databases/(default)/documents';
const KEY = '?key=' + encodeURIComponent(firebaseConfig.apiKey);
const SNAP = 'pf:snap3';

function decode(x) {
  if (!x) return null;
  if ('mapValue' in x) return fields(x.mapValue.fields);
  if ('arrayValue' in x) return (x.arrayValue.values || []).map(decode);
  if ('integerValue' in x) return Number(x.integerValue);
  if ('nullValue' in x) return null;
  return Object.values(x)[0];
}
const fields = (f) => Object.fromEntries(Object.entries(f || {}).map(([k, v]) => [k, decode(v)]));

async function call(path, body) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 12000);
  try {
    const r = await fetch(BASE + path + KEY, { signal: ctrl.signal, ...(body ? { method: 'POST', body: JSON.stringify(body) } : {}) });
    if (r.status === 404) return null;
    if (!r.ok) throw Object.assign(new Error('La base a répondu ' + r.status + '.'), { code: r.status === 403 ? 'permission-denied' : 'unavailable' });
    return await r.json();
  } catch (e) {
    if (e.name === 'AbortError' || e instanceof TypeError) throw Object.assign(new Error('La base n’a pas répondu.'), { code: 'unavailable' });
    throw e;
  } finally { clearTimeout(t); }
}

const byOrder = (a, b) => (a.order ?? 0) - (b.order ?? 0) || (a.createdAt ?? 0) - (b.createdAt ?? 0);
const shape = (profile, cats, projects) => ({ profile: upgradeProfile(profile), cats: cats.slice().sort(byOrder), projects: upgradeProjects(projects).filter((p) => p.visible).sort(byOrder) });

// 1) ce qu'on peut montrer tout de suite : la dernière visite, sinon le contenu livré avec le site
export function instantData() {
  if (configured) {
    try {
      const s = JSON.parse(localStorage.getItem(SNAP) || 'null');
      if (s && s.profile && Array.isArray(s.projects)) return s;
    } catch (e) { /* stockage bloqué : on prend le contenu livré */ }
  }
  return shape(DEFAULT_PROFILE, DEFAULT_CATEGORIES, DEFAULT_PROJECTS);
}

// 2) la version à jour, depuis la base
export async function freshData() {
  if (!configured) {
    const { getStore } = await import('./store.js');
    const s = await getStore();
    const [p, c, l] = await Promise.all([s.getProfile(), s.listCategories(), s.listProjects({ all: false })]);
    return shape(p, c, l);
  }
  const [p, c, l] = await Promise.all([
    call('/site/profile'),
    call('/categories'),
    call(':runQuery', { structuredQuery: { from: [{ collectionId: 'projects' }], where: { fieldFilter: { field: { fieldPath: 'visible' }, op: 'EQUAL', value: { booleanValue: true } } } } })
  ]);
  const doc = (d) => ({ id: d.name.split('/').pop(), ...fields(d.fields) });
  const data = shape(p ? fields(p.fields) : {}, ((c && c.documents) || []).map(doc), (l || []).filter((x) => x.document).map((x) => doc(x.document)));
  try { localStorage.setItem(SNAP, JSON.stringify(data)); } catch (e) { /* trop gros ou bloqué : tant pis */ }
  return data;
}

export async function publicMedia(id) {
  if (!configured) return (await (await import('./store.js')).getStore()).getMedia(id);
  const d = await call('/media/' + encodeURIComponent(id));
  return d ? fields(d.fields).data || '' : '';
}
