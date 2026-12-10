// Resource Explorer: only Publicly usable and Publicly referenceable records (no file paths).
import { h, clear, add } from '../lib/dom.js';
import { resourceItem, UNIT_ORDER } from './common.js';

export async function render(main, ctx) {
  ctx.crumbs([['Resources', '']]);
  const R = ctx.data.resources.resources;
  const types = [...new Set(R.map(r => r.type))].sort();
  const state = { q: ctx.query.q || '', unit: ctx.query.unit || '', type: '', lesson: ctx.query.lesson || '', avail: '' };
  const results = h('div');
  const mk = (label, key, opts) => {
    const sel = h('select', { id: 'f-' + key }, h('option', { value: '' }, 'All'), opts.map(([v, t]) => h('option', { value: v, selected: state[key] === v }, t)));
    sel.addEventListener('change', () => { state[key] = sel.value; draw(); });
    return h('div', { class: 'field' }, h('label', { for: 'f-' + key }, label), sel);
  };
  const q = h('input', { type: 'search', id: 'f-q', value: state.q, placeholder: 'Title, ID, or outcome (for example PR-P4e)' });
  q.addEventListener('input', () => { state.q = q.value; draw(); });
  add(main, h('h1', null, 'Resource Explorer'),
    h('p', { class: 'notice' }, 'Course worksheets are listed here by title; the files themselves are in the instructor Blackboard page. Answer keys, quizzes, exams, and annotated notes are never listed in this public app: find them on the instructor-only Blackboard page.'),
    h('form', { class: 'grid', role: 'search', 'aria-label': 'Filter resources', onsubmit: e => e.preventDefault() },
      h('div', { class: 'field' }, h('label', { for: 'f-q' }, 'Search'), q),
      mk('Unit', 'unit', [...UNIT_ORDER.map(c => [c, ctx.data.unitByCode.get(c).name]), ['GEN', 'Course information (all units)']]),
      mk('Type', 'type', types.map(t => [t, t])),
      mk('Lesson', 'lesson', ctx.data.lessons.lessons.map(l => [l.id, `${l.id} ${l.title}`])),
      mk('Where it is', 'avail', [['public-link', 'Public link'], ['instructor-blackboard', 'Instructor Blackboard page']])),
    results);
  function draw() {
    const words = state.q.toLowerCase().split(/\s+/).filter(Boolean);
    const list = R.filter(r => (!state.unit || r.unit === state.unit) && (!state.type || r.type === state.type) && (!state.lesson || r.lessons.includes(state.lesson)) && (!state.avail || r.availability === state.avail)
      && words.every(w => `${r.id} ${r.title} ${r.type} ${r.outcomeIds.join(' ')}`.toLowerCase().includes(w)));
    add(clear(results), h('p', { role: 'status' }, `${list.length} resource${list.length === 1 ? '' : 's'}.`),
      h('ul', { class: 'result-list' }, list.map(r => resourceItem(r.id, ctx.data, h('span', null, h('br'), h('span', { class: 'hint' }, `${r.type}${r.outcomeIds.length ? ' · Outcomes: ' + r.outcomeIds.join(', ') : ''}${r.lessons.length ? ' · Lessons: ' : ''}`), r.lessons.map(l => h('a', { href: `#/lessons/${l}`, class: 'chip' }, l)))))));
  }
  draw();
}
