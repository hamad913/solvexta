import { readdirSync, readFileSync } from 'node:fs';
import { resolve, extname } from 'node:path';

const roots = [
  resolve(import.meta.dirname, '../frontend/src/content'),
  resolve(import.meta.dirname, '../frontend/src/pages'),
];
const placeholder = 'FOUNDER_TO_CONFIRM';
const errors = [];

function scan(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const fullPath = resolve(directory, entry.name);
    if (entry.isDirectory()) {
      scan(fullPath);
    } else if (['.js', '.html', '.json'].includes(extname(entry.name))) {
      const text = readFileSync(fullPath, 'utf8');
      if (text.includes(placeholder)) errors.push(fullPath);
    }
  }
}

roots.forEach(scan);
if (errors.length) {
  console.error(`Production build blocked: ${placeholder} found in published content:\n${errors.join('\n')}`);
  process.exit(1);
}
console.log('Published content check passed.');
