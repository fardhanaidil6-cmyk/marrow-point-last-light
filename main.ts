// main.ts — the entry's hand-in program (Node 22, standard library only).
// It copies game/ and screenshots/ from this repository into the output
// directory (or $MAKEFUN_OUTPUT_DIR outside the grader) and writes
// /output/dossier.json with buildDossier from vendor/makefun-game.ts.
// Fix 2026-12-07: never delete the output directory itself — in the grader
// /output is the mount and its parent is read-only, so rmSync threw
// (EACCES/EROFS) and the run exited 1. Only mkdirSync, then copy.
// Both runs write the same bytes: the copy is a plain recursive copy in
// sorted order and the dossier is deterministic over the same inputs.

import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outDir, { recursive: true });
cpSync(join(repoRoot, 'game'), join(outDir, 'game'), { recursive: true });
cpSync(join(repoRoot, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
writeFileSync(
  join(outDir, 'dossier.json'),
  buildDossier(outDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
  }),
);
