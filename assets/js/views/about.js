import { h, button, download, add } from '../lib/dom.js';
import * as store from '../lib/store.js';

export async function render(main, ctx) {
  const sub = ctx.params[0] || '';
  ctx.crumbs(sub === 'data' ? [['About', '#/about'], ['Data on this device', '']] : [['About', '']]);
  if (sub === 'data') return dataPage(main);
  add(main, h('h1', null, 'About this site'),
    h('p', null, `${ctx.data.site.name}, version ${ctx.data.site.version}. A planning and teaching aid for Math 105, 105E, and 105T instructors at ${ctx.data.site.institution}. It is not a course shell, a gradebook, or a student platform.`),
    h('h2', null, 'This site is public'),
    h('p', null, 'Everything in this app can be read by anyone with its address. Instructor, Projector, and Student modes change what is shown, not who can see it. Answer keys, quizzes, exams, and other restricted course files are only on the instructor-only Blackboard page.'),
    h('h2', null, 'Privacy'),
    h('ul', null,
      h('li', null, 'This site does not collect or send any information. It has no analytics, cookies, or third-party requests.'),
      h('li', null, 'Anything you save (preferences, semester plans, T-hour plans, private notes) stays in this browser on this device. You can export or clear it at any time.'),
      h('li', null, 'Do not enter student information anywhere in this app.'),
      h('li', null, 'Questions about data classification, FERPA, or records retention go to the Center for AI or IT Security.')),
    h('h2', null, 'Accessibility'),
    h('p', null, 'The site aims to meet WCAG 2.2 Level AA: every graph has a table view and a text summary, every drag action has a keyboard or button alternative, color is never the only cue, and motion never starts by itself. Some archive files are scanned or handwritten; they are marked "image-only" with an accessible alternative named. To report a barrier, contact the Math 105 coordinator through the instructor Blackboard page.'),
    h('h2', null, 'Licenses and sources'),
    h('ul', null,
      h('li', null, 'App code: MIT License. App-original content: Creative Commons Attribution 4.0 (CC BY 4.0).'),
      h('li', null, 'Math in Society by David Lippman and Contemporary Mathematics from OpenStax are linked, not copied; see each publisher\'s page for its license.'),
      h('li', null, 'Learning outcomes are reproduced from the Bridgewater State University Math 105 outcome documents.')),
    h('h2', null, 'Contact'), h('p', null, ctx.data.site.contact));
}

function dataPage(main) {
  const list = h('ul');
  const refresh = () => {
    while (list.firstChild) list.removeChild(list.firstChild);
    const ks = store.keys();
    if (!ks.length) list.appendChild(h('li', null, 'Nothing is saved on this device.'));
    for (const k of ks) list.appendChild(h('li', null, k));
  };
  refresh();
  const file = h('input', { type: 'file', accept: 'application/json,.json', id: 'import-file' });
  const status = h('p', { role: 'status' });
  file.addEventListener('change', async () => {
    const f = file.files[0];
    if (!f) return;
    try {
      const n = store.importAll(JSON.parse(await f.text()));
      status.textContent = `Imported ${n} saved items.`;
      refresh();
    } catch (e) {
      status.textContent = 'Import failed: ' + e.message;
    }
  });
  add(main, h('h1', null, 'Data on this device'),
    h('p', null, `Saved items use the prefix "${store.PREFIX}" in this browser's local storage. ${store.available() ? '' : 'Local storage is not available here, so items last only until this tab closes.'}`),
    h('p', { class: 'notice warn' }, 'On a shared lecture-hall computer, export your plans and then clear them at the end of class.'),
    h('h2', null, 'Saved items'), list,
    h('div', { class: 'btn-row' },
      button('Export everything (JSON file)', () => download('course-studio-export.json', JSON.stringify(store.exportAll(), null, 1), 'application/json')),
      h('label', { for: 'import-file', class: 'btn secondary' }, 'Import a file'), file,
      button('Clear everything', () => { if (window.confirm('Delete everything this app saved in this browser?')) { store.clearAll(); refresh(); status.textContent = 'All saved items were cleared.'; } }, { class: 'btn secondary' })),
    status);
  file.classList.add('visually-hidden');
}
