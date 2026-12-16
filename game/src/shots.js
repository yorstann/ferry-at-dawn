// Screenshot staging: one locked seed, one continuous run, genuine clicks.
//
// All four shots stage the same run on the same seed through the real game
// API (clickScene / useHint / updateGame), so every number on screen
// recomputes from the stated formula: a find pays 100 x streak (cap x4,
// reset per set), a hint costs 150, a wrong click costs 5 seconds and one
// per-set mistake. A clean set pays 100+200+300+400+400+400+400 = 2200.
//
//   cover    Set 3 (neon night), 2/7 found, Total Score 4550
//            (= 4250 + 100+200), 1:24 of 1:30, mistakes 0/3 — the giant
//            night ferry KMP MALAM is the hero and its move is still
//            unfound, so the cover shows the most dramatic moment.
//   tense    Set 2, 5/7, score 3450 (= 2200 + 100+200+300+400+400 - 150),
//            0:24 of 1:40, mistakes 1/3, cyan hint ring live on the clock.
//   hint     The SAME Set 3 puzzle as the cover, moments later: the hint
//            was just bought, so 2/7, score 4400 (= 4550 - 150), 1:22,
//            mistakes 0/3, cyan hint ring on the moved night ferry.
//   complete The SAME Set 3 puzzle, 7/7, score 6300 (= 4250 + 2200 - 150),
//            0:46 left (five finds in 36 honest seconds), 3 stars.
// Cumulative before Set 3 is 4250 = 2200 + (2200 - 150): Set 2's hint was
// already paid. Mistakes per set: Set 1 = 0, Set 2 = 1, Set 3 = 0.

import { startRun, clickScene, useHint, updateGame, nextLevel } from './game.js';

export const SHOT_SEED = 7;

function findById(game, id) {
  const d = game.level.differences.find((x) => x.id === id);
  if (!d) throw new Error(`unknown difference ${id}`);
  return d;
}

function clickDiff(game, id, side = 'right') {
  const d = findById(game, id);
  const x = side === 'left' ? d.lx : d.x;
  const y = side === 'left' ? d.ly : d.y;
  const result = clickScene(game, x, y, side, 1000);
  if (result !== 'found') throw new Error(`staging click on ${id} returned ${result}`);
}

function elapse(game, seconds) {
  updateGame(game, seconds);
}

function openingSetOne(game) {
  clickDiff(game, 's1-lighthouse', 'left');
  clickDiff(game, 's1-orange', 'right');
}

function finishSetOne(game) {
  clickDiff(game, 's1-ferry');
  clickDiff(game, 's1-crane', 'left');
  clickDiff(game, 's1-cat');
  clickDiff(game, 's1-truck');
  clickDiff(game, 's1-gulls');
  nextLevel(game);
}

function stageTense(game) {
  // One honest wrong click first (mistake 1/3, -5s), then five finds build
  // the streak x1..x4,x4 = 1400; the hint then costs 150 and rings the
  // clock difference, still unfound.
  const wrong = clickScene(game, 310, 18, 'right', 1000);
  if (wrong !== 'wrong') throw new Error(`staging wrong click returned ${wrong}`);
  clickDiff(game, 's2-hanging');
  clickDiff(game, 's2-green', 'left');
  clickDiff(game, 's2-boat');
  clickDiff(game, 's2-smallferry');
  clickDiff(game, 's2-forklift');
  if (!useHint(game, 1000)) throw new Error('staging hint failed in Set 2');
  elapse(game, 71); // 1:40 - 5s penalty - 71s = 0:24
}

function finishSetTwo(game) {
  clickDiff(game, 's2-clock');
  clickDiff(game, 's2-cat');
  nextLevel(game);
}

function stageCover(game) {
  // The cover is the neon night set mid-run: two finds banked, the giant
  // KMP MALAM ferry difference still hidden, no hint bought yet.
  clickDiff(game, 's3-purple', 'left');
  clickDiff(game, 's3-floodlight');
  elapse(game, 6); // 1:30 -> 1:24
}

function stageHint(game) {
  if (!useHint(game, 1000)) throw new Error('staging hint failed in Set 3');
  elapse(game, 2); // 1:24 -> 1:22
}

function stageComplete(game) {
  clickDiff(game, 's3-beam');
  clickDiff(game, 's3-sign');
  clickDiff(game, 's3-crane', 'left');
  clickDiff(game, 's3-cat');
  elapse(game, 36); // five finds across 36 seconds: 1:22 -> 0:46
  clickDiff(game, 's3-ferry');
}

export function stageShot(game, name) {
  startRun(game);
  if (name === 'tense') {
    openingSetOne(game);
    finishSetOne(game);
    stageTense(game);
  } else if (name === 'cover') {
    openingSetOne(game);
    finishSetOne(game);
    stageTense(game);
    finishSetTwo(game);
    stageCover(game);
  } else if (name === 'hint') {
    openingSetOne(game);
    finishSetOne(game);
    stageTense(game);
    finishSetTwo(game);
    stageCover(game);
    stageHint(game);
  } else if (name === 'complete') {
    openingSetOne(game);
    finishSetOne(game);
    stageTense(game);
    finishSetTwo(game);
    stageCover(game);
    stageHint(game);
    stageComplete(game);
  } else {
    throw new Error(`unknown shot ${name}`);
  }
  return game;
}
