import { h } from '../lib/dom.js';
import { UNIT_ICON } from '../lib/data.js';

export function unitTag(code, name) {
  return h('span', { class: `unit-tag unit-${code}` }, h('span', { class: 'icon', 'aria-hidden': 'true' }, UNIT_ICON[code] || '•'), name || code);
}

export function outcomeList(ids, data, opts = {}) {
  return h('ul', { class: 'outcomes' }, ids.map(id => {
    const o = data.outcomeById.get(id);
    return h('li', null, h('strong', null, id + ': '), o ? o.displayWording : '(unknown outcome)', o && o.status !== 'Required (within selected unit)' && opts.showStatus !== false ? h('span', { class: 'chip' }, o.status) : null);
  }));
}

export function availabilityLabel(r) {
  if (!r) return 'Not in the public list';
  if (r.availability === 'public-link') return 'Public link';
  return 'Instructor Blackboard page';
}

export function resourceItem(id, data, extra) {
  const r = data.resourceById.get(id);
  if (!r) return h('li', null, id);
  return h('li', null,
    h('strong', null, r.id), ' ', r.url ? h('a', { href: r.url, rel: 'noopener noreferrer', target: '_blank' }, r.title + ' (opens a new tab)') : r.title,
    ' — ', h('span', { class: 'chip' }, availabilityLabel(r)), r.imageOnly ? h('span', { class: 'chip' }, 'Image-only: not screen-reader accessible') : null,
    extra ? [' ', extra] : null);
}

export function section(title, ...kids) {
  return h('section', null, h('h2', null, title), ...kids);
}

export function statusChip(status) {
  if (!status || status === 'Required') return null;
  return h('span', { class: 'chip' }, status);
}

export const UNIT_ORDER = ['GF', 'ST', 'PR', 'VA', 'FD'];
