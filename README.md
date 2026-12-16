# Ferry at Dawn

[![Make.fun](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![Rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/yorstann/ferry-at-dawn/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![Reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/yorstann/ferry-at-dawn/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)

A spot-the-difference game set in an Indonesian harbour at dawn, drawn
as chunky pixel art: low-resolution sprites scaled up sharp, thick dark
outlines and saturated colour blocks. Two pixel pictures of a giant
red-and-yellow ferry, a striped lighthouse, container cranes, a fishing
boat, a harbour clock tower and one very large harbour cat sit side by
side — seven bold differences hide between them. Click either picture
to ring a find in gold on both panels, chain finds to build a streak
worth up to ×4, and mind the clock: wrong clicks cost 5 seconds, three
mistakes end the set, and a hint that rings one hidden difference in
cyan dashes costs 150 points. Clear Dermaga Fajar, Terminal Kontainer
Pagi and Dermaga Malam Sorot to win, earning up to three stars per set.

Every scene is generated from a seed, and the right picture is built by
cloning the left and changing exactly seven things — every one a big
object-level harbour story readable at thumbnail size: the whole giant
ferry sails away, the lighthouse stripes flip from red to blue, a crane
moves across the dock or vanishes, a container is repainted magenta or
yellow, the harbour cat relocates or grows, the clock jumps from six to
twelve, the truck, forklift and little ferry vanish whole, three gulls
fly off, a floodlight tower fails, and the terminal sign is re-lettered
from PELABUHAN to DERMAGA. Each difference carries exactly one slim
marker per panel, so the gold markers on screen always match the Found
counter. The panels are identical everywhere else, on every seed.
The three sets are three moments in one pixel harbour: magenta-orange
dawn, bright container-terminal day, and a neon night terminal with
warehouse, fuel tanks, mooring ropes and light reflections. Everything
is drawn in canvas code with synthesised Web Audio bleeps: no
libraries, no network, no image files.

## Scoring

The HUD **Total Score** is cumulative across all three sets of a run.
Each find pays **100 × streak**, where consecutive finds raise the
streak from ×1 up to ×4 (a wrong click or a new set resets it) — a
clean set of seven finds pays 100+200+300+400+400+400+400 = 2200. A
hint deducts **150 points** from the total; a wrong click deducts
**5 seconds**, not points. **Mistakes are counted per set** and reset
to 0/3 at the start of every set — three mistakes within one set fail
that set. Restarting a set rolls the total back to its value at that
set's start. The screenshots show one continuous run on a single locked
seed under this formula: tense 3450 = 2200 + 100+200+300+400+400 − 150
(Set 2, 5/7); cover 4550 = 4250 + 100+200 (Set 3 neon night, 2/7, the
giant KMP MALAM ferry still hidden — the most dramatic moment leads);
hint 4400 = 4550 − 150 (the same Set 3 puzzle moments later, hint ring
on the ferry); complete 6300 = 4250 + 2200 − 150 (the same puzzle,
7/7). Cumulative before Set 3 is 4250 = 2200 + (2200 − 150), because
Set 2's hint was already paid. Mistakes per set in the run: Set 1 = 0,
Set 2 = 1, Set 3 = 0. Set 3 timer pacing: 2/7 at 1:24, hint at 1:22,
then five finds in 36 seconds to 7/7 at 0:46. Finishing a set awards
1–3 stars (3★: no mistakes and at least 40% of the time left; 2★: at
most one mistake; otherwise 1★).

## Run it

Serve the game folder with any static file server, for example from this
repository root:

```sh
node serve.ts --port 8124
```

then open the local address it prints in a desktop browser. Add
`?seed=42` to the address for a reproducible harbour, or
`?shot=cover&seed=7` to stage the screenshot scenes. Keyboard: H hint,
R restart set, Enter start/next, Esc menu.

## Layout

- `game/index.html` — page structure, HUD and menu card
- `game/styles.css` — dark harbour chrome, dominant Found/Timer HUD
- `game/src/random.js` — seeded mulberry32 generator
- `game/src/scene.js` — the three sets and scene generation
- `game/src/differences.js` — the seven-difference injector
- `game/src/game.js` — rules: clicks, streaks, hints, timer, stars
- `game/src/render.js` — canvas painting for both panels
- `game/src/audio.js` — synthesised sound effects
- `game/src/main.js` — DOM wiring and the animation loop
- `game/src/shots.js` — screenshot staging through real clicks
- `screenshots/` — staged captures of genuine gameplay

## License

MIT
