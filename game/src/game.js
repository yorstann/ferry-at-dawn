// Ferry at Dawn — game rules.
//
// Click either picture to ring a find in gold on BOTH panels. A find pays
// 100 x streak: the streak rises per consecutive find (x1, x2, x3, then
// capped at x4) and resets when a set starts or a wrong click breaks the
// chain, so a clean set of seven finds pays 100+200+300+400+400+400+400
// = 2200. The HUD Total Score is cumulative across the whole run; a hint
// deducts 150 points and rings one unfound difference in cyan dashes; a
// wrong click deducts 5 seconds and one mistake (mistakes are per set and
// reset to 0/3 each set — three mistakes fail the set). Stars per set:
// 3 stars = no mistakes with at least 40% of the time left, 2 stars = at
// most one mistake, otherwise 1 star. Restarting a set rolls the total
// score back to its value when that set began.

import { SETS, generateScene } from './scene.js';
import { injectDifferences, hitDifference, alreadyFoundAt } from './differences.js';

export const SCREEN_MENU = 'menu';
export const SCREEN_PLAY = 'play';
export const SCREEN_COMPLETE = 'complete';
export const SCREEN_FAILED = 'failed';
export const SCREEN_WIN = 'win';

export const HINT_COST = 150;
export const WRONG_TIME_PENALTY = 5;
export const MAX_MISTAKES = 3;
export const MAX_STREAK = 4;

export function createGame(seed = 7) {
  return {
    seed: Number(seed) || 7,
    screen: SCREEN_MENU,
    setIndex: 0,
    score: 0,
    totalFound: 0,
    stars: [0, 0, 0],
    level: null,
    message: 'Welcome to the harbour. Press Play to start spotting.',
    feedback: null,
    feedbackAt: 0,
  };
}

function loadLevel(game) {
  const leftScene = generateScene(game.setIndex, game.seed);
  const { rightScene, differences } = injectDifferences(leftScene);
  const set = SETS[game.setIndex];
  game.level = {
    setIndex: game.setIndex,
    set,
    leftScene,
    rightScene,
    differences,
    foundCount: 0,
    mistakes: 0,
    streak: 0,
    timeTotal: set.time,
    timeLeft: set.time,
    hint: null,
    hintsUsed: 0,
    scoreAtStart: game.score,
    stars: 0,
    failReason: '',
  };
}

export function startRun(game) {
  game.setIndex = 0;
  game.score = 0;
  game.totalFound = 0;
  game.stars = [0, 0, 0];
  loadLevel(game);
  game.screen = SCREEN_PLAY;
  game.message = 'Find 7 differences. Click either picture to ring a find.';
  game.feedback = null;
  return game;
}

export function restartSet(game) {
  if (!game.level) return startRun(game);
  game.score = game.level.scoreAtStart;
  game.totalFound -= game.level.foundCount;
  loadLevel(game);
  game.screen = SCREEN_PLAY;
  game.message = 'Set restarted. Find 7 differences.';
  game.feedback = null;
  return game;
}

export function nextLevel(game) {
  if (game.setIndex >= SETS.length - 1) return game;
  game.setIndex += 1;
  loadLevel(game);
  game.screen = SCREEN_PLAY;
  game.message = `Set ${game.setIndex + 1}: ${game.level.set.name}. Find 7 differences.`;
  game.feedback = null;
  return game;
}

export function starsFor(level) {
  if (level.mistakes === 0 && level.timeLeft >= level.timeTotal * 0.4) return 3;
  if (level.mistakes <= 1) return 2;
  return 1;
}

function failSet(game, reason) {
  game.level.failReason = reason;
  game.screen = SCREEN_FAILED;
  game.message = reason;
}

export function clickScene(game, x, y, side = 'right', nowMs = 0) {
  if (game.screen !== SCREEN_PLAY || !game.level) return 'ignored';
  const level = game.level;
  const hit = hitDifference(level.differences, x, y, side);
  if (hit) {
    hit.found = true;
    level.foundCount += 1;
    game.totalFound += 1;
    level.streak = Math.min(MAX_STREAK, level.streak + 1);
    const points = 100 * level.streak;
    game.score += points;
    if (level.hint && level.hint.id === hit.id) level.hint = null;
    game.feedback = { type: 'found', diff: hit, points, x, y, side };
    game.feedbackAt = nowMs;
    game.message = `Found! +${points} — ${hit.label}`;
    if (level.foundCount >= level.differences.length) {
      level.stars = starsFor(level);
      game.stars[level.setIndex] = level.stars;
      game.screen = level.setIndex >= SETS.length - 1 ? SCREEN_WIN : SCREEN_COMPLETE;
      game.message = level.setIndex >= SETS.length - 1
        ? 'Harbour complete — every difference found!'
        : `${level.set.name} complete!`;
    }
    return 'found';
  }
  if (alreadyFoundAt(level.differences, x, y, side)) {
    game.message = 'Already found — that one is ringed in gold.';
    return 'already';
  }
  level.mistakes += 1;
  level.streak = 0;
  level.timeLeft = Math.max(0, level.timeLeft - WRONG_TIME_PENALTY);
  game.feedback = { type: 'wrong', x, y, side };
  game.feedbackAt = nowMs;
  game.message = `Not a difference. -${WRONG_TIME_PENALTY}s — mistakes ${level.mistakes}/${MAX_MISTAKES}.`;
  if (level.mistakes >= MAX_MISTAKES) {
    failSet(game, 'Three mistakes — the ferry sails without you. Try the set again.');
  } else if (level.timeLeft <= 0) {
    failSet(game, 'Time up — the dawn ferry has left the dock.');
  }
  return 'wrong';
}

export function useHint(game, nowMs = 0) {
  if (game.screen !== SCREEN_PLAY || !game.level) return false;
  if (game.score < HINT_COST) {
    game.message = `A hint costs ${HINT_COST} points — find a difference first.`;
    return false;
  }
  const target = game.level.differences.find((d) => !d.found);
  if (!target) return false;
  game.score -= HINT_COST;
  game.level.hintsUsed += 1;
  game.level.hint = target;
  game.feedback = { type: 'hint', diff: target };
  game.feedbackAt = nowMs;
  game.message = `Hint used (-${HINT_COST}): follow the cyan dashed ring.`;
  return true;
}

export function updateGame(game, dtSeconds) {
  if (game.screen !== SCREEN_PLAY || !game.level) return;
  game.level.timeLeft = Math.max(0, game.level.timeLeft - dtSeconds);
  if (game.level.timeLeft <= 0) {
    failSet(game, 'Time up — the dawn ferry has left the dock.');
  }
}

export function formatTime(seconds) {
  const total = Math.max(0, Math.ceil(seconds));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function remainingCount(game) {
  if (!game.level) return 7;
  return game.level.differences.length - game.level.foundCount;
}
