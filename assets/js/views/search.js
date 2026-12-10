import { h, add } from '../lib/dom.js';

const TOOLS = [['growth', 'Growth Explorer'], ['finance', 'Finance Studio'], ['stats', 'Statistics Explorer'], ['prob', 'Probability Workbench'], ['voting', 'Voting Lab'], ['apportion', 'Apportionment Lab'], ['fairdiv', 'Fair Division Lab']];

export function searchIndex(data) {
  const items = [];
  for (const l of data.lessons.lessons) items.push({ kind: 'Lesson', text: `${l.id} ${l.title} ${l.outcomes.join(' ')}`, label: `${l.id} — ${l.title}`, href: `#/lessons/${l.id}` });
  for (const t of data.lessons.tSessions) items.push({ kind: '105T session', text: `${t.id} ${t.title}`, label: `${t.id} — ${t.title}`, href: `#/lessons/${t.id}` });
  for (const o of data.outcomes.outcomes) items.push({ kind: 'Outcome', text: `${o.id} ${o.displayWording} ${o.subtopic}`, label: `${o.id}: ${o.displayWording}`, href: `#/essentials/outcomes?unit=${o.unit}` });
  for (const r of data.resources.resources) items.push({ kind: 'Resource', text: `${r.id} ${r.title} ${r.type}`, label: `${r.id} — ${r.title}`, href: `#/resources?q=${encodeURIComponent(r.id)}` });
  for (const [k, n] of TOOLS) items.push({ kind: 'Tool', text: n, label: n, href: `#/lab/${k}` });
  return items;
}

export function search(items, q) {
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  return items.filter(it => words.every(w => it.text.toLowerCase().includes(w)));
}

export async function render(main, ctx) {
  const q = ctx.query.q || '';
  ctx.crumbs([['Search', '']]);
  const res = search(searchIndex(ctx.data), q);
  add(main, h('h1', null, `Search results for "${q}"`), h('p', { role: 'status' }, `${res.length} result${res.length === 1 ? '' : 's'}.`),
    h('ul', { class: 'result-list' }, res.slice(0, 200).map(r => h('li', null, h('span', { class: 'chip' }, r.kind), ' ', h('a', { href: r.href }, r.label)))));
}
