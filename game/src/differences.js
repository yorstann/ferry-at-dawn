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
  const ferryBox = box(168, 202, 362, 148);
  const lighthouseBox = box(26, 102, 74, 204);
  const craneLeft = box(108, 82, 152, 150);
  const craneRight = box(378, 82, 152, 150);
  const orangeBox = box(26, 394, 172, 66);
  const catLeft = box(58, 330, 98, 66);
  const catRight = box(282, 402, 98, 66);
  const truckBox = box(438, 386, 164, 84);
  const gullsBox = box(336, 24, 254, 82);

  find(right, 'ferry').visible = false;
  find(right, 'lighthouse').stripe = '#2563eb';
  const crane = find(right, 'crane');
  crane.x = 378;
  find(right, 'orangeContainer').visible = false;
  const cat = find(right, 'cat');
  cat.x = 282;
  cat.y = 402;
  find(right, 'truck').visible = false;
  find(right, 'gulls').count = 2;

  return [
    diff('s1-ferry', 'ferry', 'The giant ferry has sailed away — the whole ship is gone!', [ferryBox], [ferryBox]),
    diff('s1-lighthouse', 'lighthouse', 'The lighthouse stripes turned from red to blue.', [lighthouseBox], [lighthouseBox]),
    diff('s1-crane', 'crane', 'The harbour crane moved all the way across the dock.', [craneLeft], [craneRight]),
    diff('s1-orange', 'orangeContainer', 'The giant orange container vanished.', [orangeBox], [orangeBox]),
    diff('s1-cat', 'cat', 'The harbour cat jumped down from the container to the dock.', [catLeft], [catRight]),
    diff('s1-truck', 'truck', 'The box truck drove off.', [truckBox], [truckBox]),
    diff('s1-gulls', 'gulls', 'Three gulls flew away — five became two.', [gullsBox], [gullsBox]),
  ];
}

function setTwoDifferences(right) {
  const hangingBox = box(74, 188, 116, 56);
  const greenBox = box(182, 394, 112, 54);
  const boatLeft = box(52, 266, 154, 68);
  const boatRight = box(404, 266, 154, 68);
  const clockBox = box(518, 62, 78, 130);
  const smallFerryBox = box(248, 208, 134, 58);
  const truckBox = box(54, 390, 144, 78);
  const forkliftBox = box(428, 394, 112, 72);
  const catBox = box(260, 288, 72, 50);
  const catBigBox = box(240, 260, 114, 78);

  find(right, 'hangingContainer').visible = false;
  find(right, 'greenContainer').color = '#e84393';
  const boat = find(right, 'fishingBoat');
  boat.x = 404;
  find(right, 'clockTower').hour = 12;
  find(right, 'smallFerry').visible = false;
  const truck = find(right, 'truck');
  const forklift = find(right, 'forklift');
  truck.x = 428;
  truck.y = 394;
  forklift.x = 54;
  forklift.y = 390;
  const cat = find(right, 'cat');
  cat.scale = 1.6;
  cat.x = 240;
  cat.y = 260;
  cat.w = 114;
  cat.h = 78;

  return [
    diff('s2-hanging', 'hangingContainer', 'The container hanging from the crane is gone!', [hangingBox], [hangingBox]),
    diff('s2-green', 'greenContainer', 'The green container was repainted magenta.', [greenBox], [greenBox]),
    diff('s2-boat', 'fishingBoat', 'The fishing boat crossed to the other side of the harbour.', [boatLeft], [boatRight]),
    diff('s2-clock', 'clockTower', 'The harbour clock jumped from six to twelve.', [clockBox], [clockBox]),
    diff('s2-smallferry', 'smallFerry', 'The little ferry on the horizon disappeared.', [smallFerryBox], [smallFerryBox]),
    diff('s2-swap', 'truck', 'The truck and the forklift swapped places.', [truckBox, forkliftBox], [truckBox, forkliftBox], ['truck', 'forklift']),
    diff('s2-cat', 'cat', 'The harbour cat grew much, much bigger.', [catBox], [catBigBox]),
  ];
}

function setThreeDifferences(right) {
  const ferryLeft = box(88, 206, 304, 140);
  const ferryRight = box(298, 206, 304, 140);
  const beamBox = box(98, 92, 120, 80);
  const purpleBox = box(32, 396, 164, 64);
  const craneBox = box(452, 66, 142, 168);
  const catLeft = box(82, 334, 94, 64);
  const catRight = box(424, 402, 94, 64);
  const signBox = box(148, 48, 238, 58);
  const lampsBox = box(420, 330, 190, 96);

  const ferry = find(right, 'ferry');
  ferry.x = 298;
  ferry.wake = true;
  find(right, 'beam').visible = false;
  find(right, 'purpleContainer').color = '#facc15';
  find(right, 'crane').visible = false;
  const cat = find(right, 'cat');
  cat.x = 424;
  cat.y = 402;
  const sign = find(right, 'sign');
  sign.text = 'DERMAGA';
  sign.color = '#e84393';
  find(right, 'lamps').count = 3;

  return [
    diff('s3-ferry', 'ferry', 'The night ferry sailed far to the right, wake trailing behind it.', [ferryLeft], [ferryRight]),
    diff('s3-beam', 'beam', 'The lighthouse beam went dark.', [beamBox], [beamBox]),
    diff('s3-purple', 'purpleContainer', 'The purple container turned bright yellow.', [purpleBox], [purpleBox]),
    diff('s3-crane', 'crane', 'The floodlit crane vanished from the dock.', [craneBox], [craneBox]),
    diff('s3-cat', 'cat', 'The night cat prowled to the far end of the dock.', [catLeft], [catRight]),
    diff('s3-sign', 'sign', 'The terminal sign now reads DERMAGA, not PELABUHAN.', [signBox], [signBox]),
    diff('s3-lamps', 'lamps', 'Three dock lamps went out — six became three.', [lampsBox], [lampsBox]),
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
