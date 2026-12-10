import { h, add } from '../lib/dom.js';
import * as store from '../lib/store.js';
import { unitTag } from './common.js';

const TASKS = [
  ['I\'m new to Math 105', 'Start with the course rules, the 105E/T explanation, and a step-by-step start guide.', '#/essentials/start', 'Get started'],
  ['Plan my semester', 'Choose three or four units, enter your term dates, and get a dated calendar.', '#/plan', 'Open the Pathway Builder'],
  ['Get ready for my next class', 'Find a lesson with a 50-minute plan, a 75-minute plan, and a 105T extension.', '#/lessons', 'Open the Lesson Studio'],
  ['Show something in class', 'Open an interactive demonstration with ready-made examples.', '#/lab', 'Open the Demonstration Lab'],
  ['Plan my 105T hour', 'Build a support-hour plan from the week\'s lessons and the course worksheets.', '#/tsection', 'Open the T-Section Builder'],
  ['Find a worksheet or resource', 'Filter course resources by unit, outcome, lesson, or type.', '#/resources', 'Open the Resource Explorer'],
];

export async function render(main, ctx) {
  ctx.crumbs([]);
  const plans = store.keys().filter(k => k.startsWith('plan-'));
  const last = store.get('last-lesson');
  add(main, 
    h('h1', null, 'MATH 105 Instructor Course Studio'),
    h('p', { class: 'lede' }, 'Plan, teach, and support Math 105, 105E, and 105T at Bridgewater State University.'),
    h('div', { class: 'grid', role: 'list' }, TASKS.map(([t, d, href, cta]) =>
      h('div', { class: 'card', role: 'listitem' }, h('h2', null, t), h('p', null, d), h('a', { class: 'btn', href }, cta)))),
  );
  if (plans.length || last) {
    add(main, h('section', { 'aria-labelledby': 'cont' }, h('h2', { id: 'cont' }, 'Continue where you left off'),
      h('div', { class: 'btn-row' },
        last ? h('a', { class: 'btn secondary', href: `#/lessons/${last}` }, `Last lesson opened: ${last}`) : null,
        plans.length ? h('a', { class: 'btn secondary', href: '#/plan' }, `Saved semester plans on this device: ${plans.length}`) : null)));
  }
  add(main, h('h2', null, 'Units'),
    h('div', { class: 'grid' }, ctx.data.units.units.map(u => h('div', { class: `card unit unit-${u.code}` },
      h('h3', null, unitTag(u.code, u.name)),
      h('p', null, u.required ? 'Required in every section.' : u.group === 'stats-or-prob' ? 'Statistics or Probability is required; both may be taught.' : 'Approved additional unit.'),
      h('p', null, `${u.lessons.length} core lessons · about ${u.std50} fifty-minute meetings`),
      h('a', { class: 'btn secondary', href: `#/lessons?unit=${u.code}` }, `${u.code} lessons`)))),
    h('h2', null, 'What\'s new'),
    h('p', null, `Version ${ctx.data.site.version}: the first full build, with ten approved prototype lessons (including one 105T session) and approved outlines for the remaining core lessons.`));
}
