// Device storage. Every key uses the approved prefix. Storage can be unavailable
// (private browsing, embedded frames), so every call is wrapped.
export const PREFIX = 'math105-instructor-studio-v1-';
const memory = new Map();

function ls() {
  try {
    const t = '__t';
    window.localStorage.setItem(PREFIX + t, '1');
    window.localStorage.removeItem(PREFIX + t);
    return window.localStorage;
  } catch (e) {
    return null;
  }
}

export function get(key, fallback = null) {
  const st = ls();
  try {
    const raw = st ? st.getItem(PREFIX + key) : memory.get(key);
    return raw == null ? fallback : JSON.parse(raw);
  } catch (e) {
    return fallback;
  }
}

export function set(key, value) {
  const raw = JSON.stringify(value);
  const st = ls();
  try {
    if (st) st.setItem(PREFIX + key, raw);
    else memory.set(key, raw);
    return true;
  } catch (e) {
    memory.set(key, raw);
    return false;
  }
}

export function remove(key) {
  const st = ls();
  try { if (st) st.removeItem(PREFIX + key); } catch (e) { /* ignore */ }
  memory.delete(key);
}

export function keys() {
  const st = ls();
  const out = [];
  if (st) {
    for (let i = 0; i < st.length; i++) {
      const k = st.key(i);
      if (k && k.startsWith(PREFIX)) out.push(k.slice(PREFIX.length));
    }
  } else out.push(...memory.keys());
  return out.sort();
}

export function exportAll() {
  const data = {};
  for (const k of keys()) data[k] = get(k);
  return { app: 'math105-instructor-studio', version: 1, exported: new Date().toISOString(), data };
}

export function importAll(obj) {
  if (!obj || obj.app !== 'math105-instructor-studio' || typeof obj.data !== 'object') throw new Error('This file is not a Course Studio export.');
  let n = 0;
  for (const [k, v] of Object.entries(obj.data)) {
    if (!/^[a-z0-9-]+$/i.test(k)) continue;
    set(k, v);
    n++;
  }
  return n;
}

export function clearAll() {
  for (const k of keys()) remove(k);
}

export function available() {
  return ls() !== null;
}
