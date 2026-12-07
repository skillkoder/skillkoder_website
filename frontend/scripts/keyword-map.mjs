/**
 * Writes docs/keyword-url-map.csv: every indexable URL with the ONE primary
 * keyword it owns, its supporting keywords and its meta fields.
 * Run: node scripts/keyword-map.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.resolve(HERE, '../src');
const rj = (f) => JSON.parse(fs.readFileSync(path.join(SRC, f), 'utf8'));
const { origin, routes } = rj('seo/routes.json');
const courses = rj('content/courses.json').pages;
const files = ['careers', 'locations', 'legal'].map((n) => rj(`content/${n}.json`).pages).flat();
const blog = rj('content/blog.json');
const all = [
  ...routes, ...courses, ...files,
  ...blog.categories.map((c) => ({ path: `/blog/category/${c.slug}`, title: `${c.label} Articles & Guides | SkillKoder Blog`, description: c.description, keywords: c.keywords })),
  ...blog.posts.map((p) => ({ ...p, path: `/blog/${p.slug}` })),
].filter((r) => !r.noindex && !r.path.match(/privacy|terms|refund/));
const q = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
const rows = [['URL', 'Page type', 'Primary keyword', 'Supporting keywords', 'Question keywords (AEO)', 'Search intent', 'Title', 'Meta description']];
for (const r of all) {
  const kw = (r.keywords || '').split(',').map((x) => x.trim()).filter(Boolean);
  const type = r.kind ? `Course (${r.kind})` : r.path.startsWith('/blog') ? 'Blog' : r.path.startsWith('/careers') ? 'Career guide' : /-in-|india/.test(r.path) ? 'City page' : 'Hub / trust';
  rows.push([(r.path === '/' ? origin : origin + r.path) + '/', type, r.seo?.primary || kw[0], (r.seo ? r.seo.secondary : kw.slice(1)).join('; '), (r.seo?.questions || []).join('; '), r.seo?.intent || '', r.title, r.description]);
}
fs.writeFileSync(path.resolve(HERE, '../../docs/keyword-url-map.csv'), rows.map((r) => r.map(q).join(',')).join('\n') + '\n');
console.log('wrote docs/keyword-url-map.csv with', rows.length - 1, 'URLs');
