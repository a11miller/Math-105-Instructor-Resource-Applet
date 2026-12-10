import { h, add } from '../lib/dom.js';
import { lesson as loadLesson } from '../lib/data.js';
import { mountTool, presetTexts } from '../tools/frame.js';

export const TOOLS = [
  ['growth', 'Growth Explorer', 'Linear and exponential growth: tables, graphs, and solving for unknowns.', 'GF'],
  ['finance', 'Finance Studio', 'Simple and compound interest, savings annuities, loans, and an entry-check panel.', 'GF'],
  ['stats', 'Statistics Explorer', 'Data displays, center and spread, box plots, the normal distribution, and misleading graphs.', 'ST'],
  ['prob', 'Probability Workbench', 'Counting, sample spaces, contingency tables, conditional probability, and expected value.', 'PR'],
  ['voting', 'Voting Lab', 'Preference schedules, four voting methods, and fairness criteria.', 'VA'],
  ['districts', 'District Grid', 'Draw equal-size, connected districts and compare seats with votes (Encouraged; neutral parties A and B).', 'VA'],
  ['apportion', 'Apportionment Lab', 'Quotas and the quota rule; Hamilton, Jefferson, Adams, Webster, and Huntington-Hill.', 'VA'],
  ['fairdiv', 'Fair Division Lab', 'Divider-Chooser, Lone Divider, Last Diminisher, Moving Knife, Sealed Bids, and Adjusted Winner.', 'FD'],
];

export async function render(main, ctx) {
  const key = ctx.params[0];
  const tool = TOOLS.find(t => t[0] === key);
  if (!tool) {
    ctx.crumbs([['Demonstration Lab', '']]);
    add(main, h('h1', null, 'Demonstration Lab'),
      h('p', { class: 'lede' }, 'Each tool has four phases: Explore (change inputs), Explain (step-by-step work), Interpret (what it means), and Evaluate (predict, then check). Lessons open tools with ready-made presets.'),
      h('div', { class: 'grid' }, TOOLS.map(([k, name, blurb, unit]) => h('div', { class: `card unit unit-${unit}` }, h('h2', null, name), h('p', null, blurb), h('a', { class: 'btn', href: `#/lab/${k}` }, 'Open ' + name)))));
    return;
  }
  const mod = await import(`../tools/${key}.js`);
  const spec = mod.spec;
  const presets = ctx.data.presets.presets.filter(p => spec.presetTools.some(t => p.tool.startsWith(t)));
  const texts = await presetTexts(presets, loadLesson);
  spec.presetText = (p, k) => (texts.get(p.lesson + '/' + p.id) || {})[k];
  await mountTool(main, ctx, spec);
}
