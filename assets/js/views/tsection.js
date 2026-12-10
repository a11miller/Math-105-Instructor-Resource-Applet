// T-Section Builder: a 105T support-hour plan from the week's lessons. Support only; no new content.
import { h, clear, button, field, table, announce, add } from '../lib/dom.js';
import * as store from '../lib/store.js';
import { load, lesson as loadLesson } from '../lib/data.js';
import { unitTag, resourceItem, UNIT_ORDER } from './common.js';

export function scaleSegments(segments, length) {
  const base = segments.reduce((a, s) => a + s[1], 0);
  const out = segments.map(([n, m]) => [n, Math.max(1, Math.round(m * length / base))]);
  const diff = length - out.reduce((a, s) => a + s[1], 0);
  out[out.length - 1][1] = Math.max(1, out[out.length - 1][1] + diff);
  return out;
}

export async function render(main, ctx) {
  ctx.crumbs([['105T Builder', '']]);
  const T = await load('tsection.json');
  const chosen = new Set((ctx.query.lessons || '').split(',').filter(id => ctx.data.lessonById.has(id)));
  let structure = ctx.query.structure || 'A', length = 50;
  const form = h('div'), out = h('div');
  add(main, h('h1', null, 'T-Section Builder'),
    h('p', { class: 'lede' }, 'Build a Math 105T support hour from the lessons taught this week. The T hour is support: no new content, the same course, and the same grade.'),
    h('details', null, h('summary', null, 'Principles'), h('ul', null, T.principles.map(p => h('li', null, p)))),
    h('div', { class: 'tool' }, h('div', { class: 'inputs' }, form), out));

  function drawForm() {
    clear(form);
    add(form, h('h2', null, '1. This week\'s lessons'));
    for (const c of UNIT_ORDER) {
      const fs = h('fieldset', null, h('legend', null, unitTag(c, ctx.data.unitByCode.get(c).name)));
      for (const l of ctx.data.lessons.lessons.filter(x => x.unit === c)) {
        const cb = h('input', { type: 'checkbox', checked: chosen.has(l.id) });
        cb.addEventListener('change', () => { if (cb.checked) chosen.add(l.id); else chosen.delete(l.id); update(); });
        add(fs, h('label', { class: 'check' }, cb, `${l.id} ${l.title}`));
      }
      add(form, fs);
    }
    const sel = h('select', null, T.structures.map(s => h('option', { value: s.id, selected: structure === s.id }, `${s.id}. ${s.name} — best for: ${s.bestFor}`)));
    sel.addEventListener('change', () => { structure = sel.value; update(); });
    const len = h('input', { type: 'number', value: length, min: 20, max: 120, step: 5, class: 'num' });
    len.addEventListener('change', () => { length = Math.min(120, Math.max(20, Number(len.value) || 50)); update(); });
    add(form, h('h2', null, '2. Structure'), field('Session structure', sel), field('Length (minutes)', len));
  }

  async function update() {
    clear(out);
    const ids = [...chosen];
    if (!ids.length) { add(out, h('p', { class: 'notice' }, 'Choose one or more lessons taught this week.')); return; }
    const metas = ids.map(id => ctx.data.lessonById.get(id));
    const full = {};
    for (const m of metas) if (m.content === 'full') { try { full[m.id] = await loadLesson(m.id); } catch (e) { /* outline only */ } }
    const outcomes = new Set(metas.flatMap(m => m.outcomes));
    const units = [...new Set(metas.map(m => m.unit))];
    const sheets = units.flatMap(u => T.worksheets[u] || []).filter(r => { const res = ctx.data.resourceById.get(r); return res && (res.outcomeIds.some(o => outcomes.has(o)) || /review/i.test(res.type)); });
    const ext = type => metas.flatMap(m => (full[m.id] && full[m.id].tExtension ? full[m.id].tExtension.activities.filter(a => a.type === type).map(a => `${m.id}: ${a.text}`) : []));
    const st = T.structures.find(s => s.id === structure);
    const segs = scaleSegments(st.segments.map(s => [...s]), length);
    const content = name => {
      if (/retrieval|warm-up/i.test(name)) { const r = ext('Retrieval warm-up'); return r.length ? r : [`Three or four short questions on ${metas.map(m => m.id).join(', ')}, plus one from at least two weeks earlier.`]; }
      if (/worked-example/i.test(name)) { const r = ext('Worked-example pair'); return r.length ? r : ['A fully worked example next to a similar problem students complete, from this week\'s lessons.']; }
      if (/error analysis/i.test(name)) { const r = ext('Error analysis'); return r.length ? r : metas.flatMap(m => (full[m.id] ? full[m.id].misconceptions.slice(0, 2).map(x => `${m.id}: ${x.error} — ${x.response}`) : [])); }
      if (/worksheet|homework|practice|stations|corrections/i.test(name)) return [...ext('Course worksheet practice'), 'Course worksheets for these outcomes (instructor Blackboard page): ' + (sheets.join(', ') || 'see the Resource Explorer') + '.'];
      if (/skill/i.test(name)) return units.map(u => `${ctx.data.unitByCode.get(u).name}: ${ctx.data.unitByCode.get(u).algebraSkills.join(' ')}`);
      if (/explain/i.test(name)) return ext('Explain it');
      return [];
    };
    let t = 0;
    const planKey = 'tplans-' + ids.join('-') + '-' + structure;
    const notes = h('textarea', { id: 't-notes', rows: 3 }, store.get(planKey + '-notes', '') || '');
    notes.addEventListener('input', () => store.set(planKey + '-notes', notes.value));
    add(out, h('h2', null, `105T plan: ${st.name} (${length} minutes)`),
      h('p', null, 'Lessons: ', metas.map(m => h('a', { href: `#/lessons/${m.id}`, class: 'chip' }, m.id))),
      h('ol', { class: 'timeline' }, segs.map(([name, m]) => { const from = t; t += m; return h('li', null, h('div', { class: 'seg-head' }, h('span', { class: 'time' }, `${from}–${t} min`), h('strong', null, name)), h('ul', null, content(name).map(c => h('li', null, c)))); })),
      h('p', null, `Total: ${t} minutes.`),
      h('h3', null, 'Worksheets suggested for these outcomes'), sheets.length ? h('ul', null, sheets.map(r => resourceItem(r, ctx.data))) : h('p', null, 'No course worksheet matches; use the lessons\' T extensions or the app\'s practice.'),
      h('p', { class: 'hint' }, T.gaps),
      h('div', { class: 'btn-row no-print' }, button('Print', () => window.print()), button('Save on this device', () => { store.set(planKey, { lessons: ids, structure, length, saved: new Date().toISOString().slice(0, 10) }); announce('105T plan saved on this device.'); }, { class: 'btn secondary' })),
      h('section', { class: 'no-print' }, h('h3', null, 'Private notes (this device only)'), h('label', { for: 't-notes', class: 'notice warn' }, 'Do not enter student names, IDs, or grades.'), notes),
      table('Structures', ['Structure', 'Segments (50 minutes)', 'Best for'], T.structures.map(s => [`${s.id}. ${s.name}`, s.segments.map(x => `${x[0]} ${x[1]}`).join(' · '), s.bestFor])));
  }
  drawForm();
  update();
}
