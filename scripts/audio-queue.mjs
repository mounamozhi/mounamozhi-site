// Lists every poem language version that has no reviewed audio yet.
// Run: node scripts/audio-queue.mjs
// Flow the site expects: generate (TTS tool still to be chosen after testing Sarvam
// Bulbul vs ElevenLabs on five poems) -> save to public/audio/<poem>.<lang>.mp3
// with line timings -> someone listens -> set reviewed: true in the poem file.
// Nothing is generated live, and classical verses are never sent to AI.
import { readdirSync, readFileSync } from 'node:fs';
const dir = new URL('../src/content/poems/', import.meta.url);
for (const f of readdirSync(dir).filter((x) => x.endsWith('.yaml'))) {
  const src = readFileSync(new URL(f, dir), 'utf8');
  for (const l of ['ta', 'hi', 'en']) {
    const hasText = new RegExp(`^  ${l}:`, 'm').test(src);
    const reviewed = new RegExp(`^  ${l}:\\s*\\n(?:    .*\\n)*?    reviewed: true`, 'm').test(src.split(/^audio:/m)[1] ?? '');
    if (hasText && !reviewed) console.log(`${f.replace('.yaml', '')}  ${l}  needs audio`);
  }
}
