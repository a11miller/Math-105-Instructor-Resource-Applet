// Semester Pathway Builder logic (no DOM): rules, capacity, and calendar generation.
// Rules and numbers come from data/pathways.json and data/units.json (decisions CR-09, G2-04, G2-05, G2-08, G2-10).

export function checkRules(units, rules) {
  const sel = new Set(units);
  const out = [];
  out.push({ ok: sel.has('GF'), text: 'Growth Models and Personal Finance is included (required).' });
  out.push({ ok: sel.has('ST') || sel.has('PR'), text: 'Statistics or Probability is included.' });
  out.push({ ok: sel.size >= rules.minUnits, text: 'At least three units are selected.' });
  out.push({ ok: sel.size <= rules.recommendedMax, warn: sel.size > rules.recommendedMax, text: sel.size > rules.recommendedMax ? 'Five units are discouraged.' : 'Three or four units (recommended).' });
  return { items: out, valid: out.slice(0, 3).every(r => r.ok), fiveUnits: sel.size > rules.recommendedMax };
}

// dates: ISO yyyy-mm-dd strings; days: array of weekday numbers (0 = Sunday)
export function meetingDates(start, end, days, skip = []) {
  const out = [];
  const skipSet = new Set(skip);
  const d = new Date(start + 'T12:00:00Z'), e = new Date(end + 'T12:00:00Z');
  if (isNaN(d) || isNaN(e) || e < d) return out;
  for (let k = 0; k < 400 && d <= e; k++) {
    const iso = d.toISOString().slice(0, 10);
    if (days.includes(d.getUTCDay()) && !skipSet.has(iso)) out.push(iso);
    d.setUTCDate(d.getUTCDate() + 1);
  }
  return out;
}

export function weekdayDates(start, end, day, skip = []) {
  return meetingDates(start, end, [day], skip);
}

// Build the ordered list of meetings.
// opts: {length: 50|75, units: [...order], unitData: Map code -> unit, lessonsOff: Set, compact: bool, pairs, midtermAfter: index (unit position, 1-based), meetings: number}
export function buildSequence(opts) {
  const { length, units, unitData, lessonsOff, compact, pairs, midtermAfter, practiceMode } = opts;
  const seq = [{ kind: 'intro', label: 'Introduction and syllabus' }];
  const pairMap = new Map(pairs.map(([a, b]) => [a, b]));
  units.forEach((code, ui) => {
    const u = unitData.get(code);
    const lessons = u.lessons.filter(id => !lessonsOff.has(id));
    let items = [];
    for (let i = 0; i < lessons.length; i++) {
      const id = lessons[i], nxt = lessons[i + 1];
      if (length === 75 && compact && pairMap.get(id) === nxt) { items.push({ kind: 'lesson', ids: [id, nxt], unit: code, combined: true }); i++; }
      else items.push({ kind: 'lesson', ids: [id], unit: code });
    }
    if (length === 50) {
      const practiceTotal = practiceMode === 'standard' ? Math.max(0, u.std50 - lessons.length) : 1;
      const out = [];
      let used = 0;
      items.forEach((it, k) => {
        out.push(it);
        if ((k + 1) % 2 === 0 && used < practiceTotal && k < items.length - 1) { out.push({ kind: 'practice', unit: code, label: `Practice day (${u.name})` }); used++; }
      });
      while (used < practiceTotal) { out.push({ kind: 'practice', unit: code, label: `Practice day (${u.name})` }); used++; }
      items = out;
    }
    seq.push(...items);
    if (ui + 1 === midtermAfter) seq.push({ kind: 'review', label: 'Midterm review' }, { kind: 'exam', label: 'Midterm exam' });
  });
  seq.push({ kind: 'review', label: 'Final exam review' });
  return seq;
}

// Capacity state for the chosen units.
export function capacity({ length, units, unitData, lessonsOff, pairs, meetings, nonInstructional = 4, switchable = [] }) {
  const lessonCount = units.reduce((a, c) => a + unitData.get(c).lessons.filter(id => !lessonsOff.has(id)).length, 0);
  const available = meetings - nonInstructional;
  if (length === 50) {
    const standard = units.reduce((a, c) => a + Math.max(unitData.get(c).std50, unitData.get(c).lessons.filter(id => !lessonsOff.has(id)).length), 0);
    const minimal = lessonCount + units.length;
    const state = standard <= available ? 'Fits' : minimal <= available ? 'Tight' : 'Over';
    return { state, need: state === 'Fits' ? standard : minimal, standard, minimal, available, lessonCount, practiceMode: state === 'Fits' ? 'standard' : 'minimal' };
  }
  const merged = pairs.filter(([a, b]) => units.includes(a.slice(0, 2)) && !lessonsOff.has(a) && !lessonsOff.has(b)).length;
  const canSwitch = switchable.filter(id => units.includes(id.slice(0, 2)) && !lessonsOff.has(id)).length;
  const compactNeed = lessonCount - merged - canSwitch;
  const state = lessonCount <= available - 1 ? 'Fits' : (lessonCount <= available || compactNeed <= available) ? 'Tight' : 'Over';
  return { state, need: lessonCount, compactNeed, available, lessonCount, useCompact: lessonCount > available };
}

// iCalendar text (all-day events), CRLF line endings, escaped text.
export function toICS(rows, title) {
  const esc = s => String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//MATH 105 Instructor Course Studio//EN', 'CALSCALE:GREGORIAN'];
  rows.forEach((r, i) => {
    const d = r.date.replace(/-/g, '');
    const next = new Date(r.date + 'T12:00:00Z'); next.setUTCDate(next.getUTCDate() + 1);
    lines.push('BEGIN:VEVENT', `UID:${d}-${i}@math105-course-studio`, `DTSTAMP:${d}T000000Z`, `DTSTART;VALUE=DATE:${d}`, `DTEND;VALUE=DATE:${next.toISOString().slice(0, 10).replace(/-/g, '')}`, `SUMMARY:${esc(title + ': ' + r.label)}`, 'END:VEVENT');
  });
  lines.push('END:VCALENDAR');
  return lines.join('\r\n') + '\r\n';
}

export function toCSV(rows) {
  const q = s => `"${String(s).replace(/"/g, '""')}"`;
  return ['Week,Date,Day,Meeting,Outcomes', ...rows.map(r => [r.week, r.date, r.day, r.label, r.outcomes].map(q).join(','))].join('\r\n') + '\r\n';
}
