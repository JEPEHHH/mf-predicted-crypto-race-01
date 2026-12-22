// Sandbox entrypoint for predicted-crypto-race-01 (Node 22, standard library only).
// Deterministic, offline: copies PREDICTED.json from MAKEFUN_BOT_DIR (default /bot)
// into MAKEFUN_OUTPUT_DIR (default /output). No network, no secrets, no dependencies.

import { copyFileSync, existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(OUTPUT_DIR, { recursive: true });

const src = join(BOT_DIR, 'PREDICTED.json');
const dst = join(OUTPUT_DIR, 'PREDICTED.json');

if (!existsSync(src)) {
  console.error(`PREDICTED.json not found under ${BOT_DIR}`);
  process.exit(1);
}

try {
  copyFileSync(src, dst);
} catch (err) {
  console.error(`could not copy ${src} -> ${dst}: ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
}
