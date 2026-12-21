// input-and-loop.js — canvas, hotspots, keyboard, the render loop.
// SPDX-License-Identifier: MIT
// Clicks answer at once: tags count, plates clank, test pulls creak,
// committed pulls rise or snap. ?shot=1..4 stages the screenshot states.

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const still = params.get('still') === '1';
let s = newGame();

function hangValues(values) {
  for (const v of values) {
    const i = WEIGHT_PLATES.findIndex((p, idx) => p === v && !s.hungPlates.includes(idx));
    if (i >= 0) togglePlate(s, i);
  }
}
function openCabinet() { countTags(s); pressKey(s, 1); pressKey(s, 6); }

// Screenshot states: cover is mid-decision at Lock 2, one strand gone.
const shot = params.get('shot');
if (shot) { document.querySelector('.how').style.display = 'none'; canvas.style.border = 'none'; canvas.style.borderRadius = '0'; }
if (shot === '1') {
  openCabinet(); hangValues([10, 10, 1]); s.strands = 2; s.pulls = 1;
  s.message = '21 against 23 — add 2, or pull and pay.';
} else if (shot === '2') {
  countTags(s); pressKey(s, 1);
  s.message = 'Eight and five and three. Sixteen, Bram. Type it.';
} else if (shot === '3') {
  openCabinet(); hangValues([10, 10, 2, 1]); commitPull(s);
  standOnScale(s); dropTrunk(s); hangValues([20, 20, 10, 10]); s.strands = 2;
  s.message = '62 on the scale, 60 on the hook. Two kilos between Bram and morning.';
} else if (shot === '4') {
  openCabinet(); hangValues([10, 10, 2, 1]); commitPull(s);
  standOnScale(s); dropTrunk(s); hangValues([20, 20, 10, 10, 2]); s.strands = 2;
  commitPull(s);
}

function act(id) {
  const before = s.phase;
  if (id === 'look') {
    if (s.phase === 'cabinet') countTags(s);
    else if (s.phase === 'hatch') standOnScale(s);
    else testPull(s);
  } else if (id === 'test') {
    testPull(s);
    if (s.lastCreak === 'heavy') cue.creakHeavy();
    else if (s.lastCreak === 'light') cue.creakLight();
    else if (s.lastCreak === 'balanced') cue.balanced();
  } else if (id === 'commit') {
    if (s.phase === 'cabinet') { countTags(s); return; }
    const strands = s.strands;
    commitPull(s);
    if (s.strands < strands) cue.snap();
    else if (s.phase !== before) { cue.unlock(); cue.rise(); }
  } else if (id === 'drop') {
    if (s.phase === 'hatch') dropTrunk(s);
  }
}

function inRect(r, x, y) { return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h; }

canvas.addEventListener('click', (e) => {
  const box = canvas.getBoundingClientRect();
  const x = (e.clientX - box.left) * (1024 / box.width);
  const y = (e.clientY - box.top) * (640 / box.height);
  for (const b of BUTTONS) if (inRect(b, x, y)) { act(b.id); return; }
  if (inRect(TAGS_RECT, x, y)) { countTags(s); return; }
  if (inRect(KEYPAD_RECT, x, y) && s.phase === 'cabinet') {
    // Digit grid inside the cabinet face.
    const col = Math.floor((x - (KEYPAD_RECT.x + 7)) / 35);
    const row = Math.floor((y - (KEYPAD_RECT.y + 92)) / 17);
    if (col >= 0 && col < 3 && row >= 0 && row < 3) {
      pressKey(s, row * 3 + col + 1); cue.key();
      if (s.cabinetOpen) cue.unlock();
    } else countTags(s);
    return;
  }
  for (const r of PLATE_RECTS) {
    if (inRect(r, x, y) && s.cabinetOpen) { togglePlate(s, r.index); cue.plate(); return; }
  }
  if (x > 560 && x < 670 && y > 490 && s.phase === 'hatch') standOnScale(s);
});

window.addEventListener('keydown', (e) => {
  if (e.key >= '0' && e.key <= '9') {
    if (s.phase === 'cabinet') { pressKey(s, Number(e.key)); cue.key(); }
    else if (e.key >= '1') { togglePlate(s, Number(e.key) - 1); cue.plate(); }
  } else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act('commit'); }
  else if (e.key === 't' || e.key === 'T') act('test');
  else if (e.key === 'l' || e.key === 'L') act('look');
  else if (e.key === 'd' || e.key === 'D') act('drop');
  else if (e.key === 'r' || e.key === 'R') s = newGame();
});

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!still) tick(s, dt);
  const t = still ? 1.25 : now / 1000;
  drawRoom(ctx, s, t);
  drawCage(ctx, s, t);
  drawHookAndDial(ctx, s, t);
  drawPlateRack(ctx, s, t);
  drawCabinet(ctx, s, t);
  drawPorter(ctx, s, t);
  drawLuggage(ctx, s, t);
  drawStrands(ctx, s, t);
  drawHeadline(ctx, s, t);
  drawHint(ctx, s, t);
  drawDecisionStrip(ctx, s, t);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
