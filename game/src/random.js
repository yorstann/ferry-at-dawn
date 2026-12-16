// Seeded random generator (mulberry32). The same seed always builds the
// same harbour, so a screenshot run can be replayed exactly and the two
// panels of a puzzle share one identical decoration layer.
export function createRandom(seed) {
  let state = (Number(seed) >>> 0) || 1;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function range(random, min, max) {
  return min + random() * (max - min);
}

export function pick(random, items) {
  return items[Math.floor(random() * items.length) % items.length];
}
