// Schema and consistency checks for the public data files.
import { readFileSync, readdirSync } from 'node:fs';
import { suite, ok, eq } from './harness.mjs';

const root = new URL('../data/', import.meta.url);
const J = p => JSON.parse(readFileSync(new URL(p, root), 'utf8'));

export function run() {
  suite('data');
  const units = J('units.json').units;
  const outcomes = J('outcomes.json');
  const idx = J('lessons/index.json');
  const res = J('resources-public.json').resources;
  const presets = J('presets.json').presets;
  const paths = J('pathways.json');
  const ts = J('tsection.json');
  const oIds = new Set(outcomes.outcomes.map(o => o.id));
  const rIds = new Set(res.map(r => r.id));

  eq(units.length, 5, 'five units');
  eq(outcomes.outcomes.length, 110, '110 outcomes');
  eq(outcomes.courseObjectives.length, 4, 'four course objectives');
  ok(oIds.has('VA-A3e'), 'VA-A3e present');
  eq(idx.lessons.length, 35, '35 core lessons');
  eq(new Set(idx.lessons.map(l => l.id)).size, 35, 'lesson IDs unique');

  // every outcome is covered by a core lesson
  const covered = new Set(idx.lessons.flatMap(l => l.outcomes));
  const missing = [...oIds].filter(o => !covered.has(o));
  eq(missing.length, 0, 'all outcomes covered by core lessons ' + missing.join(','));
  for (const l of idx.lessons) {
    for (const o of l.outcomes) ok(oIds.has(o), `${l.id} outcome ${o} exists`);
    for (const r of l.resources) ok(rIds.has(r), `${l.id} resource ${r} is public`);
  }
  for (const u of units) ok(u.lessons.every(id => idx.lessons.some(l => l.id === id)), `unit ${u.code} lessons exist`);

  // full lesson files
  const files = readdirSync(new URL('lessons/', root)).filter(f => f !== 'index.json' && f !== 'combined.json');
  eq(files.length, 36, '35 core lessons plus the T-hour session');
  for (const l of idx.lessons) {
    eq(l.content, 'full', `${l.id} has a full plan`);
    ok(files.includes(l.id + '.json'), `${l.id} lesson file exists`);
  }
  const presetIds = new Set(presets.map(p => p.id));
  for (const f of files) {
    const L = J('lessons/' + f);
    if (L.kind !== 'T-hour intervention') {
      const meta = idx.lessons.find(l => l.id === L.id);
      eq(JSON.stringify(L.outcomes), JSON.stringify(meta.outcomes), `${L.id} outcomes match the approved outline`);
      eq(L.title, meta.title, `${L.id} title matches the approved outline`);
      if (!/Gate 3/.test(L.review.status)) ok(meta.resources.every(r => [...L.materials, ...L.practice].some(m => m.resource === r)), `${L.id} lists its approved materials`); // Gate 3 prototypes were reviewed as approved
      ok(L.plans['50'] && L.plans['75'], `${L.id} has 50- and 75-minute plans`);
      ok(L.tExtension && L.tExtension.activities.length >= 2, `${L.id} has a 105T extension`);
    }
    for (const p of L.demo.presets) ok(presetIds.has(p.id), `${L.id} preset ${p.id} is published`);
    for (const o of L.outcomes) ok(oIds.has(o), `${L.id} outcome ${o}`);
    for (const m of [...L.materials, ...L.practice]) ok(rIds.has(m.resource), `${L.id} cites public resource ${m.resource}`);
    for (const [k, segs] of Object.entries(L.plans)) {
      eq(segs.reduce((a, s) => a + s.min, 0), Number(k), `${L.id} ${k}-minute plan totals ${k}`);
      for (const s of segs) if (s.demo) ok(L.demo.presets.some(p => p.id === s.demo), `${L.id} demo ${s.demo} exists`);
    }
    if (L.tExtension) eq(L.tExtension.activities.reduce((a, x) => a + x.minutes, 0), L.tExtension.minutes, `${L.id} T extension minutes`);
    ok(L.mathChecks.length > 0 && L.mathChecks.every(c => c.passed), `${L.id} math checks all passed`);
    ok(L.exit.length >= 2 && L.checks.length >= 2, `${L.id} has checks and exit ticket`);
  }

  // resources: only public statuses, no paths
  for (const r of res) {
    ok(['Publicly usable', 'Publicly referenceable'].includes(r.status), `${r.id} status ${r.status}`);
    ok(!('relativePath' in r) && !('allPaths' in r) && !('path' in r), `${r.id} has no file path`);
    if (r.availability === 'public-link') ok(/^https:\/\//.test(r.url), `${r.id} public link is https`);
  }
  eq(res.length, 96, '96 public resource records');

  // presets
  eq(presets.length, 98, '98 demonstration presets');
  eq(new Set(presets.map(p => p.id)).size, 98, 'preset IDs unique');
  for (const p of presets) ok(p.expectedSummary && p.expectedSummary.interpret, `preset ${p.id} has prompts`);

  // combined 75-minute plans (compact form)
  const comb = J('lessons/combined.json').combined;
  eq(comb.length, 5, 'five combined plans');
  for (const c of comb) {
    ok(paths.compactPairs.some(p => p.join('+') === c.lessons.join('+')), `${c.id} is an approved compact pair`);
    eq(c.plan.reduce((a, s) => a + s.min, 0), 75, `${c.id} totals 75 minutes`);
    ok(c.presets.every(id => presetIds.has(id)), `${c.id} presets exist`);
    ok(c.mathChecks.length > 0 && c.mathChecks.every(x => x.passed), `${c.id} math checks passed`);
    for (const m of c.practice) ok(rIds.has(m.resource), `${c.id} cites public resource ${m.resource}`);
  }

  // pathways and T-section
  eq(paths.compactPairs.length, 5, 'five compact pairs');
  for (const st of ts.structures) eq(st.segments.reduce((a, s) => a + s[1], 0), 50, `T structure ${st.id} totals 50`);
  for (const ids of Object.values(ts.worksheets)) for (const r of ids) ok(rIds.has(r), `T worksheet ${r} is public`);
}
