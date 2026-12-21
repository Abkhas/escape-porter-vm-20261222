// test-state.mjs — headless rules tests for THE PORTER'S SHAFT.
// SPDX-License-Identifier: MIT
// Run: node test-state.mjs
import { createRequire } from 'node:module';
const { newGame, countTags, pressKey, togglePlate, testPull, commitPull, standOnScale, dropTrunk, tick, hint, inventory, CABINET_CODE, CRATE_KG, PORTER_KG, WEIGHT_PLATES } = createRequire(import.meta.url)('./game/game-state.js');

let pass = 0, fail = 0;
function eq(name, got, want) {
  if (got === want) { pass += 1; } else { fail += 1; console.log(`FAIL ${name}: got ${got} want ${want}`); }
}
function hang(s, values) {
  // hang plates by value, first unused index each
  for (const v of values) {
    const i = WEIGHT_PLATES.findIndex((p, idx) => p === v && !s.hungPlates.includes(idx));
    togglePlate(s, i);
  }
}

// Lock 1: guessing before counting is refused, unpriced.
let s = newGame();
pressKey(s, 1); pressKey(s, 6);
eq('uncounted guess refused', s.cabinetOpen, false);
eq('uncounted guess unpriced', s.strands, 3);
countTags(s);
pressKey(s, 1); pressKey(s, 5);
eq('wrong code refused', s.cabinetOpen, false);
eq('wrong code unpriced', s.strands, 3);
pressKey(s, 1); pressKey(s, 6);
eq('code 16 opens cabinet', s.cabinetOpen, true);
eq('phase cage', s.phase, 'cage');
eq('code is tag sum', CABINET_CODE, 8 + 5 + 3);

// Lock 2: test pull free + directional; wrong commit snaps a strand.
hang(s, [10, 10, 1]); // 21
eq('hung 21', s.hungKg, 21);
testPull(s);
eq('creak light at 21', s.lastCreak, 'light');
eq('test pull free', s.strands, 3);
commitPull(s);
eq('wrong commit snaps strand', s.strands, 2);
eq('still cage phase', s.phase, 'cage');
hang(s, [2]); // 23
testPull(s);
eq('creak balanced at 23', s.lastCreak, 'balanced');
commitPull(s);
eq('balanced pull raises cage', s.cageUp, true);
eq('phase hatch', s.phase, 'hatch');
eq('hook cleared for final', s.hungKg, 0);

// Lock 3: scale reveals 62; trunk makes 76 fit-fail; light 62 escapes.
standOnScale(s);
eq('scale seen', s.scaleSeen, true);
hang(s, [20, 20, 10, 10, 2]); // 62 but trunk carried -> target 76
testPull(s);
eq('62 with trunk creaks light', s.lastCreak, 'light');
commitPull(s);
eq('unbalanced final snaps', s.strands, 1);
dropTrunk(s);
eq('trunk dropped', s.trunkCarried, false);
testPull(s);
eq('62 light balanced', s.lastCreak, 'balanced');
commitPull(s);
eq('escaped', s.phase, 'escaped');
eq('grade by thread', s.grade, 'OUT BY A THREAD');

// Travelling heavy balanced at 76 still fails the hatch width.
s = newGame(); countTags(s); pressKey(s, 1); pressKey(s, 6);
hang(s, [10, 10, 2, 1]); commitPull(s);
hang(s, [20, 20, 10, 10, 10, 5, 1]); // 76
eq('hung 76', s.hungKg, 76);
commitPull(s);
eq('heavy balanced jams hatch', s.strands, 2);
eq('not escaped heavy', s.phase, 'hatch');

// Lose path: three wrong commits drop the cage.
s = newGame(); countTags(s); pressKey(s, 1); pressKey(s, 6);
commitPull(s); commitPull(s);
eq('two strands gone', s.strands, 1);
commitPull(s);
eq('fallen at zero strands', s.phase, 'fallen');

// Hint only after a 90s stall.
s = newGame();
tick(s, 89);
eq('no hint at 89s', hint(s), null);
tick(s, 1);
eq('hint at 90s', typeof hint(s), 'string');
countTags(s);
eq('progress clears hint', hint(s), null);

// Inventory names the systems; plates can make both targets.
s = newGame(); countTags(s); pressKey(s, 1); pressKey(s, 6);
eq('inventory has plates', inventory(s).includes('IRON PLATES'), true);
eq('crate target', CRATE_KG, 23);
eq('porter target', PORTER_KG, 62);
eq('plates sum covers 76', WEIGHT_PLATES.reduce((a, b) => a + b, 0) >= 76, true);

console.log(`${pass}/${pass + fail} PASS`);
process.exit(fail ? 1 : 0);
