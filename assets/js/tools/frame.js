// Shared frame for the seven demonstration tools: presets, the four phases, live summary, table toggle.
import { h, clear, tabs, announce, debounce, button, add } from '../lib/dom.js';

const PHASES = [['explore', 'Explore'], ['explain', 'Explain'], ['interpret', 'Interpret'], ['evaluate', 'Evaluate']];

export function splitAnswer(text) {
  const m = /^(.*?)\s*\(([^()]*(?:\([^()]*\)[^()]*)*)\)\s*\.?$/.exec(text || '');
  if (m && m[1].length > 10) return [m[1], m[2]];
  return [text, null];
}

function promptBlock(text) {
  const [q, a] = splitAnswer(text);
  const box = h('div', { class: 'reveal-box' }, h('p', null, q));
  if (a) {
    const ans = h('p', { class: 'answer', hidden: true }, a);
    const b = button('Reveal', () => { ans.hidden = !ans.hidden; b.textContent = ans.hidden ? 'Reveal' : 'Hide'; b.setAttribute('aria-expanded', String(!ans.hidden)); }, { class: 'btn small secondary' });
    b.setAttribute('aria-expanded', 'false');
    add(box, b, ans);
  }
  return box;
}

export async function mountTool(main, ctx, spec) {
  const presets = ctx.data.presets.presets.filter(p => spec.presetTools.some(t => p.tool.startsWith(t)));
  let preset = presets.find(p => p.id === ctx.query.preset) || null;
  let state = preset ? fromPreset(spec, preset) : spec.defaultState();
  let pristine = true;
  let phase = PHASES.some(p => p[0] === ctx.query.phase) ? ctx.query.phase : 'explore';
  let showTable = false;

  ctx.crumbs([['Demonstration Lab', '#/lab'], [spec.name, '']]);
  add(main, h('h1', null, spec.name), h('p', { class: 'lede instructor-only' }, spec.blurb));

  const select = h('select', { id: 'preset-select' }, h('option', { value: '' }, 'Custom (start from defaults)'),
    presets.map(p => h('option', { value: p.id, selected: preset && p.id === preset.id }, `${p.lesson}: ${p.title}`)));
  select.addEventListener('change', () => {
    preset = presets.find(p => p.id === select.value) || null;
    state = preset ? fromPreset(spec, preset) : spec.defaultState();
    pristine = true;
    rebuildInputs(); update();
  });
  const lessonLink = h('span');
  add(main, h('div', { class: 'btn-row no-print' }, h('label', { for: 'preset-select' }, 'Preset: '), select,
    button('Reset', () => { state = preset ? fromPreset(spec, preset) : spec.defaultState(); pristine = true; rebuildInputs(); update(); }, { class: 'btn small secondary' }),
    button('Show as table', e => { showTable = !showTable; e.currentTarget.textContent = showTable ? 'Show as graph' : 'Show as table'; update(); }, { class: 'btn small secondary' }),
    lessonLink));

  const phaseHost = h('div');
  const inputs = h('div', { class: 'inputs', role: 'group', 'aria-label': 'Inputs' });
  const visual = h('div', { class: 'visual' });
  const summary = h('p', { class: 'summary', id: 'tool-summary' });
  const panel = h('div', { class: 'phase-panel', role: 'tabpanel' });
  add(main, phaseHost, h('div', { class: 'tool' }, inputs, h('div', null, summary, visual), panel));

  function renderTabs() {
    add(clear(phaseHost), tabs(PHASES, k => { phase = k; renderTabs(); renderPanel(); const t = document.getElementById('tab-' + k); if (t) t.focus(); }, phase));
    panel.setAttribute('aria-labelledby', 'tab-' + phase);
  }
  let result = null;
  function rebuildInputs() {
    clear(inputs);
    spec.renderInputs(inputs, state, onInput, () => { rebuildInputs(); update(); });
    clear(lessonLink);
    if (preset) add(lessonLink, h('a', { href: `#/lessons/${preset.lesson}` }, `Open lesson ${preset.lesson}`));
  }
  const announceLater = debounce(() => announce(summary.textContent), 700);
  function onInput(patch) {
    Object.assign(state, patch);
    pristine = false;
    update();
    announceLater();
  }
  function update() {
    try {
      result = spec.compute(state);
      clear(visual);
      summary.textContent = spec.summary(result, state);
      if (showTable) add(visual, spec.table(result, state));
      else add(visual, spec.visual(result, state));
    } catch (e) {
      result = null;
      add(clear(visual), h('p', { class: 'notice bad', role: 'alert' }, e.message));
      summary.textContent = '';
    }
    renderPanel();
  }
  function renderPanel() {
    clear(panel);
    if (phase === 'explore') add(panel, h('h2', null, 'Explore'), h('p', null, 'Change the inputs and watch the results update. Use "Show as table" for the numbers behind the graph.'),
      preset ? h('p', { class: 'instructor-only' }, h('strong', null, 'Preset suggestion: '), lessonText(preset, 'explore')) : null);
    if (phase === 'explain') {
      add(panel, h('h2', null, 'Explain'));
      if (result) add(panel, h('ol', { class: 'steps' }, spec.explain(result, state).map(st => h('li', null, st))));
    }
    if (phase === 'interpret' || phase === 'evaluate') {
      add(panel, h('h2', null, phase === 'interpret' ? 'Interpret' : 'Evaluate'));
      if (!preset) add(panel, h('p', null, 'Interpret and Evaluate prompts come with each preset. Choose a preset above.'));
      else {
        if (!pristine) add(panel, h('p', { class: 'notice warn' }, 'These prompts were written for the preset\'s original values. Press Reset to return to them.'));
        add(panel, promptBlock(lessonText(preset, phase)));
      }
    }
  }
  function lessonText(p, key) {
    const t = spec.presetText ? spec.presetText(p, key) : null;
    return t || (key === 'interpret' ? p.expectedSummary.interpret : key === 'explore' ? p.title : p.expectedSummary.explain);
  }
  renderTabs();
  rebuildInputs();
  update();
}

// Evaluate and explore prompts live in the lesson files; load them for the preset's lesson.
export async function presetTexts(presets, loadLesson) {
  const out = new Map();
  const lessons = [...new Set(presets.map(p => p.lesson))];
  for (const id of lessons) {
    try {
      const L = await loadLesson(id);
      for (const p of L.demo.presets) out.set(id + '/' + p.id, p);
    } catch (e) { /* lesson file missing: fall back to summaries */ }
  }
  return out;
}

// A preset either carries the tool's state directly (`state`) or is converted by the tool.
function fromPreset(spec, p) {
  return p.state ? { ...spec.defaultState(), ...JSON.parse(JSON.stringify(p.state)) } : spec.fromPreset(p);
}
