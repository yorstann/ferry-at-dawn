// The seven differences per set — every one an object-level harbour story,
// readable at thumbnail size: a whole ferry gone, a total palette flip, an
// object moved far across the panel, a count change, a sign re-lettered.
// Each difference is forced present on every seed: the right panel is the
// left panel cloned, then exactly these seven mutations are applied, and
// nothing else. Tests prove this across 150 seeds per set.

import { cloneScene } from './scene.js';

export const DIFF_COUNT = 7;

function box(x, y, w, h) {
  return { x, y, w, h };
}

function centre(b) {
  return { x: Math.round(b.x + b.w / 2), y: Math.round(b.y + b.h / 2) };
}

function find(scene, id) {
  return scene.objects.find((o) => o.id === id);
}

function diff(id, objectId, label, leftBoxes, rightBoxes, objectIds = null) {
  const firstRight = centre(rightBoxes[0]);
  const firstLeft = centre(leftBoxes[0]);
  return {
    id,
    objectId,
    objectIds: objectIds ?? [objectId],
    label,
    leftBoxes,
    rightBoxes,
    // x/y: the right-panel centre (the panel most players click first).
    x: firstRight.x,
    y: firstRight.y,
    lx: firstLeft.x,
    ly: firstLeft.y,
    found: false,
  };
}

function setOneDifferences(right) {
  // Marker boxes hug each object's core so gold rings stay separate finds.
  const ferryBox = box(92, 206, 436, 138);
  const lighthouseBox = box(22, 92, 84, 224);
  const craneLeft = box(122, 88, 124, 124);
  const craneRight = box(392, 88, 124, 124);
  const orangeBox = box(26, 394, 172, 66);
  const catLeft = box(48, 318, 120, 84);
  const catRight = box(322, 394, 120, 84);
  const truckBox = box(438, 386, 164, 84);
  const gullsBox = box(240, 20, 350, 62);

  find(right, 'ferry').visible = false;
  find(right, 'lighthouse').stripe = '#2563eb';
  const crane = find(right, 'crane');
  crane.x = 378;
  find(right, 'orangeContainer').visible = false;
  const cat = find(right, 'cat');
  cat.x = 330;
  cat.y = 400;
  find(right, 'truck').visible = false;
  find(right, 'gulls').count = 1;

  return [
    diff('s1-ferry', 'ferry', 'The giant ferry has sailed away — the whole ship is gone!', [ferryBox], [ferryBox]),
    diff('s1-lighthouse', 'lighthouse', 'The lighthouse stripes turned from red to blue.', [lighthouseBox], [lighthouseBox]),
    diff('s1-crane', 'crane', 'The harbour crane moved all the way across the dock.', [craneLeft], [craneRight]),
    diff('s1-orange', 'orangeContainer', 'The giant orange container vanished.', [orangeBox], [orangeBox]),
    diff('s1-cat', 'cat', 'The harbour cat jumped down from the container to the dock.', [catLeft], [catRight]),
    diff('s1-truck', 'truck', 'The box truck drove off.', [truckBox], [truckBox]),
    diff('s1-gulls', 'gulls', 'Four gulls flew away — five became one.', [gullsBox], [gullsBox]),
  ];
}

function setTwoDifferences(right) {
  const hangingBox = box(74, 188, 116, 56);
  const greenBox = box(182, 394, 112, 54);
  const boatLeft = box(46, 262, 166, 72);
  const boatRight = box(398, 262, 166, 72);
  const clockBox = box(518, 62, 78, 130);
  const smallFerryBox = box(214, 198, 212, 66);
  const forkliftBox = box(428, 394, 112, 72);
  const catBox = box(260, 288, 72, 50);
  const catBigBox = box(228, 246, 140, 96);

  find(right, 'hangingContainer').visible = false;
  find(right, 'greenContainer').color = '#e84393';
  const boat = find(right, 'fishingBoat');
  boat.x = 398;
  const clock = find(right, 'clockTower');
  clock.hour = 12;
  clock.roofColor = '#2563eb';
  find(right, 'smallFerry').visible = false;
  find(right, 'forklift').visible = false;
  const cat = find(right, 'cat');
  cat.scale = 2.1;
  cat.x = 240;
  cat.y = 260;
  cat.w = 114;
  cat.h = 78;

  // Every difference carries exactly ONE marker box per panel, so the
  // number of gold markers on screen always equals the Found counter.
  return [
    diff('s2-hanging', 'hangingContainer', 'The container hanging from the crane is gone!', [hangingBox], [hangingBox]),
    diff('s2-green', 'greenContainer', 'The green container was repainted magenta.', [greenBox], [greenBox]),
    diff('s2-boat', 'fishingBoat', 'The fishing boat crossed to the other side of the harbour.', [boatLeft], [boatRight]),
    diff('s2-clock', 'clockTower', 'The harbour clock jumped from six to twelve and its roof turned blue.', [clockBox], [clockBox]),
    diff('s2-smallferry', 'smallFerry', 'The little ferry on the horizon disappeared.', [smallFerryBox], [smallFerryBox]),
    diff('s2-forklift', 'forklift', 'The forklift drove away with its crate.', [forkliftBox], [forkliftBox]),
    diff('s2-cat', 'cat', 'The harbour cat grew much, much bigger.', [catBox], [catBigBox]),
  ];
}

function setThreeDifferences(right) {
  // Marker boxes hug each object's core so the seven gold rings in the
  // complete frame stay seven separate finds, never one merged mass.
  const ferryLeft = box(202, 206, 376, 120);
  const ferryRight = box(42, 206, 376, 120);
  const beamBox = box(462, 72, 96, 50);
  const purpleBox = box(420, 398, 160, 62);
  const craneBox = box(256, 72, 98, 116);
  const catLeft = box(62, 268, 94, 64);
  const catRight = box(300, 404, 94, 64);
  const signBox = box(36, 92, 196, 54);
  const floodBox = box(416, 132, 78, 76);

  const ferry = find(right, 'ferry');
  ferry.x = 10;
  ferry.wake = true;
  ferry.moored = false;
  find(right, 'beam').visible = false;
  find(right, 'purpleContainer').color = '#facc15';
  find(right, 'crane').visible = false;
  const cat = find(right, 'cat');
  cat.x = 300;
  cat.y = 404;
  const sign = find(right, 'sign');
  sign.text = 'DERMAGA';
  sign.color = '#e84393';
  find(right, 'floodlights').rightTowerLit = false;

  return [
    diff('s3-ferry', 'ferry', 'The night ferry cast off and sailed far to the left, wake trailing behind it.', [ferryLeft], [ferryRight]),
    diff('s3-beam', 'beam', 'The lighthouse beam went dark.', [beamBox], [beamBox]),
    diff('s3-purple', 'purpleContainer', 'The purple container turned bright yellow.', [purpleBox], [purpleBox]),
    diff('s3-crane', 'crane', 'The floodlit crane vanished from the terminal.', [craneBox], [craneBox]),
    diff('s3-cat', 'cat', 'The night cat climbed down from the fuel tanks to the dock.', [catLeft], [catRight]),
    diff('s3-sign', 'sign', 'The terminal sign now reads DERMAGA, not PELABUHAN.', [signBox], [signBox]),
    diff('s3-floodlight', 'floodlights', 'The right floodlight tower went dark.', [floodBox], [floodBox]),
  ];
}

const BUILDERS = [setOneDifferences, setTwoDifferences, setThreeDifferences];

// Build the right panel and the difference list for a left scene.
// The left scene is never mutated.
export function injectDifferences(leftScene) {
  const right = cloneScene(leftScene);
  const differences = BUILDERS[leftScene.setIndex](right);
  return { rightScene: right, differences };
}

export function boxContains(b, x, y, pad = 10) {
  return x >= b.x - pad && x <= b.x + b.w + pad && y >= b.y - pad && y <= b.y + b.h + pad;
}

// Which unfound difference (if any) a click at panel coordinates hits.
// When boxes overlap, the smallest box wins, so a click on the cat sitting
// in front of the lamps still finds the cat.
export function hitDifference(differences, x, y, side) {
  let best = null;
  let bestArea = Infinity;
  for (const d of differences) {
    if (d.found) continue;
    const boxes = side === 'left' ? d.leftBoxes : d.rightBoxes;
    for (const b of boxes) {
      if (boxContains(b, x, y)) {
        const area = b.w * b.h;
        if (area < bestArea) {
          best = d;
          bestArea = area;
        }
      }
    }
  }
  return best;
}

export function alreadyFoundAt(differences, x, y, side) {
  return differences.some((d) => {
    if (!d.found) return false;
    const boxes = side === 'left' ? d.leftBoxes : d.rightBoxes;
    return boxes.some((b) => boxContains(b, x, y));
  });
}
