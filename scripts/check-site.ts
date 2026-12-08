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
await walk('dist');
const errors: string[] = [];
let links = 0,
  pages = 0;
const titles = new Set<string>();
for (const file of files.filter((x) => x.endsWith('.html'))) {
  pages++;
  const html = await readFile(file, 'utf8');
  const title = html.match(/<title>(.*?)<\/title>/s)?.[1];
  if (!title) errors.push(file + ': missing title');
  if (title && titles.has(title)) errors.push(file + ': duplicate title');
  if (title) titles.add(title);
  if (!html.includes('rel="canonical"')) errors.push(file + ': missing canonical');
  for (const match of html.matchAll(/(?:href|src)="([^"#]+)"/g)) {
    const href = match[1].split('?')[0];
    if (!href.startsWith('/') || href.startsWith('//') || href.startsWith('/api/')) continue;
    links++;
    const candidate = path.join('dist', decodeURIComponent(href));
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
const report = { pages, links, errors };
await writeFile('artifacts/site-validation.json', JSON.stringify(report, null, 2));
console.log(report);
if (errors.length) process.exitCode = 1;
