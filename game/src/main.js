// DOM wiring: canvases, HUD, menus, keyboard/mouse input and the render
// loop. The game state lives in game.js; this file only presents it.

import {
  createGame, startRun, restartSet, nextLevel, clickScene, useHint,
  updateGame, formatTime, remainingCount,
  SCREEN_MENU, SCREEN_PLAY, SCREEN_COMPLETE, SCREEN_FAILED, SCREEN_WIN,
} from './game.js';
import { drawPanel } from './render.js';
import { stageShot, SHOT_SEED } from './shots.js';
import { playFound, playWrong, playHint, playComplete, setMuted, isMuted } from './audio.js';
import { PANEL_W, PANEL_H } from './scene.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || SHOT_SEED;
const shot = params.get('shot');
const game = createGame(seed);

const leftCanvas = document.getElementById('left-canvas');
const rightCanvas = document.getElementById('right-canvas');
const leftCtx = leftCanvas.getContext('2d');
const rightCtx = rightCanvas.getContext('2d');

const el = (id) => document.getElementById(id);
const foundCounter = el('found-counter');
const remainingCounter = el('remaining-counter');
const timerCounter = el('timer-counter');
const scoreCounter = el('score-counter');
const mistakeCounter = el('mistake-counter');
const streakCounter = el('streak-counter');
const setLabel = el('set-label');
const setDots = el('set-dots');
const messageLine = el('message-line');
const hintButton = el('hint-button');
const menuCard = el('menu-card');
const completeCard = el('complete-card');
const completeTitle = el('complete-title');
const completeStars = el('complete-stars');
const completeText = el('complete-text');
const nextButton = el('next-button');
const retryButton = el('retry-button');

function starsText(n) {
  return '★'.repeat(n) + '☆'.repeat(3 - n);
}

function syncHud() {
  const level = game.level;
  if (!level) return;
  foundCounter.textContent = `Found ${level.foundCount}/7`;
  const remaining = remainingCount(game);
  remainingCounter.textContent = remaining === 1 ? '1 difference left' : `${remaining} differences left`;
  timerCounter.textContent = formatTime(level.timeLeft);
  timerCounter.classList.toggle('urgent', game.screen === SCREEN_PLAY && level.timeLeft <= 20);
  scoreCounter.textContent = `Total Score ${game.score}`;
  mistakeCounter.textContent = `Mistakes ${level.mistakes}/3`;
  streakCounter.textContent = `Streak ×${Math.max(1, level.streak)}`;
  setLabel.textContent = `${level.set.name} — ${level.set.subtitle}`;
  setDots.textContent = game.stars.map((s, i) => (s ? `Set ${i + 1} ${starsText(s)}` : `Set ${i + 1} ☆☆☆`)).join('  ·  ');
  messageLine.textContent = game.message;
  hintButton.textContent = 'Hint −150';
  hintButton.disabled = game.screen !== SCREEN_PLAY;
  menuCard.hidden = game.screen !== SCREEN_MENU;
  const showComplete = game.screen === SCREEN_COMPLETE || game.screen === SCREEN_WIN || game.screen === SCREEN_FAILED;
  completeCard.hidden = !showComplete;
  if (showComplete) {
    if (game.screen === SCREEN_FAILED) {
      completeTitle.textContent = 'Set Failed';
      completeStars.textContent = '☆☆☆';
      completeText.textContent = `${level.failReason} Found ${level.foundCount}/7 · Total Score ${game.score}.`;
      nextButton.hidden = true;
      retryButton.hidden = false;
      retryButton.textContent = 'Retry Set';
    } else if (game.screen === SCREEN_WIN) {
      completeTitle.textContent = 'Harbour Complete!';
      completeStars.textContent = starsText(level.stars);
      completeText.textContent = `All 21 differences found · Total Score ${game.score} · Set 3 mistakes ${level.mistakes}/3 · ${formatTime(level.timeLeft)} to spare.`;
      nextButton.hidden = true;
      retryButton.hidden = false;
      retryButton.textContent = 'Play Again';
    } else {
      completeTitle.textContent = `${level.set.name} Complete!`;
      completeStars.textContent = starsText(level.stars);
      completeText.textContent = `7/7 found · Total Score ${game.score} · mistakes ${level.mistakes}/3 · ${formatTime(level.timeLeft)} to spare.`;
      nextButton.hidden = false;
      nextButton.textContent = 'Next Set →';
      retryButton.hidden = true;
    }
  }
}

function draw(nowMs) {
  if (game.level) {
    drawPanel(leftCtx, game.level.leftScene, game, 'left', nowMs);
    drawPanel(rightCtx, game.level.rightScene, game, 'right', nowMs);
  }
}

function canvasClick(canvas, side) {
  return (event) => {
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * PANEL_W;
    const y = ((event.clientY - rect.top) / rect.height) * PANEL_H;
    const result = clickScene(game, x, y, side, performance.now());
    if (result === 'found') {
      playFound(game.level.streak);
      if (game.screen === SCREEN_COMPLETE || game.screen === SCREEN_WIN) playComplete();
    } else if (result === 'wrong') {
      playWrong();
    }
    syncHud();
    draw(performance.now());
  };
}

leftCanvas.addEventListener('click', canvasClick(leftCanvas, 'left'));
rightCanvas.addEventListener('click', canvasClick(rightCanvas, 'right'));

el('play-button').addEventListener('click', () => {
  startRun(game);
  syncHud();
  draw(performance.now());
});
el('menu-button').addEventListener('click', () => {
  game.screen = SCREEN_MENU;
  syncHud();
});
el('restart-button').addEventListener('click', () => {
  restartSet(game);
  syncHud();
  draw(performance.now());
});
hintButton.addEventListener('click', () => {
  if (useHint(game, performance.now())) playHint();
  syncHud();
  draw(performance.now());
});
nextButton.addEventListener('click', () => {
  nextLevel(game);
  syncHud();
  draw(performance.now());
});
retryButton.addEventListener('click', () => {
  if (game.screen === SCREEN_WIN) startRun(game);
  else restartSet(game);
  syncHud();
  draw(performance.now());
});
el('sound-button').addEventListener('click', (event) => {
  const muted = setMuted(!isMuted());
  event.currentTarget.textContent = muted ? 'Sound: Off' : 'Sound: On';
});

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'h') {
    if (useHint(game, performance.now())) playHint();
  } else if (key === 'r') {
    restartSet(game);
  } else if (key === 'enter' && game.screen === SCREEN_MENU) {
    startRun(game);
  } else if (key === 'enter' && game.screen === SCREEN_COMPLETE) {
    nextLevel(game);
  } else if (key === 'escape') {
    game.screen = SCREEN_MENU;
  } else {
    return;
  }
  syncHud();
  draw(performance.now());
});

if (shot) {
  stageShot(game, shot);
  // Freeze the staged timer: screenshots show the staged moment, not a
  // timer that kept running while the page loaded.
  game.level.frozen = true;
} else {
  startRun(game);
  game.screen = SCREEN_MENU;
  game.message = 'Welcome to the harbour. Press Play to start spotting.';
}

let last = performance.now();
function loop(nowMs) {
  const dt = Math.min(0.05, (nowMs - last) / 1000);
  last = nowMs;
  if (!shot && game.screen === SCREEN_PLAY) {
    updateGame(game, dt);
    syncHud();
  }
  draw(nowMs);
  requestAnimationFrame(loop);
}

syncHud();
draw(performance.now());
requestAnimationFrame(loop);
