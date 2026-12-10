// Turns the built site into one that works from any folder (for previews):
// rewrites root links like href="/p/x/" into relative ones pointing at index.html.
import { readdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { join, relative, dirname, posix } from 'node:path';
const out = process.argv[2] || 'dist';
const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));
for (const file of walk(out).filter((f) => f.endsWith('.html'))) {
  const here = dirname(relative(out, file));
  let s = readFileSync(file, 'utf8');
  s = s.replace(/(href|src)="\/(?!\/)([^"#?]*)([#?][^"]*)?"/g, (m, attr, path, tail = '') => {
    let target = path;
    if (target === '' || target.endsWith('/')) target += 'index.html';
    let rel = posix.relative(here.split('\\').join('/') || '.', target) || 'index.html';
    if (tail.startsWith('#') && rel === posix.basename(file)) rel = '';
    return `${attr}="${rel}${tail}"`;
  });
  writeFileSync(file, s);
}
console.log('preview links rewritten');
