import { readdirSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

function walk(directory) {
  const entries = [];

  for (const entry of readdirSync(directory)) {
    const fullPath = join(directory, entry);
    const stats = statSync(fullPath);

    if (stats.isDirectory()) {
      entries.push(...walk(fullPath));
      continue;
    }

    if (extname(fullPath) === '.js') {
      entries.push(fullPath);
    }
  }

  return entries;
}

const files = walk(fileURLToPath(new URL('../src', import.meta.url)));

for (const file of files) {
  execFileSync(process.execPath, ['--check', file], { stdio: 'inherit' });
}

console.log(`Checked ${files.length} source files.`);