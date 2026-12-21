// game-state.js — THE PORTER'S SHAFT: pure rules, no drawing.
// SPDX-License-Identifier: MIT
// One luggage shaft, three chained locks, one rope that is losing strands:
//   Lock 1  weight-cabinet keypad. Clue in plain sight: three luggage tags
//           8 + 5 + 3 stencilled "CABINET = ALL BAGS TOGETHER" -> 16.
//   Lock 2  dumbwaiter cage. The crate inside is stencilled 23 kg; hang
//           counterweights until the dial reads 23 and pull. A test pull is
//           free and creaks heavy/light; a committed wrong pull snaps one
//           of 3 rope strands. Zero strands, the cage falls: you lose.
//   Lock 3  the hatch above only opens for a cage carrying a person, and a
//           counterweight balances only what it equals. Bram the porter
//           weighs 62 kg on the platform scale — set 62, leave the trunk
//           behind, ride up. The last lock is your own weight.
// Inspecting is always free. Only a committed pull is priced.

const TAG_WEIGHTS = [8, 5, 3];
const CABINET_CODE = 16;      // 8 + 5 + 3, the tags added together
const CRATE_KG = 23;          // stencilled on the crate in the cage
const PORTER_KG = 62;         // Bram on the platform scale
const TRUNK_KG = 14;          // what travelling heavy would add
const WEIGHT_PLATES = [10, 10, 5, 2, 1, 20, 20, 10, 2];
const HINT_AFTER_SECONDS = 90;

function newGame() {
  return {
    phase: 'cabinet',        // cabinet -> cage -> hatch -> escaped | fallen
    tagsCounted: false,      // has the player added the tags up?
    keypad: '',              // digits typed at the cabinet
    cabinetOpen: false,
    hungKg: 0,               // counterweight currently on the hook
    hungPlates: [],          // plate values hung, in order
    strands: 3,              // rope strands left; the visible loss counter
    pulls: 0,
    testPulls: 0,
    lastCreak: null,         // 'heavy' | 'light' | 'balanced' | null
    cageUp: false,
    scaleSeen: false,        // Bram has stood on the scale: 62 kg known
    trunkCarried: true,      // he starts holding his trunk; must drop it
    seconds: 0,
    lastProgressAt: 0,
    message: 'The shaft door is bricked up. Only the dumbwaiter goes up.',
    grade: null,
  };
}

function progress(s) { s.lastProgressAt = s.seconds; }

// Free: read the three luggage tags and add them. Until this is done a
// keypad guess is refused unpriced — counting is forced, guessing is not
// punished, it is simply not allowed to substitute for looking.
function countTags(s) {
  if (s.phase !== 'cabinet') return s;
  s.tagsCounted = true;
  s.message = 'Tags: 8, 5 and 3. "CABINET = ALL BAGS TOGETHER." Eight and five and three…';
  progress(s);
  return s;
}

function pressKey(s, digit) {
  if (s.phase !== 'cabinet' || s.cabinetOpen) return s;
  if (!s.tagsCounted) {
    s.message = 'Bram will not guess. Count the luggage tags first — looking is free.';
    return s;
  }
  s.keypad = (s.keypad + String(digit)).slice(-2);
  if (s.keypad.length === 2) {
    if (Number(s.keypad) === CABINET_CODE) {
      s.cabinetOpen = true;
      s.phase = 'cage';
      s.message = 'Sixteen. The weight cabinet clicks open: iron plates, an oil can, a hook.';
      progress(s);
    } else {
      s.message = `${s.keypad} is not all the bags together. The keypad clears — no strand lost for arithmetic.`;
      s.keypad = '';
    }
  }
  return s;
}

// Hang or take back one plate. Free, instant, reversible: the dial is the
// thinking tool, the pull is the commitment.
function togglePlate(s, index) {
  if (s.phase !== 'cage' && s.phase !== 'hatch') return s;
  const kg = WEIGHT_PLATES[index];
  const at = s.hungPlates.indexOf(index);
  if (at >= 0) s.hungPlates.splice(at, 1); else s.hungPlates.push(index);
  s.hungKg = s.hungPlates.reduce((sum, i) => sum + WEIGHT_PLATES[i], 0);
  s.lastCreak = null;
  s.message = `${s.hungKg} kg on the hook. ${targetHint(s)}`;
  return s;
}

function targetKg(s) {
  return s.phase === 'hatch' ? PORTER_KG + (s.trunkCarried ? TRUNK_KG : 0) : CRATE_KG;
}

function targetHint(s) {
  return s.phase === 'hatch'
    ? 'The cage will carry a man. What does a man weigh?'
    : 'The crate is stencilled 23 kg. Balance it exactly.';
}

// Free: a test pull. The rope creaks which way it wants to go; nothing
// snaps for listening.
function testPull(s) {
  if (s.phase !== 'cage' && s.phase !== 'hatch') return s;
  s.testPulls += 1;
  const target = targetKg(s);
  s.lastCreak = s.hungKg === target ? 'balanced' : (s.hungKg > target ? 'heavy' : 'light');
  s.message = s.lastCreak === 'balanced'
    ? 'The rope goes quiet. Perfectly balanced. Now commit the pull.'
    : s.lastCreak === 'heavy'
      ? 'Creak — the hook side sinks. Too much iron.'
      : 'Creak — the cage side sinks. Not enough iron.';
  return s;
}

function snapStrand(s, why) {
  s.strands -= 1;
  if (s.strands <= 0) {
    s.phase = 'fallen';
    s.message = 'The last strand parts. The cage drops into the dark below the shaft.';
    s.grade = 'FALLEN — the rope kept the score';
  } else {
    s.message = `${why} A strand snaps — ${s.strands} left.`;
  }
}

// Priced: commit the pull. Balanced opens the lock; unbalanced costs one
// strand, every time, no exceptions.
function commitPull(s) {
  if (s.phase !== 'cage' && s.phase !== 'hatch') return s;
  s.pulls += 1;
  if (s.hungKg !== targetKg(s)) {
    snapStrand(s, s.phase === 'hatch'
      ? 'The cage lurches and jams against the hatch frame.'
      : 'The cage slams down a hand-span and jams.');
    return s;
  }
  if (s.phase === 'cage') {
    s.cageUp = true;
    s.phase = 'hatch';
    s.hungPlates = [];
    s.hungKg = 0;
    s.lastCreak = null;
    s.message = '23 against 23 — the crate rises smooth as breath. Above: a hatch, and a platform scale.';
    progress(s);
  } else {
    if (s.trunkCarried) {
      // Balanced at 76 with the trunk: the hatch frame is a man's width.
      snapStrand(s, 'Balanced — but a man and his trunk do not fit the hatch.');
      return s;
    }
    s.phase = 'escaped';
    s.grade = s.strands === 3 ? 'OUT CLEAN — every strand intact'
      : s.strands === 2 ? 'OUT — one strand poorer'
      : 'OUT BY A THREAD';
    s.message = '62 against 62. Bram rises through the hatch into morning, travelling light.';
    progress(s);
  }
  return s;
}

// Free: stand on the scale. The final number is earned by looking.
function standOnScale(s) {
  if (s.phase !== 'hatch') return s;
  s.scaleSeen = true;
  s.message = 'The scale needle settles: 62 kg, coat, boots and all. The last lock is your own weight.';
  progress(s);
  return s;
}

// Free, and the understanding the final lock rewards: leave the trunk.
function dropTrunk(s) {
  if (s.phase !== 'hatch' || !s.trunkCarried) return s;
  s.trunkCarried = false;
  s.message = 'Bram sets the trunk down. Whatever he was carrying, it stays in the shaft.';
  progress(s);
  return s;
}

function tick(s, dtSeconds) {
  if (s.phase === 'escaped' || s.phase === 'fallen') return s;
  s.seconds += dtSeconds;
  return s;
}

// A hint only once the room has stalled — never before 90 quiet seconds.
function hint(s) {
  if (s.seconds - s.lastProgressAt < HINT_AFTER_SECONDS) return null;
  if (s.phase === 'cabinet') return 'Hint: the tags are the code. Add every bag.';
  if (s.phase === 'cage') return 'Hint: test pulls are free. Listen, then commit at 23.';
  if (s.phase === 'hatch') return 'Hint: weigh the man, drop the trunk, hang 62.';
  return null;
}

function inventory(s) {
  const items = ['LUGGAGE TAGS'];
  if (s.cabinetOpen) items.push('IRON PLATES', 'OIL CAN');
  if (s.phase === 'hatch' || s.phase === 'escaped') items.push('SCALE 62 KG');
  items.push(s.trunkCarried ? 'TRUNK 14 KG' : 'TRUNK LEFT BEHIND');
  return items;
}

// Node test shim; in the browser these are plain globals (classic scripts,
// so the game also runs from file:// with no server and no build step).
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { TAG_WEIGHTS, CABINET_CODE, CRATE_KG, PORTER_KG, TRUNK_KG,
    WEIGHT_PLATES, HINT_AFTER_SECONDS, newGame, countTags, pressKey,
    togglePlate, testPull, commitPull, standOnScale, dropTrunk, tick, hint,
    inventory, targetKg };
}
