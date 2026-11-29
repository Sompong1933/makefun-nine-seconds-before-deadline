// Entry for the make.fun video-on-X bounty "post-x-nine-seconds-before-the-20261129-0600"
// (Node 22, standard library only): it validates POST.json's url is a real X post
// address, then copies POST.json from the repository root to /output/POST.json,
// where the gate reads it. That is all the program has to do. The entry is the
// post itself: a short video about the final seconds before a contest closes,
// posted natively on X from a public account with make.fun / @makefunai and the
// play code in the post's text. Nothing this program writes about the post is scored.
//
// No network, no wall clock, no files outside the repository; the two runs of
// an entry write the same bytes.
//
// Outside the grader's container, MAKEFUN_BOT_DIR and MAKEFUN_OUTPUT_DIR stand
// in for /bot and /output:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const POST_PATH = join(BOT_DIR, 'POST.json');
// Pasted X links often carry tracking params (?s=, ?a=, ...) — accept an
// optional trailing query string or fragment; the address itself is unchanged.
const URL_RE =
  /^https:\/\/(www\.|mobile\.)?(x\.com|twitter\.com)\/[^/]+\/status\/\d+([?#].*)?$/;
const URL_RE_WEB =
  /^https:\/\/(www\.|mobile\.)?(x\.com|twitter\.com)\/i\/web\/status\/\d+([?#].*)?$/;

let post: unknown;
try {
  post = JSON.parse(readFileSync(POST_PATH, 'utf8'));
} catch (err) {
  console.error(`POST.json could not be read from ${BOT_DIR}: ${(err as Error).message}`);
  process.exit(1);
}

const url = (post as { url?: unknown } | null)?.url;
if (typeof url !== 'string' || !(URL_RE.test(url) || URL_RE_WEB.test(url))) {
  console.error(`POST.json url is not a valid X post address: ${String(url)}`);
  process.exit(1);
}

mkdirSync(OUTPUT_DIR, { recursive: true });
try {
  copyFileSync(POST_PATH, join(OUTPUT_DIR, 'POST.json'));
} catch (err) {
  console.error(`POST.json could not be copied from ${BOT_DIR}: ${(err as Error).message}`);
  process.exit(1);
}
