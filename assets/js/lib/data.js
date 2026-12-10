// Loads the public JSON data with relative paths (works from a GitHub Pages subdirectory).
const cache = new Map();

export async function load(name) {
  if (cache.has(name)) return cache.get(name);
  const p = fetch(`./data/${name}`, { cache: 'no-cache' }).then(r => {
    if (!r.ok) throw new Error(`Could not load ${name} (${r.status})`);
    return r.json();
  });
  cache.set(name, p);
  try {
    return await p;
  } catch (e) {
    cache.delete(name);
    throw e;
  }
}

export async function core() {
  const [units, outcomes, lessons, resources, presets, site] = await Promise.all([
    load('units.json'), load('outcomes.json'), load('lessons/index.json'), load('resources-public.json'), load('presets.json'), load('site.json')]);
  const outcomeById = new Map(outcomes.outcomes.map(o => [o.id, o]));
  const resourceById = new Map(resources.resources.map(r => [r.id, r]));
  const lessonById = new Map(lessons.lessons.map(l => [l.id, l]));
  const unitByCode = new Map(units.units.map(u => [u.code, u]));
  return { units, outcomes, lessons, resources, presets, site, outcomeById, resourceById, lessonById, unitByCode };
}

export function lesson(id) {
  if (!/^[A-Z]{1,2}-\d{2}$/.test(id)) return Promise.reject(new Error('Unknown lesson'));
  return load(`lessons/${id}.json`);
}

export const UNIT_ICON = { GF: '↗', ST: '▥', PR: '⚄', VA: '☑', FD: '◔' };
