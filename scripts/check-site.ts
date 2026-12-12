import { readdir, readFile, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
const files: string[] = [];
async function walk(dir: string) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) await walk(p);
    else files.push(p);
  }
}
const root = process.env.SITE_OUT_DIR || 'dist';
await walk(root);
const errors: string[] = [];
let links = 0,
  pages = 0;
const titles = new Set<string>();
for (const file of files.filter((x) => x.endsWith('.html'))) {
  pages++;
  const html = await readFile(file, 'utf8');
  const title = html.match(/<title>(.*?)<\/title>/s)?.[1];
  if (/GlassPattern|glasspattern\.pages\.dev/i.test(html))
    errors.push(file + ': obsolete public branding');
  if (!title) errors.push(file + ': missing title');
  if (title && titles.has(title)) errors.push(file + ': duplicate title');
  if (title) titles.add(title);
  if (!/<meta name="description" content="[^"]{30,}"/.test(html))
    errors.push(file + ': missing or short description');
  if (!/<h1[ >]/.test(html)) errors.push(file + ': missing server-rendered heading');
  if (!html.includes('property="og:image"')) errors.push(file + ': missing social image');
  if (!html.includes('name="robots"')) errors.push(file + ': missing robots policy');
  if (!html.includes('rel="canonical"')) errors.push(file + ': missing canonical');
  for (const match of html.matchAll(/(?:href|src)="([^"#]+)"/g)) {
    const href = match[1].split('?')[0];
    if (!href.startsWith('/') || href.startsWith('//') || href.startsWith('/api/')) continue;
    links++;
    const candidate = path.join(root, decodeURIComponent(href));
    try {
      const s = await stat(candidate);
      if (s.isDirectory()) await stat(path.join(candidate, 'index.html'));
    } catch {
      errors.push(file + ': broken link ' + href);
    }
  }
  for (const m of html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)) {
    try {
      JSON.parse(m[1]);
    } catch {
      errors.push(file + ': invalid structured JSON');
    }
  }
}
const sitemap = await readFile(path.join(root, 'sitemap.xml'), 'utf8');
for (const match of sitemap.matchAll(/<loc>(.*?)<\/loc>/g)) {
  const file = path.join(root, new URL(match[1]).pathname, 'index.html');
  try {
    const html = await readFile(file, 'utf8');
    if (html.includes('content="noindex')) errors.push(file + ': noindex URL included in sitemap');
    if (!html.includes('href="' + match[1] + '"'))
      errors.push(file + ': sitemap/canonical disagreement');
  } catch {
    errors.push(file + ': sitemap points to missing HTML');
  }
}
const report = { pages, links, errors };
await writeFile('artifacts/site-validation.json', JSON.stringify(report, null, 2));
console.log(report);
if (errors.length) process.exitCode = 1;
