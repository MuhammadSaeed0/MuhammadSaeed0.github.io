// Validates src/content/*.json and lists anything still marked for review.
// Fails (exit 1) only on real errors: missing translations, broken image or
// CV references, duplicate slugs. Placeholders are reported as warnings.
import { readFile, access } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const load = async (f) => JSON.parse(await readFile(path.join(root, 'src/content', f), 'utf8'));
const exists = (p) => access(p).then(() => true, () => false);
const errors = [];
const warnings = [];

// Every {en, ar} pair must have both languages filled in.
function walk(node, where) {
  if (Array.isArray(node)) return node.forEach((n, i) => walk(n, `${where}[${i}]`));
  if (node && typeof node === 'object') {
    const keys = Object.keys(node);
    if (keys.includes('en') && keys.includes('ar') && keys.length === 2) {
      const empty = (v) => v == null || (typeof v === 'string' && !v.trim());
      if (Array.isArray(node.en) && node.en.length !== node.ar.length) errors.push(`${where}: en has ${node.en.length} items, ar has ${node.ar.length}`);
      if (empty(node.en) !== empty(node.ar) && !where.endsWith('.cv')) errors.push(`${where}: missing ${empty(node.en) ? 'en' : 'ar'} translation`);
    }
    for (const k of keys) walk(node[k], `${where}.${k}`);
  }
}

const profile = await load('profile.json');
const projects = await load('projects.json');
const experience = await load('experience.json');
for (const [f, d] of [['profile', profile], ['projects', projects], ['experience', experience], ['skills', await load('skills.json')], ['education', await load('education.json')], ['certifications', await load('certifications.json')]]) walk(d, f);

for (const l of ['en', 'ar']) {
  const cv = profile.cv[l];
  if (cv && !(await exists(path.join(root, 'public', cv)))) errors.push(`profile.cv.${l}: public/${cv} not found`);
}
if (!profile.cv.en && !profile.cv.ar) warnings.push('No CV PDF configured (profile.cv): visitors are offered "request by email".');
for (const s of profile.socials) if (!s.visible || !s.url) warnings.push(`Social link "${s.id}" is hidden (no URL yet).`);

const slugs = new Set();
for (const p of projects) {
  if (slugs.has(p.slug)) errors.push(`Duplicate project slug: ${p.slug}`);
  slugs.add(p.slug);
  if (!/^[a-z0-9-]+$/.test(p.slug)) errors.push(`Project slug must be lowercase-with-dashes: ${p.slug}`);
  for (const img of p.images) if (!(await exists(path.join(root, 'src/assets/projects', img.file)))) errors.push(`${p.slug}: image ${img.file} not found in src/assets/projects`);
  if (!p.images.length) warnings.push(`${p.slug}: no screenshots, a generated cover is used.`);
}
for (const e of experience) if (e.needsReview?.length) warnings.push(`experience "${e.id}" needs review: ${e.needsReview.join(', ')}`);
if (!(await load('education.json')).length) warnings.push('education.json is empty: the Education section is hidden.');

warnings.forEach((w) => console.log(`warn  ${w}`));
errors.forEach((e) => console.log(`ERROR ${e}`));
console.log(`\n${errors.length} error(s), ${warnings.length} placeholder warning(s).`);
process.exit(errors.length ? 1 : 0);
