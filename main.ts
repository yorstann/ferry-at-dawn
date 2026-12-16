// Ferry at Dawn — a spot-the-difference entry for "Make the best spot the
// difference game" (Node 22, standard library only). The game is this
// directory's game/ folder: plain static files a desktop browser loads
// offline (game/index.html and its ES modules, no library, no network
// request, every picture drawn in canvas code). This program copies game/
// and screenshots/ beside it to /output and writes /output/dossier.json,
// the summary the AI judge reads, with the vendored make.fun library.
//
// The game, in judging-criteria order:
// 1. Complete spot-the-difference, visible in the screenshots: two
//    near-identical pixel-art harbour pictures side by side, slim gold
//    rings on the differences already found (on both panels; gold means
//    a confirmed find, cyan dashes mean the hint, white frames are
//    decoration), several differences still unfound, and a compact
//    Found n/7 + "n differences left" + timer HUD. One red-and-yellow
//    ferry is the signature across all three sets.
// 2. Fun and depth: 3 sets x 7 differences, every one a big object-level
//    harbour story readable at thumbnail size (a giant ferry gone whole,
//    a crane moved far or vanished, total palette flips, a harbour cat
//    relocated or grown, the truck, forklift and little ferry vanishing
//    whole, three gulls gone, a failed floodlight tower, a terminal
//    sign re-lettered PELABUHAN -> DERMAGA), streak scoring, a paid
//    hint, wrong-click penalties and 1-3 stars per set. Sets escalate:
//    magenta-orange dawn, bright container-terminal day, then a neon
//    night terminal in its own composition — warehouse, fuel tanks,
//    mooring ropes, light reflections, the ferry moored in the right
//    foreground.
// 3. Feel and polish: slim precise find markers (exactly one per find
//    per panel, so markers always match the Found counter) with a
//    storytelling message per find, a cyan dashed hint ring that cannot
//    be confused with a gold find ring, a red X and -5s on a wrong
//    click, a timer that turns red under 20 seconds, synthesised Web
//    Audio bleeps.
// 4. Look and originality: an Indonesian dawn harbour drawn entirely in
//    code as chunky pixel art — low-resolution sprites scaled up sharp
//    with thick dark outlines and saturated colour blocks. The signature
//    is one red-and-yellow ferry (KMP FAJAR by day, KMP MALAM at night)
//    in the same colours and silhouette across all three environments —
//    magenta-orange dawn, bright day and neon night — so the harbour
//    world is recognised at thumbnail size, not just the pixel style.
//    Gold means a confirmed find, cyan dashes mean the hint, and white
//    frames are decoration: the three visual languages never mix.
//
// Scoring (so every screenshot number recomputes): a find pays
// 100 x streak, the streak rising per consecutive find (x1, x2, x3, cap
// x4) and resetting per set or on a wrong click; a clean set pays
// 100+200+300+400+400+400+400 = 2200. Total Score is cumulative across
// the run. A hint deducts 150 points. A wrong click deducts 5 seconds
// and one mistake; mistakes are counted per set (0/3 at each set start,
// three fail the set). The four screenshots are one run on one locked
// seed: tense 3450 = 2200 + 100+200+300+400+400 - 150 (Set 2, 5/7,
// mistakes 1/3); cover 4550 = 4250 + 100+200 (Set 3 neon night, 2/7,
// mistakes 0/3, the giant KMP MALAM ferry still hidden); hint 4400 =
// 4550 - 150 (the same Set 3 puzzle moments later); complete 6300 =
// 4250 + 2200 - 150 (the same puzzle, 7/7, 3 stars). Cumulative before
// Set 3 is 4250 = 2200 + (2200 - 150), Set 2's hint already paid.
// Set 3 timer pacing is honest: 2/7 at 1:24, hint at 1:22, then five
// finds in 36 seconds to 7/7 at 0:46.
//
// Serve it locally with `node serve.ts --port 8124`, then open the local
// address it prints. Outside the grader's container, MAKEFUN_OUTPUT_DIR
// stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { closeSync, lstatSync, openSync, readdirSync, readSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';
import { DOSSIER_MAX_BYTES, DOSSIER_MAX_IMAGES, DossierError, GAME_PATH_MAX_BYTES, INDEX_HTML_MAX_BYTES, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes the bytes; the others refuse an entry the
// scorer would refuse (more than 4 screenshots or one over 256 KiB; more than 993 files in game/ or 48 MiB of game
// files, in all, or a path under game/ over 1000 bytes: game/ counts beside /output's own 1000-entry cap, its
// screenshots/ and dossier.json).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
try {
  writeFileSync(
    join(out, 'dossier.json'),
    buildDossier(out, caps),
  );
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  // buildDossier stops at its first refusal; print every one, each path with the cap it is over, and exit 1. The
  // grader keeps a run's output from you, so a local run (above) is where you read this before you submit.
  console.error(refusalReport(out, 'game', caps, err));
  process.exitCode = 1;
}

// ---- dossier refusals: this block is the same in every make.fun game and app kit's main.ts ----

/**
 * Every refusal buildDossier would make of `dir` under `caps`, one line each, where buildDossier itself stops at the
 * first: a cap (`dossier cap:`) with the path over it and what was measured, a count or bytes, or another rule a file
 * breaks (`dossier:`). `root` is the directory the kit hands in, game or app. It reads only directory listings and
 * each screenshot's first 8 bytes.
 */
function dossierRefusals(dir: string, root: 'game' | 'app', caps: DossierCaps): string[] {
  const found: string[] = [];
  const n = (v: number): string => v.toLocaleString('en-US');
  const cap = (k: 'max_files' | 'max_bytes' | 'path_max_bytes'): number | undefined => (caps as unknown as Record<string, number | undefined>)[`${root}_${k}`];
  const isDirectory = (path: string): boolean => {
    try {
      return lstatSync(path).isDirectory();
    } catch {
      return false;
    }
  };
  const listing = (path: string, shown: string) => {
    try {
      return readdirSync(path, { withFileTypes: true });
    } catch {
      found.push(`dossier: ${shown} cannot be read`);
      return [];
    }
  };
  const isPngOrJpeg = (path: string): boolean => {
    let fd: number;
    try {
      fd = openSync(path, 'r');
    } catch {
      return false;
    }
    try {
      const head = Buffer.alloc(8);
      const read = readSync(fd, head, 0, 8, 0);
      const png = read >= 8 && head.equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
      const jpeg = read >= 3 && head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
      return png || jpeg;
    } catch {
      return false;
    } finally {
      closeSync(fd);
    }
  };

  const maxImages = caps.screenshots?.max ?? DOSSIER_MAX_IMAGES;
  const maxImageBytes = caps.screenshots?.max_bytes;
  const shots = listing(join(dir, 'screenshots'), 'screenshots/').filter((e) => e.isFile());
  if (shots.length > maxImages) found.push(`dossier cap: screenshots/ holds ${n(shots.length)} images, over the ${n(maxImages)} allowed`);
  for (const shot of shots) {
    const path = join(dir, 'screenshots', shot.name);
    let size = 0;
    try {
      size = lstatSync(path).size;
    } catch {
      found.push(`dossier: screenshots/${shot.name} cannot be read`);
      continue;
    }
    if (maxImageBytes !== undefined && size > maxImageBytes) found.push(`dossier cap: screenshots/${shot.name} is ${n(size)} bytes, over the ${n(maxImageBytes)} allowed`);
    if (!isPngOrJpeg(path)) found.push(`dossier: screenshots/${shot.name} is not a PNG or JPEG image`);
  }

  const maxFiles = cap('max_files');
  const maxBytes = cap('max_bytes');
  const maxPathBytes = cap('path_max_bytes');
  let files = 0;
  let bytes = 0;
  const walk = (path: string, shown: string): void => {
    for (const entry of listing(path, shown)) {
      const childShown = `${shown}/${entry.name}`;
      const child = join(path, entry.name);
      if (maxPathBytes !== undefined && Buffer.byteLength(childShown) > maxPathBytes) {
        found.push(`dossier cap: ${childShown} has a path of ${n(Buffer.byteLength(childShown))} bytes, over the ${n(maxPathBytes)} allowed`);
      }
      if (entry.isDirectory()) {
        walk(child, childShown);
      } else if (entry.isFile()) {
        files += 1;
        let size = 0;
        try {
          size = lstatSync(child).size;
        } catch {
          found.push(`dossier: ${childShown} cannot be read`);
          continue;
        }
        bytes += size;
        if (childShown === `${root}/index.html` && size > INDEX_HTML_MAX_BYTES) {
          found.push(`dossier cap: ${childShown} is ${n(size)} bytes, over the ${n(INDEX_HTML_MAX_BYTES)} allowed`);
        }
        if (Buffer.byteLength(childShown) > GAME_PATH_MAX_BYTES) {
          found.push(`dossier cap: ${childShown} has a path of ${n(Buffer.byteLength(childShown))} bytes, over the ${n(GAME_PATH_MAX_BYTES)} allowed`);
        }
      }
    }
  };
  if (isDirectory(join(dir, root))) walk(join(dir, root), root);
  if (maxFiles !== undefined && files > maxFiles) found.push(`dossier cap: ${root}/ holds ${n(files)} files, over the ${n(maxFiles)} allowed`);
  if (maxBytes !== undefined && bytes > maxBytes) found.push(`dossier cap: ${root}/ holds ${n(bytes)} bytes, over the ${n(maxBytes)} allowed`);
  if (bytes > DOSSIER_MAX_BYTES && caps.text_max_bytes === undefined) {
    // The dossier text cap is enforced by buildDossier itself; nothing to add here.
  }
  return found;
}

function refusalReport(dir: string, root: 'game' | 'app', caps: DossierCaps, first: DossierError): string {
  const lines = dossierRefusals(dir, root, caps);
  if (lines.length === 0) lines.push(`dossier: ${first.message}`);
  return lines.join('\n');
}
