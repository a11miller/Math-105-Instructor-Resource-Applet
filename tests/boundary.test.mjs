// Public-content scan: patterns that must never appear anywhere in the public site.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { suite, ok } from './harness.mjs';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const PATTERNS = [
  [/sharepoint\.com\/personal/i, 'personal OneDrive or SharePoint link'],
  [/safelinks\.protection/i, 'Outlook SafeLinks address'],
  [/\bbit\.ly\//i, 'shortened link'],
  [/[A-Za-z0-9._%+-]+@(student\.)?bridgew\.edu/i, 'BSU e-mail address'],
  [/[A-Z]:\\Users\\/, 'local Windows path'],
  [/Claude Access\//, 'archive folder path'],
  [/enrollment key\s*[:=]/i, 'enrollment key value'],
  [/\binnerHTML\b|\bouterHTML\b|insertAdjacentHTML|\beval\(|new Function\(/, 'unsafe DOM or code execution'],
  [/https?:\/\/(?!www\.opentextbookstore\.com|openstax\.org|www\.w3\.org|creativecommons\.org|opensource\.org|YOUR-GITHUB-USERNAME\.github\.io|github\.com\/YOUR-GITHUB-USERNAME\/)[a-z0-9.-]+\.[a-z]{2,}/i, 'link to an unapproved external site'],
];
const SKIP = new Set(['node_modules', '.git']);

function walk(dir, out = []) {
  for (const f of readdirSync(dir)) {
    if (SKIP.has(f)) continue;
    const p = join(dir, f);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.(js|mjs|json|html|css|md|txt|webmanifest)$/.test(f)) out.push(p);
  }
  return out;
}

export function run() {
  suite('boundary');
  const files = walk(ROOT);
  ok(files.length > 10, 'site files found');
  for (const p of files) {
    const rel = relative(ROOT, p);
    if (rel.startsWith('tests/')) continue; // the scanner's own pattern list
    const txt = readFileSync(p, 'utf8');
    for (const [re, why] of PATTERNS) ok(!re.test(txt), `${rel}: ${why}`);
  }
  const res = JSON.parse(readFileSync(join(ROOT, 'data/resources-public.json'), 'utf8')).resources;
  for (const r of res) ok(!/solution|answer key|\bquiz\b|\bexam\b(?! review)/i.test(r.title + ' ' + r.type), `${r.id} is not a key, quiz, or exam`);
}
