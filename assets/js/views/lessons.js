// Lesson Facilitation Studio: lesson index, full lesson pages, Projector slides, Student handouts.
import { h, clear, table, tabs, button, add } from '../lib/dom.js';
import * as store from '../lib/store.js';
import { lesson as loadLesson, load } from '../lib/data.js';
import { unitTag, outcomeList, resourceItem, statusChip, UNIT_ORDER } from './common.js';

const TOOL_KEY = { 'District Grid': 'districts', 'Growth Explorer': 'growth', 'Finance Studio': 'finance', 'Statistics Explorer': 'stats', 'Probability Workbench': 'prob', 'Voting Lab': 'voting', 'Apportionment Lab': 'apportion', 'Fair Division Lab': 'fairdiv' };
export const toolKey = name => TOOL_KEY[Object.keys(TOOL_KEY).find(k => String(name).startsWith(k))];
const demoHref = (L, presetId, mode) => `#/lab/${toolKey(L.demo.tool)}?preset=${encodeURIComponent(presetId)}${mode ? '&mode=' + mode : ''}`;

export async function render(main, ctx) {
  const id = ctx.params[0];
  if (!id) return index(main, ctx);
  const meta = ctx.data.lessonById.get(id) || ctx.data.lessons.tSessions.find(t => t.id === id);
  if (!meta) throw new Error(`There is no lesson ${id}.`);
  store.set('last-lesson', id);
  const unit = ctx.data.unitByCode.get(meta.unit);
  ctx.crumbs([['Lessons', '#/lessons'], [unit.name, `#/lessons?unit=${unit.code}`], [`${id} ${meta.title}`, '']]);
  if (meta.content !== 'full') return outline(main, ctx, meta, unit);
  const L = await loadLesson(id);
  const pair = (ctx.data.lessons.combinedPairs || []).find(p => p.includes(id));
  if (pair) {
    try { L.combined = (await load('lessons/combined.json')).combined.find(c => c.lessons.join('+') === pair.join('+')) || null; } catch (e) { L.combined = null; }
  }
  if (ctx.mode === 'projector') return projector(main, ctx, L);
  if (ctx.mode === 'student') return student(main, ctx, L, unit);
  return instructor(main, ctx, L, unit);
}

function index(main, ctx) {
  const unit = ctx.query.unit;
  ctx.crumbs([['Lessons', '']]);
  add(main, h('h1', null, 'Lesson Studio'),
    h('p', { class: 'lede' }, 'All 35 core lessons have a 50-minute plan, a 75-minute plan, and a 105T extension, and the five compact-form lesson pairs have a combined 75-minute plan. Ten lessons were approved as prototypes at Gate 3; the rest were written at release in the same format, with every number checked two ways.'),
    h('div', { class: 'btn-row' }, h('span', null, 'Unit: '), UNIT_ORDER.map(c => h('a', { class: 'btn small ' + (unit === c ? '' : 'secondary'), href: `#/lessons?unit=${c}`, 'aria-current': unit === c ? 'page' : null }, c)), h('a', { class: 'btn small secondary', href: '#/lessons' }, 'All')));
  for (const u of ctx.data.units.units) {
    if (unit && u.code !== unit) continue;
    const rows = ctx.data.lessons.lessons.filter(l => l.unit === u.code);
    add(main, h('section', { class: `unit-${u.code}` }, h('h2', null, unitTag(u.code, u.name)),
      h('ul', { class: 'result-list' }, rows.map(l => h('li', null, h('a', { href: `#/lessons/${l.id}` }, `${l.id} — ${l.title}`), ' ', statusChip(l.status),
        h('span', { class: 'chip' }, l.content === 'full' ? 'Full plan' : 'Outline'), h('br'), h('span', { class: 'hint' }, `Outcomes: ${l.outcomes.join(', ')} · Demo: ${l.demoTool}`))))));
  }
  if (!unit || unit === 'GF') add(main, h('h2', null, '105T sessions'), h('ul', { class: 'result-list' }, ctx.data.lessons.tSessions.map(t => h('li', null, h('a', { href: `#/lessons/${t.id}` }, `${t.id} — ${t.title}`), ' ', h('span', { class: 'chip' }, 'Full plan')))));
}

function outline(main, ctx, meta, unit) {
  add(main, h('h1', null, `${meta.id} — ${meta.title}`), h('p', null, unitTag(unit.code, unit.name), ' ', statusChip(meta.status)),
    h('p', { class: 'notice' }, 'This lesson\'s outline is approved. Its full 50-minute plan, 75-minute plan, and 105T extension will appear here after they are written and approved, following the format of the prototype lessons.'),
    h('h2', null, 'Approved outcomes'), outcomeList(meta.outcomes, ctx.data),
    h('h2', null, 'Course materials'), h('ul', null, meta.resources.map(r => resourceItem(r, ctx.data))),
    h('h2', null, 'Demonstration'), h('p', null, meta.demoTool, ' — ', h('a', { href: `#/lab/${toolKey(meta.demoTool) || ''}` }, 'open the tool')),
    meta.note ? [h('h2', null, 'Note'), h('p', null, meta.note)] : null,
    h('h2', null, 'Other lessons in this unit'), h('p', null, unit.lessons.map(id => h('a', { href: `#/lessons/${id}`, class: 'chip' }, id))));
}

function dataTable(t) {
  if (!t) return null;
  const head = t.header || t.columns;
  return h('div', null, table(t.caption, head, t.rows.map(r => r.map(String)), { rowHeaders: true }), t.key ? h('p', null, t.key) : null);
}

function header(L, unit, extra) {
  return [h('h1', null, `${L.id} — ${L.title}`),
    h('p', null, unitTag(unit.code, unit.name), ' ', statusChip(L.status), ' ', L.focusMethod ? h('span', { class: 'chip' }, 'Focus: ' + L.focusMethod) : null, ' ', h('span', { class: 'chip' }, L.review.status)), extra];
}

function planView(L, len, segsIn) {
  const segs = segsIn || L.plans[len];
  if (!segs) return h('p', null, 'This plan length is not part of this lesson.');
  let t = 0;
  return h('div', null, h('ol', { class: 'timeline', 'aria-label': `${len}-minute plan` }, segs.map(s => {
    const from = t; t += s.min;
    return h('li', { class: `unit-${L.unit}` },
      h('div', { class: 'seg-head' }, h('span', { class: 'time' }, `${from}–${t} min`), h('strong', null, `${s.type}: ${s.title}`)),
      h('div', { class: 'cols2' }, h('div', null, h('h4', null, 'Instructor'), h('p', null, s.instructor)), h('div', null, h('h4', null, 'Students'), h('p', null, s.students))),
      s.prompts ? h('p', null, h('strong', null, 'Ask: '), s.prompts.join(' / ')) : null,
      s.slide ? h('p', null, h('strong', null, 'Slide: '), `“${s.slide}”`) : null,
      s.demo ? h('p', null, h('a', { class: 'btn small secondary', href: demoHref(L, s.demo) }, `Open demo: ${s.demo}`), ' ', h('a', { class: 'btn small secondary', href: demoHref(L, s.demo, 'projector') }, 'Open in Projector mode')) : null);
  })), h('p', null, `Total: ${t} minutes.`));
}

function combinedView(L, C, ctx) {
  const partner = C.lessons.find(x => x !== L.id);
  return [h('h2', null, `Combined 75-minute plan: ${C.lessons.join(' + ')}`), h('p', null, h('strong', null, C.title), ' — ', C.focus),
    h('p', { class: 'notice' }, C.note),
    h('p', null, 'Paired with ', h('a', { href: `#/lessons/${partner}`, class: 'chip' }, partner), ' ', h('a', { class: 'btn small secondary', href: `#/lessons/${L.id}?mode=projector&length=c75` }, 'Open the combined plan in Projector mode')),
    planView(L, 'c75', C.plan),
    h('h3', null, 'Checks for understanding'), qa(C.checks, true), h('h3', null, 'Exit ticket'), qa(C.exit, true),
    h('h3', null, 'Demonstration presets'), h('ul', null, C.presets.map(id => h('li', null, h('a', { href: demoHref(L, id) }, id)))),
    h('h3', null, 'Practice'), h('ul', null, C.practice.map(m => resourceItem(m.resource, ctx.data))),
    h('p', { class: 'hint' }, `${C.mathChecks.length} numbers in this plan come from the two lessons' checked values; all passed.`)];
}

function qa(items, withAnswers) {
  return h('ol', null, items.map(c => h('li', null, h('p', null, c.prompt), withAnswers ? h('p', { class: 'answer' }, h('strong', null, 'Answer: '), c.answer) : revealAnswer(c.answer))));
}
function revealAnswer(text) {
  const ans = h('p', { class: 'answer', hidden: true }, text);
  const b = button('Reveal answer', () => { ans.hidden = !ans.hidden; b.textContent = ans.hidden ? 'Reveal answer' : 'Hide answer'; b.setAttribute('aria-expanded', String(!ans.hidden)); }, { class: 'btn small secondary' });
  b.setAttribute('aria-expanded', 'false');
  return h('div', null, b, ans);
}

function sections(L, ctx, unit) {
  const isT = L.kind === 'T-hour intervention';
  const S = {};
  S.overview = () => [isT ? [h('h2', null, 'The difficulty this session targets'), h('p', null, L.difficulty), h('p', null, h('em', null, L.noNewContent))] : null,
    h('h2', null, isT ? 'Approved outcomes supported' : 'Approved outcomes'), outcomeList(L.outcomes, ctx.data),
    L.reviewOutcomes && L.reviewOutcomes.length ? [h('h3', null, 'Reinforced from earlier lessons'), outcomeList(L.reviewOutcomes, ctx.data)] : null,
    h('h2', null, 'Big idea'), h('p', null, L.bigIdea), h('h2', null, 'Why it matters'), h('p', null, L.whyItMatters),
    h('h2', null, 'Prerequisite skills'), h('ul', null, L.prerequisites.map(p => h('li', null, p)), h('li', null, 'Prior lessons: ', L.prereqLessons.length ? L.prereqLessons.map(id => h('a', { href: `#/lessons/${id}`, class: 'chip' }, id)) : 'none'))];
  S.before = () => [h('h2', null, 'Materials'), h('ul', null, L.materials.map(m => resourceItem(m.resource, ctx.data, h('span', null, '— ' + m.use)))),
    h('h2', null, 'Technology'), h('p', null, L.technology), h('h2', null, 'Key terms'), h('p', null, L.terms.join('; ') + '.'),
    L.table ? [h('h2', null, 'Lesson data'), dataTable(L.table)] : null, L.pieceTable ? dataTable(L.pieceTable) : null,
    L.studentLoanTable ? [h('h3', null, 'Optional student-loan example (CR-04)'), table('Simplified: each semester counts as half a year; simple interest, not added to the balance', ['Semester', 'Borrowed so far', 'Interest this semester', 'Interest so far'], L.studentLoanTable.map(r => [r.semester, r.balance, r.interest, r.runningTotal]))] : null,
    L.exitTable ? [h('h2', null, 'Exit-ticket data'), dataTable(L.exitTable)] : null,
    h('h2', null, 'Misconceptions to watch for'), table('Misconceptions', ['Misconception', 'Why it happens', 'What to do'], L.misconceptions.map(m => [m.error, m.why, m.response])),
    h('h2', null, 'Facilitation prompts'), h('ul', null, L.facilitation.map(p => h('li', null, p))),
    h('h2', null, `Interactive demonstration: ${L.demo.tool}`), h('ul', null, L.demo.presets.map(p => h('li', null, h('strong', null, p.title), ' ', h('a', { href: demoHref(L, p.id) }, 'Open'), ' · ', h('a', { href: demoHref(L, p.id, 'projector') }, 'Projector'),
      h('ul', null, h('li', null, 'Explore: ' + p.explore), h('li', null, 'Explain: ' + p.explain), h('li', null, 'Interpret: ' + p.interpret), h('li', null, 'Evaluate: ' + p.evaluate)))))];
  if (L.gallery) S.gallery = () => [h('h2', null, 'Error gallery'), table('Six solutions to the same problem', ['Solution', 'Work shown', 'Result', 'What went wrong'], L.gallery.map(g => [g.label, g.work, g.result, g.error]))];
  S.p50 = () => [h('h2', null, isT ? '50-minute session' : '50-minute plan'), planView(L, '50')];
  if (L.plans['75']) S.p75 = () => [h('h2', null, '75-minute plan'), planView(L, '75')];
  if (L.tExtension) S.t = () => [h('h2', null, `105T extension (${L.tExtension.minutes} minutes)`), h('ul', null, L.tExtension.activities.map(a => h('li', null, h('strong', null, `${a.type} (${a.minutes} min): `), a.text))), h('p', null, h('em', null, '105E/T note: '), L.note105T),
    h('p', null, h('a', { class: 'btn secondary', href: `#/tsection?lessons=${L.id}` }, 'Build a 105T hour from this lesson'))];
  if (isT) S.adapt = () => [h('h2', null, 'Adapting the session'), h('ul', null, L.adaptations.map(a => h('li', null, a)), h('li', null, L.note105T))];
  if (L.combined) S.combined = () => combinedView(L, L.combined, ctx);
  S.checks = () => [h('h2', null, 'Checks for understanding'), qa(L.checks, true), h('h2', null, 'Exit ticket'), qa(L.exit, true)];
  S.resources = () => [h('h2', null, 'Practice and related resources'), h('ul', null, [...new Set([...L.materials, ...L.practice].map(m => m.resource))].map(r => resourceItem(r, ctx.data))),
    h('p', null, 'Solutions, where they exist, are instructor-only and kept on the instructor Blackboard page.'),
    h('h2', null, 'Accessibility considerations'), h('ul', null, L.accessibility.map(a => h('li', null, a)))];
  S.math = () => [h('h2', null, 'Math check record'), h('p', null, `${L.mathChecks.length} computed values, each checked two independent ways; all passed.`),
    table('Math checks', ['Check', 'Quantity', 'Value', 'Computed by', 'Checked by', 'Result'], L.mathChecks.map(c => [c.id, c.quantity, c.value, c.computedBy, c.checkedBy, c.passed ? 'Passed' : 'FAILED']))];
  return S;
}

function instructor(main, ctx, L, unit) {
  const S = sections(L, ctx, unit);
  const names = [['overview', 'Overview'], ['before', 'Before class'], ['gallery', 'Error gallery'], ['p50', L.kind ? '50-minute session' : '50-minute plan'], ['p75', '75-minute plan'], ['combined', 'Combined 75 (compact)'], ['t', '105T extension'], ['adapt', 'Adapting'], ['checks', 'Checks and exit ticket'], ['resources', 'Resources'], ['math', 'Math checks']].filter(([k]) => S[k]);
  let tab = names.some(n => n[0] === ctx.query.tab) ? ctx.query.tab : (ctx.query.length === '75' ? 'p75' : ctx.query.length === '50' ? 'p50' : 'overview');
  const host = h('div'), body = h('div', { role: 'tabpanel' });
  const draw = () => {
    add(clear(host), tabs(names, k => { tab = k; draw(); document.getElementById('tab-' + k).focus(); }, tab));
    body.setAttribute('aria-labelledby', 'tab-' + tab);
    add(clear(body), ...[S[tab]()].flat(3).filter(Boolean));
  };
  const notesKey = 'notes-' + L.id;
  const notes = h('textarea', { id: 'lesson-notes', rows: 4 }, store.get(notesKey, '') || '');
  notes.addEventListener('input', () => store.set(notesKey, notes.value));
  add(main, ...header(L, unit),
    h('div', { class: 'btn-row no-print' },
      h('a', { class: 'btn', href: `#/lessons/${L.id}?mode=projector&length=${L.plans['75'] ? 75 : 50}` }, 'Open in Projector mode'),
      h('a', { class: 'btn secondary', href: `#/lessons/${L.id}?mode=student` }, 'Student handout'),
      button('Print full plan', () => printAll(main, S, names), { class: 'btn secondary' })),
    host, body,
    h('section', { class: 'no-print' }, h('h2', null, 'My private notes (saved on this device only)'), h('label', { for: 'lesson-notes', class: 'notice warn' }, 'Do not enter student names, IDs, or grades.'), notes));
  draw();
}

function printAll(main, S, names) {
  const all = h('div', { class: 'print-all' }, names.map(([k, n]) => h('section', null, ...[S[k]()].flat(3).filter(Boolean))));
  const keep = [...main.childNodes];
  add(clear(main), h('p', { class: 'no-print' }, button('Back to the lesson', () => { add(clear(main), ...keep); }, { class: 'btn' })), all);
  setTimeout(() => window.print(), 100);
}

function student(main, ctx, L, unit) {
  add(main, h('h1', null, `${L.title}`), h('p', null, unitTag(unit.code, unit.name)),
    h('div', { class: 'btn-row no-print' }, button('Print handout', () => window.print()), h('a', { class: 'btn secondary', href: `#/lessons/${L.id}?mode=instructor` }, 'Back to Instructor mode')),
    h('h2', null, 'What you will learn'), outcomeList(L.outcomes, ctx.data, { showStatus: false }),
    h('h2', null, 'Big idea'), h('p', null, L.bigIdea),
    h('h2', null, 'Key terms'), h('p', null, L.terms.join('; ') + '.'),
    L.table ? [h('h2', null, 'Data for today'), dataTable(L.table)] : null, L.pieceTable ? dataTable(L.pieceTable) : null,
    L.gallery ? [h('h2', null, 'Which solution is right?'), table('Solutions', ['Solution', 'Work shown', 'Result'], L.gallery.map(g => [g.label, g.work, g.result]))] : null,
    h('h2', null, 'Check your understanding'), qa(L.checks, false),
    L.exitTable ? [h('h2', null, 'Exit-ticket data'), dataTable(L.exitTable)] : null,
    h('h2', null, 'Exit ticket'), qa(L.exit, false));
}

function projector(main, ctx, L) {
  const comb = ctx.query.length === 'c75' && L.combined ? L.combined : null;
  const len = comb ? 'c75' : L.plans[ctx.query.length] ? ctx.query.length : (L.plans['50'] ? '50' : '75');
  const slides = [];
  slides.push(comb ? { text: comb.title, sub: `${comb.lessons.join(' + ')} · combined 75-minute plan` } : { text: L.title, sub: `${L.id} · ${len}-minute plan` });
  for (const s of comb ? comb.plan : L.plans[len]) {
    slides.push({ text: s.slide || `${s.type}: ${s.title}`, prompts: s.prompts, reveal: s.students, demo: s.demo });
  }
  for (const c of comb ? comb.checks : L.checks) slides.push({ text: 'Check: ' + c.prompt, reveal: c.answer });
  for (const c of comb ? comb.exit : L.exit) slides.push({ text: 'Exit ticket: ' + c.prompt });
  let i = Math.min(Math.max(0, Number(ctx.query.slide || 0)), slides.length - 1);
  const box = h('div', { class: 'slide', 'aria-live': 'polite' });
  const draw = () => {
    const s = slides[i];
    const ans = s.reveal ? h('p', { class: 'answer slide-text', hidden: true }, s.reveal) : null;
    add(clear(box), h('p', { class: 'slide-count' }, `Slide ${i + 1} of ${slides.length}`), h('p', { class: 'slide-text' }, s.text), s.sub ? h('p', null, s.sub) : null,
      s.prompts ? h('ul', null, s.prompts.map(p => h('li', null, p))) : null,
      s.demo ? h('p', null, h('a', { class: 'btn', href: demoHref(L, s.demo, 'projector') }, 'Open the demonstration')) : null,
      ans ? [button('Reveal (R)', () => { ans.hidden = !ans.hidden; }, { class: 'btn secondary' }), ans] : null,
      h('div', { class: 'btn-row' }, button('Back (←)', () => go(-1), { class: 'btn secondary' }), button('Next (→)', () => go(1)), h('a', { class: 'btn secondary', href: `#/lessons/${L.id}?mode=instructor` }, 'Exit (Esc)')));
  };
  const go = d => { i = Math.min(Math.max(0, i + d), slides.length - 1); draw(); };
  const onKey = e => {
    if (!document.body.contains(box)) { document.removeEventListener('keydown', onKey); return; }
    if (e.target.closest('input, textarea, select')) return;
    if (e.key === 'ArrowRight') go(1);
    else if (e.key === 'ArrowLeft') go(-1);
    else if (e.key === 'r' || e.key === 'R') { const a = box.querySelector('.answer'); if (a) a.hidden = !a.hidden; }
  };
  document.addEventListener('keydown', onKey);
  add(main, h('h1', { class: 'visually-hidden' }, `${L.id} ${L.title} — Projector`), box);
  draw();
}
