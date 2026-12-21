import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

process.chdir(fileURLToPath(new URL('../', import.meta.url)));
const site = 'https://stainora.com';
const mode = process.argv[2];
assert(
  ['build-check', 'deploy', 'live-check'].includes(mode),
  'Specify build-check, deploy or live-check',
);

async function verify(live) {
  async function read(path) {
    if (!live)
      return readFileSync('dist' + path + (path.endsWith('/') ? 'index.html' : ''), 'utf8');
    const response = await fetch(site + path, {
      redirect: 'manual',
      signal: AbortSignal.timeout(15000),
    });
    assert.equal(response.status, 200, path + ' returned ' + response.status);
    return response.text();
  }
  const html = await read('/premium/');
  const cards = [...html.matchAll(/<footer\b[^>]*>(.*?)<\/footer>/gs)]
    .map((m) => m[1])
    .filter((c) => c.includes('rzp.io'));
  assert.equal(cards.length, 7, 'Expected seven buy buttons');
  const single = ['₹249/$3', 'ZtdjJtv'];
  const expected = [...Array(5).fill(single), ['₹849/$10', 'go0kIFG'], ['₹1,699/$20', 'UeYgwi3']];
  expected.forEach(([price, key], i) => {
    assert(
      cards[i].includes(price) && cards[i].includes('href="https://rzp.io/rzp/' + key + '"'),
      'Check price and payment link on card ' + (i + 1),
    );
  });
  for (const path of ['/sitemap.xml', '/llms.txt'])
    assert((await read(path)).includes(site + '/premium/'), path + ' lacks premium URL');
  console.log(
    'Verified premium prices, seven links, sitemap and llms.txt',
    live ? 'on production' : 'in dist',
  );
}

async function projectName() {
  const {
    CLOUDFLARE_ACCOUNT_ID: id,
    CLOUDFLARE_API_TOKEN: token,
    CLOUDFLARE_PROJECT_NAME: name,
  } = process.env;
  const missing = ['CLOUDFLARE_ACCOUNT_ID', 'CLOUDFLARE_API_TOKEN'].filter(
    (key) => !process.env[key],
  );
  if (missing.length) throw Error('Missing GitHub production secrets: ' + missing.join(', '));
  assert.match(id, /^[a-f0-9]{32}$/i);
  const matches = [];
  for (let page = 1; ; page++) {
    const response = await fetch(
      'https://api.cloudflare.com/client/v4/accounts/' +
        id +
        '/pages/projects?page=' +
        page +
        '&per_page=10',
      {
        headers: { Authorization: 'Bearer ' + token },
        redirect: 'error',
        signal: AbortSignal.timeout(20000),
      },
    );
    if (!response.ok)
      throw Error('Cloudflare Pages project lookup failed: HTTP ' + response.status);
    const { result, result_info: info } = await response.json();
    matches.push(...result.filter((p) => p.domains?.includes('stainora.com')));
    if (!result.length || page >= (info?.total_pages ?? 1)) break;
  }
  assert.equal(matches.length, 1, 'Expected exactly one Pages project serving stainora.com');
  const target = matches[0];
  assert.equal(target.production_branch, 'main', 'Unexpected production branch');
  if (name) assert.equal(target.name, name, 'Configured project differs from production');
  return target.name;
}

if (mode === 'live-check') {
  for (let attempt = 1; ; attempt++) {
    try {
      await verify(true);
      break;
    } catch (error) {
      if (attempt === 12) throw error;
      await new Promise((resolve) => setTimeout(resolve, 10000));
    }
  }
} else {
  assert(
    existsSync('functions/api/[[path]].ts') && existsSync('wrangler.toml'),
    'Missing Pages Functions or configuration',
  );
  assert(!existsSync('dist/_worker.js'), 'A standalone Worker would bypass Functions');
  await verify(false);
  if (mode === 'deploy') {
    const project = await projectName();
    // Run in the checkout root. Wrangler reads pages_build_output_dir and bundles functions/.
    execFileSync(
      'node_modules/.bin/wrangler',
      ['pages', 'deploy', '--project-name', project, '--branch', 'main'],
      { stdio: 'inherit' },
    );
  }
}
