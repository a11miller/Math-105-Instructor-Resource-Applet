import { h, table, formula, add } from '../lib/dom.js';
import { load } from '../lib/data.js';
import { unitTag, UNIT_ORDER } from './common.js';

const PAGES = [['requirements', 'Course requirements'], ['outcomes', 'Learning outcomes'], ['et', 'Math 105, 105E, and 105T'], ['start', 'New instructor start guide'], ['notation', 'Notation and formulas']];

export async function render(main, ctx) {
  const E = await load('essentials.json');
  const page = ctx.params[0] || '';
  const title = (PAGES.find(p => p[0] === page) || [null, 'Course essentials'])[1];
  ctx.crumbs(page ? [['Essentials', '#/essentials'], [title, '']] : [['Essentials', '']]);
  add(main, h('h1', null, title));
  add(main, h('nav', { 'aria-label': 'Essentials pages', class: 'btn-row' }, PAGES.map(([k, t]) => h('a', { class: 'btn ' + (k === page ? '' : 'secondary'), href: `#/essentials/${k}`, 'aria-current': k === page ? 'page' : null }, t))));
  if (!page) {
    add(main, h('p', { class: 'lede' }, E.purpose), h('p', null, 'Choose a page above. Everything here comes from the approved course requirements and outcome documents.'));
    return;
  }
  if (page === 'requirements') {
    add(main, h('p', { class: 'lede' }, E.purpose),
      h('h2', null, 'Requirements'), h('ul', null, E.requirements.map(r => h('li', null, r))),
      h('h2', null, 'Units'), table('Approved units', ['Unit', 'Status'], E.units.map(u => [unitTag(u.code, u.name), u.status])),
      h('h2', null, 'Encouraged'), h('ul', null, E.encouraged.map(x => h('li', null, x))),
      h('h2', null, 'Optional'), h('ul', null, E.optional.map(x => h('li', null, x))),
      h('h2', null, 'Not part of the course'), h('ul', null, E.notInScope.map(x => h('li', null, x))),
      h('h2', null, 'Instructor choice'), h('p', null, E.academicFreedom),
      h('h2', null, 'Practices, not rules'), h('p', null, E.practicesNotRules),
      h('h2', null, 'Meeting patterns'), h('p', null, E.meetingPatterns));
  } else if (page === 'outcomes') {
    const O = ctx.data.outcomes;
    const unit = ctx.query.unit;
    add(main, h('p', null, 'Outcome wording is exactly as in the course outcome documents (spelling normalized). Huntington-Hill (VA-A3e) was added by coordinator decision.'),
      h('h2', null, 'Course objectives'), h('ul', null, O.courseObjectives.map(o => h('li', null, h('strong', null, o.id + ': '), o.wording))),
      h('div', { class: 'btn-row' }, h('span', null, 'Show unit: '), UNIT_ORDER.map(c => h('a', { class: 'btn small ' + (unit === c ? '' : 'secondary'), href: `#/essentials/outcomes?unit=${c}` }, c)), h('a', { class: 'btn small secondary', href: '#/essentials/outcomes' }, 'All')));
    for (const u of ctx.data.units.units) {
      if (unit && unit !== u.code) continue;
      const rows = O.outcomes.filter(o => o.unit === u.code).map(o => [o.id, (o.parentId ? '— ' : '') + o.displayWording, o.status.replace(' (within selected unit)', ''), ctx.data.lessons.lessons.filter(l => l.outcomes.includes(o.id)).map(l => l.id).join(', ')]);
      add(main, h('h2', null, unitTag(u.code, u.name)), h('p', null, u.approximateTime + (u.instructorNote ? ' ' + u.instructorNote : '')),
        table(`${u.name} outcomes`, ['ID', 'Outcome', 'Status', 'Core lessons'], rows),
        h('p', null, h('strong', null, 'Algebra skills developed: '), u.algebraSkills.join(' ')));
    }
    add(main, h('h2', null, 'Broad outcomes and Core alignment'),
      table('Broad outcomes', ['ID', 'Broad outcome', 'Core CMAR'], O.broadOutcomes.map(b => [b.id, b.wording, b.cmarIds.join(', ')])),
      table('Core Mathematical Reasoning outcomes', ['ID', 'Outcome'], O.coreCMAR.map(c => [c.id, c.wording])));
  } else if (page === 'et') {
    add(main, h('ul', null, E.ET.map(x => h('li', null, x))), h('p', null, h('a', { class: 'btn', href: '#/tsection' }, 'Plan a 105T hour')));
  } else if (page === 'start') {
    add(main, h('ol', { class: 'steps' }, E.startGuide.map(s => h('li', null, s.step, s.link ? [' ', h('a', { href: s.link }, 'Open')] : null))),
      h('p', { class: 'notice' }, 'Answer keys, quizzes, exams, the MyOpenMath master-course details, and sample syllabi are kept on the instructor-only Blackboard page. They are never posted in this public app.'));
  } else if (page === 'notation') {
    add(main, h('h2', null, 'Notation (matches the course formula sheet)'), table('Symbols', ['Symbol', 'Meaning'], E.notation),
      h('h2', null, 'Formulas'), ...E.formulas.map(([name, f]) => h('div', null, h('h3', null, name), formula(f, name + ': ' + f))),
      h('h2', null, 'Terms'), table('Course terms', ['Term', 'Meaning'], E.terms));
  }
}
