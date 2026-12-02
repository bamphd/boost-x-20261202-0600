// Boost-X entry program (Node 22, standard library only).
//
// The entry itself is the list of X posts in POSTS.json at the repository
// root: posts from one public account, each quoting a different recent
// @makefunai post, carrying make.fun / @makefunai and the entrant's play
// code. The house reads POSTS.json from the repository and reads each
// post's reposts, quotes and likes from X; nothing this program writes is
// scored. Its whole job is to copy POSTS.json to the output directory and
// exit 0, byte-identical on every run.
//
// Outside the grader's container, MAKEFUN_BOT_DIR and MAKEFUN_OUTPUT_DIR
// stand in for /bot and /output:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const POSTS_FILE = 'POSTS.json';

function fail(message: string): never {
  console.error(`boost-x: ${message}`);
  process.exit(1);
}

let raw: Buffer;
try {
  raw = readFileSync(join(BOT_DIR, POSTS_FILE));
} catch (err) {
  fail(`cannot read ${POSTS_FILE} from ${BOT_DIR}: ${(err as Error).message}`);
}

let parsed: unknown;
try {
  parsed = JSON.parse(raw.toString('utf8'));
} catch (err) {
  fail(`${POSTS_FILE} is not valid JSON: ${(err as Error).message}`);
}

const posts = (parsed as { posts?: unknown }).posts;
if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
  fail(`${POSTS_FILE} must hold a "posts" list of 1 to 4 addresses`);
}
for (const post of posts) {
  if (typeof post !== 'string' || !/^https:\/\/(www\.|mobile\.)?(x|twitter)\.com\/[^/]+\/status\/\d+/.test(post)) {
    fail(`${POSTS_FILE} holds an address that is not an X post URL: ${String(post)}`);
  }
}

try {
  mkdirSync(OUTPUT_DIR, { recursive: true });
  writeFileSync(join(OUTPUT_DIR, POSTS_FILE), raw);
} catch (err) {
  fail(`cannot write ${POSTS_FILE} to ${OUTPUT_DIR}: ${(err as Error).message}`);
}
