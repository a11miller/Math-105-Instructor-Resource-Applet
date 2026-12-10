// Semester Pathway Builder.
import { h, clear, table, button, field, download, announce, add } from '../lib/dom.js';
import * as store from '../lib/store.js';
import { load } from '../lib/data.js';
import * as PW from '../math/pathway.js';
import { unitTag, UNIT_ORDER } from './common.js';

const DAYS = [['1,3,5', 'Monday, Wednesday, Friday (50 minutes)', 50], ['1,3', 'Monday and Wednesday (75 minutes)', 75], ['2,4', 'Tuesday and Thursday (75 minutes)', 75]];
const DAYNAME = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const blank = () => ({ name: 'My semester', start: '', end: '', pattern: '1,3,5', skip: '', units: ['GF', 'ST', 'PR'], lessonsOff: [], compact: false, midtermAfter: 1, sectionType: '105', tDay: 2, ack5: false });

export async function render(main, ctx) {
  ctx.crumbs([['Plan my semester', '']]);
  const pw = await load('pathways.json');
  const unitData = ctx.data.unitByCode;
  const savedKeys = () => store.keys().filter(k => k.startsWith('plan-'));
  let plan = store.get(ctx.query.plan ? 'plan-' + ctx.query.plan : 'plan-current') || blank();
  const save = () => { store.set('plan-current', plan); };
  const out = h('div');
  const side = h('div', { class: 'sticky-side' });
  const form = h('div');
  add(main, h('h1', null, 'Semester Pathway Builder'),
    h('p', { class: 'lede' }, 'Choose three or four units, enter your term, and get a dated calendar. Plans are saved only on this device.'),
    h('div', { class: 'tool' }, h('div', { class: 'inputs' }, form), h('div', null, side, out)));

  function drawForm() {
    clear(form);
    const inp = (label, key, type = 'text', hint) => { const i = h('input', { type, value: plan[key] }); i.addEventListener('change', () => { plan[key] = i.value; update(); }); return field(label, i, hint); };
    const pat = h('select', null, DAYS.map(([v, t]) => h('option', { value: v, selected: plan.pattern === v }, t)));
    pat.addEventListener('change', () => { plan.pattern = pat.value; drawForm(); update(); });
    const skip = h('textarea', { rows: 3 }, plan.skip);
    skip.addEventListener('change', () => { plan.skip = skip.value; update(); });
    add(form, h('h2', null, '1. Term'), inp('Plan name', 'name'), inp('First day of classes', 'start', 'date'), inp('Last day of classes', 'end', 'date'),
      field('Meeting pattern', pat), field('No-class dates (holidays, breaks)', skip, 'One date per line (YYYY-MM-DD) or a range "YYYY-MM-DD to YYYY-MM-DD". The app does not load the university calendar.'),
      button('Fill an example term (example dates only)', () => { plan.start = '2027-01-20'; plan.end = '2027-05-05'; plan.skip = '2027-02-15\n2027-03-15 to 2027-03-19\n2027-04-19'; drawForm(); update(); }, { class: 'btn small secondary' }));
    const st = h('select', null, [['105', 'Math 105'], ['105ET', 'Math 105E/105T']].map(([v, t]) => h('option', { value: v, selected: plan.sectionType === v }, t)));
    st.addEventListener('change', () => { plan.sectionType = st.value; drawForm(); update(); });
    add(form, h('h2', null, '2. Section'), field('Section type', st));
    if (plan.sectionType === '105ET') {
      const td = h('select', null, [1, 2, 3, 4, 5].map(d => h('option', { value: d, selected: Number(plan.tDay) === d }, ['', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'][d])));
      td.addEventListener('change', () => { plan.tDay = Number(td.value); update(); });
      add(form, field('105T support hour day', td));
    }
    const fs = h('fieldset', null, h('legend', null, '3. Units'));
    for (const c of UNIT_ORDER) {
      const u = unitData.get(c);
      const cb = h('input', { type: 'checkbox', checked: plan.units.includes(c), disabled: c === 'GF' });
      cb.addEventListener('change', () => {
        if (cb.checked && plan.units.length >= pw.rules.recommendedMax && !plan.ack5) {
          if (!window.confirm(pw.messages.fiveUnits + ' Continue anyway?')) { cb.checked = false; return; }
          plan.ack5 = true;
        }
        plan.units = cb.checked ? [...plan.units, c] : plan.units.filter(x => x !== c);
        drawForm(); update();
      });
      add(fs, h('label', { class: 'check' }, cb, unitTag(c, u.name), c === 'GF' ? ' (required)' : c === 'ST' || c === 'PR' ? ' (Statistics or Probability required)' : ''));
    }
    const sw = h('fieldset', null, h('legend', null, 'Optional and encouraged lessons'));
    for (const id of [...pw.switchable.optional, ...pw.switchable.encouraged]) {
      if (!plan.units.includes(id.slice(0, 2))) continue;
      const l = ctx.data.lessonById.get(id);
      const cb = h('input', { type: 'checkbox', checked: !plan.lessonsOff.includes(id) });
      cb.addEventListener('change', () => { plan.lessonsOff = cb.checked ? plan.lessonsOff.filter(x => x !== id) : [...plan.lessonsOff, id]; update(); });
      add(sw, h('label', { class: 'check' }, cb, `${id} ${l.title} (${l.status})`));
    }
    if (plan.units.includes('VA')) add(sw, h('p', { class: 'hint' }, pw.messages.vaLocked));
    add(form, fs, sw);
    const ord = h('ol');
    plan.units.forEach((c, i) => add(ord, h('li', null, unitData.get(c).name, ' ',
      button('Move up', () => { if (i) { [plan.units[i - 1], plan.units[i]] = [plan.units[i], plan.units[i - 1]]; drawForm(); update(); } }, { class: 'btn small secondary' }), ' ',
      button('Move down', () => { if (i < plan.units.length - 1) { [plan.units[i + 1], plan.units[i]] = [plan.units[i], plan.units[i + 1]]; drawForm(); update(); } }, { class: 'btn small secondary' }))));
    const mid = h('select', null, plan.units.map((c, i) => h('option', { value: i + 1, selected: Number(plan.midtermAfter) === i + 1 }, `after ${unitData.get(c).name}`)));
    mid.addEventListener('change', () => { plan.midtermAfter = Number(mid.value); update(); });
    add(form, h('h2', null, '4. Order and exams'), ord, h('ul', { class: 'hint' }, pw.orderSuggestions.map(s => h('li', null, s))), field('Midterm', mid));
    const length = DAYS.find(d => d[0] === plan.pattern)[2];
    if (length === 75) {
      const cp = h('input', { type: 'checkbox', checked: plan.compact });
      cp.addEventListener('change', () => { plan.compact = cp.checked; update(); });
      add(form, h('label', { class: 'check' }, cp, 'Use combined 75-minute plans for the five lesson pairs (compact form, G2-05). Each combined plan is in the first lesson of its pair, under "Combined 75 (compact)".'));
    }
    const names = savedKeys().filter(k => k !== 'plan-current');
    const loadSel = h('select', null, h('option', { value: '' }, 'Load a saved plan…'), names.map(k => h('option', { value: k }, k.slice(5))));
    loadSel.addEventListener('change', () => { if (loadSel.value) { plan = store.get(loadSel.value); drawForm(); update(); } });
    add(form, h('h2', null, '5. Save and export'), h('div', { class: 'btn-row' },
      button('Save plan', () => { const key = 'plan-' + (plan.name || 'plan').toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40); store.set(key, plan); announce('Plan saved on this device.'); drawForm(); }),
      names.length ? loadSel : null,
      button('New plan', () => { plan = blank(); drawForm(); update(); }, { class: 'btn secondary' })));
    const pf = h('input', { type: 'file', accept: 'application/json,.json', id: 'plan-file' });
    pf.addEventListener('change', async () => {
      const f = pf.files && pf.files[0];
      if (!f) return;
      try {
        const obj = JSON.parse(await f.text());
        const p = obj && obj.plan ? obj.plan : obj;
        const base = blank();
        if (!p || typeof p !== 'object' || !Array.isArray(p.units) || !p.units.every(u => ['GF', 'ST', 'PR', 'VA', 'FD'].includes(u))) throw new Error('This file is not a Course Studio plan file.');
        plan = Object.fromEntries(Object.keys(base).map(k => [k, k in p ? p[k] : base[k]]));
        save(); drawForm(); update(); announce(`Plan "${plan.name}" opened from the file.`);
      } catch (e) { announce(e.message); add(form, h('p', { class: 'notice bad', role: 'alert' }, e.message)); }
      pf.value = '';
    });
    add(form, h('div', { class: 'btn-row' }, h('label', { for: 'plan-file', class: 'btn secondary' }, 'Open a plan file (JSON)'), pf),
      h('p', { class: 'hint' }, 'Opens a file made with "Download plan file (JSON)", for example on another computer.'));
  }

  function skipDates() {
    const out = [];
    for (const line of String(plan.skip).split('\n').map(s => s.trim()).filter(Boolean)) {
      const m = line.match(/^(\d{4}-\d{2}-\d{2})(?:\s*to\s*(\d{4}-\d{2}-\d{2}))?$/);
      if (!m) continue;
      if (!m[2]) out.push(m[1]);
      else out.push(...PW.meetingDates(m[1], m[2], [0, 1, 2, 3, 4, 5, 6]));
    }
    return out;
  }

  function update() {
    save();
    clear(side); clear(out);
    const length = DAYS.find(d => d[0] === plan.pattern)[2];
    const rules = PW.checkRules(plan.units, pw.rules);
    const order = plan.units;
    const lessonsOff = new Set(plan.lessonsOff);
    const dates = plan.start && plan.end ? PW.meetingDates(plan.start, plan.end, plan.pattern.split(',').map(Number), skipDates()) : [];
    const meetings = dates.length || (length === 50 ? pw.defaults.meetings50 : pw.defaults.meetings75);
    const cap = PW.capacity({ length, units: order, unitData, lessonsOff, pairs: pw.compactPairs, meetings, switchable: [...pw.switchable.optional, ...pw.switchable.encouraged] });
    const seq = PW.buildSequence({ length, units: order, unitData, lessonsOff, compact: plan.compact, pairs: pw.compactPairs, midtermAfter: Math.min(plan.midtermAfter, order.length), practiceMode: cap.practiceMode });
    const used = seq.length;
    add(side, h('h2', null, 'Capacity'),
      h('p', { class: 'summary', role: 'status' }, `${used > meetings ? 'Does not fit as planned' : cap.state}: ${used} of ${meetings} meetings used${dates.length ? '' : ' (default term; enter dates for your calendar)'}.`),
      h('div', { class: 'meter' + (used > meetings ? ' over' : ''), role: 'img', 'aria-label': `${used} of ${meetings} meetings` }, h('span', { style: { width: Math.min(100, used / meetings * 100) + '%' } })),
      h('p', { class: 'hint' }, length === 50 ? `Standard pacing needs ${cap.standard} instructional meetings; with fewer practice days, ${cap.minimal}. About ${cap.available} are available after an introduction day, a midterm, and two review days.` : `All selected lessons: ${cap.lessonCount} meetings; compact form (optional lessons off and combined plans): ${cap.compactNeed}. About ${cap.available} are available.`),
      cap.state === 'Over' ? h('p', { class: 'notice bad' }, 'This plan does not fit. Remove a unit, switch off optional lessons, or (75-minute sections) use the compact form.') : null,
      length === 75 && used > meetings && cap.state === 'Tight' ? h('p', { class: 'notice warn' }, 'Not every lesson fits in 75-minute meetings. Switch off optional lessons and turn on the compact form (combined 75-minute plans).') : null,
      h('h2', null, 'Rule checks'), h('ul', { class: 'rule-list' }, rules.items.map(r => h('li', { 'data-mark': r.ok && !r.warn ? '✓' : '⚠' }, r.text))),
      rules.fiveUnits ? h('p', { class: 'notice warn' }, pw.messages.fiveUnits) : null);
    if (!rules.valid) { add(out, h('p', { class: 'notice warn' }, !plan.units.includes('ST') && !plan.units.includes('PR') ? pw.messages.needStatsOrProb : pw.messages.needThree)); return; }
    const rows = [];
    const lessonLabel = it => it.ids.map(id => `${id} ${ctx.data.lessonById.get(id).title}`).join(' + ') + (it.combined ? ' (combined 75-minute plan)' : '');
    const startD = dates.length ? new Date(dates[0] + 'T12:00:00Z') : null;
    seq.forEach((it, i) => {
      const date = dates[i] || '';
      const week = date && startD ? Math.floor((new Date(date + 'T12:00:00Z') - startD + startD.getUTCDay() * 864e5) / (7 * 864e5)) + 1 : '';
      rows.push({ i, it, date, week, day: date ? DAYNAME[new Date(date + 'T12:00:00Z').getUTCDay()] : '', label: it.kind === 'lesson' ? lessonLabel(it) : it.label, outcomes: it.kind === 'lesson' ? it.ids.flatMap(id => ctx.data.lessonById.get(id).outcomes).join(' ') : '' });
    });
    let tRows = [];
    if (plan.sectionType === '105ET' && plan.start && plan.end) {
      tRows = PW.weekdayDates(plan.start, plan.end, Number(plan.tDay), skipDates()).map(d => {
        const wk = rows.filter(r => r.date && r.date <= d && r.it.kind === 'lesson').slice(-2);
        return { date: d, lessons: wk.flatMap(r => r.it.ids) };
      });
    }
    const unfit = rows.filter(r => !r.date && dates.length);
    add(out, h('h2', null, 'Calendar'),
      h('div', { class: 'btn-row no-print' }, button('Print', () => window.print(), { class: 'btn secondary' }),
        button('Download CSV (for a syllabus table)', () => download('semester-plan.csv', PW.toCSV(rows.filter(r => r.date)), 'text/csv')),
        button('Download calendar (.ics)', () => download('semester-plan.ics', PW.toICS(rows.filter(r => r.date).concat(tRows.map(t => ({ date: t.date, label: '105T support hour' }))).sort((a, b) => (a.date < b.date ? -1 : 1)), 'MATH 105'), 'text/calendar')),
        button('Download plan file (JSON)', () => download('semester-plan.json', JSON.stringify({ plan, rows: rows.map(r => ({ date: r.date, label: r.label })) }, null, 1), 'application/json'))),
      table(plan.name || 'Semester plan', ['Week', 'Date', 'Day', 'Meeting', 'Outcomes'], rows.filter(r => r.date || !dates.length).map(r => [String(r.week), r.date || '—', r.day, r.it.kind === 'lesson' ? h('span', null, r.it.ids.map(id => h('a', { href: r.it.combined ? `#/lessons/${id}?tab=combined` : `#/lessons/${id}`, class: 'chip' }, id)), ' ', r.label) : h('strong', null, r.label), r.outcomes])),
      unfit.length ? h('div', { class: 'notice bad' }, h('p', null, `${unfit.length} item(s) do not fit before the last day of classes:`), h('ul', null, unfit.map(r => h('li', null, r.label)))) : null,
      tRows.length ? [h('h2', null, '105T support hours'), table('105T support hours', ['Date', 'This week\'s lessons', 'Plan'], tRows.map(t => [t.date, t.lessons.join(', ') || '—', t.lessons.length ? h('a', { href: `#/tsection?lessons=${t.lessons.join(',')}` }, 'Build the hour') : '—']))] : null,
      h('p', { class: 'hint' }, 'The final exam falls in exam week and is not placed on this calendar. ' + pw.longBlockGuidance));
  }
  drawForm();
  update();
}
