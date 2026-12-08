import { patterns } from '../src/data/patterns';
import { validatePattern } from '../src/lib/geometry';
import { writeFile, mkdir } from 'node:fs/promises';
const reports = patterns.map(validatePattern);
await mkdir('artifacts', { recursive: true });
await writeFile('artifacts/geometry-validation.json', JSON.stringify(reports, null, 2));
for (const r of reports)
  console.log(`${r.valid ? 'PASS' : 'FAIL'} ${r.id}: ${r.warnings.length} fabrication cautions`);
if (reports.some((r) => !r.valid)) process.exitCode = 1;
