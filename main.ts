// main.ts — the entry program: copy game/ and screenshots/ to /output and write dossier.json.
// Node 22 standard library only. It runs twice; both runs must write the same bytes.

import { buildDossier } from './vendor/makefun-game.ts';
import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const ROOT = new URL('.', import.meta.url).pathname;

function copyTree(name: string): void {
  const src = join(ROOT, name);
  const dest = join(OUT_DIR, name);
  if (!existsSync(src)) throw new Error(`missing ${name}/ in the repository`);
  cpSync(src, dest, { recursive: true });
}

rmSync(OUT_DIR, { recursive: true, force: true });
mkdirSync(OUT_DIR, { recursive: true });
copyTree('game');
copyTree('screenshots');

const dossier = buildDossier(OUT_DIR, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});
writeFileSync(join(OUT_DIR, 'dossier.json'), dossier);
