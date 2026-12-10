// DOM helpers. All text goes through textContent; HTML strings are never parsed.
const SVGNS = 'http://www.w3.org/2000/svg';
const MATHNS = 'http://www.w3.org/1998/Math/MathML';

export function h(tag, attrs, ...kids) {
  const el = document.createElement(tag);
  setAttrs(el, attrs);
  append(el, kids);
  return el;
}

export function s(tag, attrs, ...kids) {
  const el = document.createElementNS(SVGNS, tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === null || v === undefined || v === false) continue;
    el.setAttribute(k, String(v));
  }
  append(el, kids);
  return el;
}

function setAttrs(el, attrs) {
  if (!attrs) return;
  for (const [k, v] of Object.entries(attrs)) {
    if (v === null || v === undefined || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'text') el.textContent = v;
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
    else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
    else if (k === 'value') el.value = v;
    else if (k === 'checked') el.checked = !!v;
    else if (v === true) el.setAttribute(k, '');
    else el.setAttribute(k, String(v));
  }
}

function append(el, kids) {
  for (const k of kids.flat(Infinity)) {
    if (k === null || k === undefined || k === false) continue;
    el.appendChild(k instanceof Node ? k : document.createTextNode(String(k)));
  }
}

// Append children, flattening arrays and skipping null/false (native append would print them).
export function add(el, ...kids) {
  append(el, kids);
  return el;
}

export function clear(el) {
  while (el.firstChild) el.removeChild(el.firstChild);
  return el;
}

export function table(caption, cols, rows, opts = {}) {
  const t = h('table', { class: opts.class || 'data' });
  if (caption) t.appendChild(h('caption', null, caption));
  const thead = h('thead', null, h('tr', null, cols.map(c => h('th', { scope: 'col' }, c))));
  const tbody = h('tbody', null, rows.map(r => h('tr', null, r.map((c, i) => (i === 0 && opts.rowHeaders) ? h('th', { scope: 'row' }, c) : h('td', null, c)))));
  t.append(thead, tbody);
  return h('div', { class: 'table-wrap', tabindex: '0', role: 'region', 'aria-label': caption || 'Table' }, t);
}

let liveEl = null;
export function announce(msg) {
  if (!liveEl) liveEl = document.getElementById('live');
  if (!liveEl) return;
  liveEl.textContent = '';
  setTimeout(() => { liveEl.textContent = msg; }, 60);
}

export function debounce(fn, ms = 400) {
  let t;
  return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); };
}

export function download(filename, text, type = 'text/plain') {
  const blob = new Blob([text], { type });
  const url = URL.createObjectURL(blob);
  const a = h('a', { href: url, download: filename });
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// Minimal MathML from a plain-text formula: shows the formula as math with an accessible label.
// The text form stays the source of truth; MathML is presentation.
export function formula(text, label) {
  const m = document.createElementNS(MATHNS, 'math');
  m.setAttribute('display', 'block');
  const row = document.createElementNS(MATHNS, 'mrow');
  for (const tok of text.match(/[A-Za-z]+_\([^)]*\)|[A-Za-z]+_[A-Za-z0-9]+|\^\([^)]*\)|\^[A-Za-z0-9.]+|[0-9.,]+|[A-Za-z]+|\S/g) || []) {
    let node;
    if (/^\^/.test(tok)) {
      const last = row.lastChild;
      const sup = document.createElementNS(MATHNS, 'msup');
      const base = last || document.createElementNS(MATHNS, 'mrow');
      if (last) row.removeChild(last);
      sup.appendChild(base);
      sup.appendChild(mtext(tok.replace(/^\^\(?|\)$/g, ''), 'mn'));
      node = sup;
    } else if (/_/.test(tok)) {
      const [b, sub] = tok.split('_');
      node = document.createElementNS(MATHNS, 'msub');
      node.appendChild(mtext(b, 'mi'));
      node.appendChild(mtext(sub.replace(/^\(|\)$/g, ''), 'mi'));
    } else if (/^[0-9.,]+$/.test(tok)) node = mtext(tok, 'mn');
    else if (/^[A-Za-z]+$/.test(tok)) node = mtext(tok, tok.length > 1 && tok !== 'PMT' ? 'mtext' : 'mi');
    else node = mtext(tok, 'mo');
    row.appendChild(node);
  }
  m.appendChild(row);
  const wrap = h('div', { class: 'formula' });
  m.setAttribute('aria-hidden', 'true');
  wrap.appendChild(m);
  wrap.appendChild(h('span', { class: 'formula-text' }, text));
  if (label) wrap.setAttribute('aria-label', label);
  return wrap;
}

function mtext(t, kind) {
  const e = document.createElementNS(MATHNS, kind);
  e.textContent = t;
  return e;
}

export function field(label, input, hint) {
  const id = input.id || ('f' + Math.random().toString(36).slice(2, 9));
  input.id = id;
  return h('div', { class: 'field' }, h('label', { for: id }, label), input, hint ? h('span', { class: 'hint' }, hint) : null);
}

export function numInput(value, opts = {}) {
  return h('input', { type: 'number', inputmode: 'decimal', value: String(value), step: opts.step || 'any', min: opts.min, max: opts.max, class: 'num' });
}

export function button(label, onclick, opts = {}) {
  return h('button', { type: 'button', class: opts.class || 'btn', onclick, 'aria-pressed': opts.pressed, title: opts.title }, label);
}

export function tabs(items, onSelect, selected) {
  const list = h('div', { role: 'tablist', class: 'tabs' });
  const btns = items.map(([key, label]) => {
    const b = h('button', { role: 'tab', type: 'button', id: 'tab-' + key, 'aria-selected': String(key === selected), tabindex: key === selected ? '0' : '-1', 'data-key': key }, label);
    b.addEventListener('click', () => onSelect(key));
    b.addEventListener('keydown', e => {
      const i = btns.indexOf(b);
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        const n = btns[(i + (e.key === 'ArrowRight' ? 1 : btns.length - 1)) % btns.length];
        n.focus();
        onSelect(n.dataset.key);
      }
    });
    return b;
  });
  list.append(...btns);
  return list;
}
