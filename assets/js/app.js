// App bootstrap: hash router, display modes, breadcrumbs, search.
import { h, clear } from './lib/dom.js';
import * as store from './lib/store.js';
import { core } from './lib/data.js';

const VIEWS = {
  '': () => import('./views/home.js'),
  essentials: () => import('./views/essentials.js'),
  resources: () => import('./views/resources.js'),
  lessons: () => import('./views/lessons.js'),
  lab: () => import('./views/lab.js'),
  plan: () => import('./views/plan.js'),
  tsection: () => import('./views/tsection.js'),
  about: () => import('./views/about.js'),
  search: () => import('./views/search.js'),
};
const MODES = ['instructor', 'projector', 'student'];
let data = null;

export function parseRoute(hash) {
  const raw = (hash || '').replace(/^#\/?/, '');
  const [path, qs] = raw.split('?');
  const parts = path.split('/').filter(Boolean).map(decodeURIComponent);
  const query = Object.fromEntries(new URLSearchParams(qs || ''));
  return { view: parts[0] || '', params: parts.slice(1), query };
}

export function currentMode() {
  return (store.get('prefs', {}) || {}).mode || 'instructor';
}

function applyMode(mode) {
  if (!MODES.includes(mode)) mode = 'instructor';
  document.body.classList.remove(...MODES.map(m => 'mode-' + m));
  document.body.classList.add('mode-' + mode);
  for (const b of document.querySelectorAll('.mode-switch button')) b.setAttribute('aria-pressed', String(b.dataset.mode === mode));
}

export function setMode(mode, rerender = true) {
  const prefs = store.get('prefs', {}) || {};
  prefs.mode = mode;
  store.set('prefs', prefs);
  applyMode(mode);
  if (rerender) route();
}

function crumbs(list) {
  const nav = document.getElementById('breadcrumbs');
  clear(nav);
  if (!list || !list.length) return;
  const ol = h('ol');
  const all = [['Home', '#/'], ...list];
  all.forEach(([label, href], i) => {
    ol.appendChild(h('li', null, i === all.length - 1 ? h('span', { 'aria-current': 'page' }, label) : h('a', { href }, label)));
  });
  nav.appendChild(ol);
}

function markNav(view) {
  for (const a of document.querySelectorAll('[data-nav]')) {
    if (a.dataset.nav === view) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  }
}

let routing = 0;
let firstRoute = true;
export async function route() {
  const token = ++routing;
  const r = parseRoute(location.hash);
  if (r.query.mode && MODES.includes(r.query.mode)) applyMode(r.query.mode);
  else applyMode(currentMode());
  const main = document.getElementById('main');
  const loader = VIEWS[r.view] || VIEWS[''];
  try {
    if (!data) data = await core();
    const mod = await loader();
    if (token !== routing) return;
    clear(main);
    markNav(r.view);
    const ctx = { ...r, data, crumbs, mode: document.body.classList.contains('mode-projector') ? 'projector' : document.body.classList.contains('mode-student') ? 'student' : 'instructor', setMode };
    await mod.render(main, ctx);
    const h1 = main.querySelector('h1');
    document.title = (h1 ? h1.textContent + ' — ' : '') + 'MATH 105 Instructor Course Studio';
    if (!firstRoute && !r.query.keepFocus) main.focus({ preventScroll: false });
    firstRoute = false;
    window.scrollTo(0, 0);
  } catch (e) {
    clear(main);
    main.appendChild(h('div', { class: 'notice bad', role: 'alert' }, h('h1', null, 'Something went wrong'), h('p', null, e.message || String(e)), h('p', null, h('a', { href: '#/' }, 'Return to the home page'))));
    console.error(e);
  }
}

function init() {
  for (const b of document.querySelectorAll('.mode-switch button')) b.addEventListener('click', () => setMode(b.dataset.mode));
  document.querySelector('.skip-link').addEventListener('click', e => { e.preventDefault(); document.getElementById('main').focus(); });
  document.getElementById('search-form').addEventListener('submit', e => {
    e.preventDefault();
    const q = document.getElementById('search-input').value.trim();
    if (q) location.hash = '#/search?q=' + encodeURIComponent(q);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && document.body.classList.contains('mode-projector') && !e.target.closest('input, textarea, select')) {
      const r = parseRoute(location.hash);
      if (r.query.mode === 'projector') {
        delete r.query.mode;
        const qs = new URLSearchParams(r.query).toString();
        location.hash = '#/' + [r.view, ...r.params].filter(Boolean).join('/') + (qs ? '?' + qs : '');
      }
      setMode('instructor');
    }
  });
  window.addEventListener('hashchange', route);
  core().then(d => { const v = document.getElementById('version'); if (v) v.textContent = 'Version ' + d.site.version; }).catch(() => {});
  route();
}

if (typeof document !== 'undefined') init();
