// decision-strip.js — headline, status line, priced options, inventory.
// SPDX-License-Identifier: MIT
// The only text furniture: one headline block, one decision strip with the
// priced cards, one inventory line. Everything else is objects in the room.

const BUTTONS = [
  { id: 'look', x: 24, y: 562, w: 218, h: 62 },
  { id: 'test', x: 254, y: 562, w: 218, h: 62 },
  { id: 'commit', x: 484, y: 562, w: 252, h: 62 },
  { id: 'drop', x: 748, y: 562, w: 252, h: 62 },
];

function buttonLabels(s) {
  const target = targetKg(s);
  if (s.phase === 'cabinet') return [
    ['COUNT THE TAGS', 'looking = free'],
    ['READ THE STENCIL', 'looking = free'],
    ['KEYPAD: ALL BAGS', 'wrong code = no loss'],
    ['THE TRUNK 14 KG', 'not yet — keep it'],
  ];
  if (s.phase === 'cage') return [
    ['INSPECT THE CRATE', 'looking = free'],
    ['TEST PULL', 'listening = free'],
    [`COMMIT PULL AT ${s.hungKg}`, s.hungKg === target ? 'balanced — cage rises' : `wrong = −1 strand (${s.strands} left)`],
    ['HANG / TAKE PLATES', 'thinking = free'],
  ];
  if (s.phase === 'hatch') return [
    ['STAND ON THE SCALE', 'looking = free'],
    ['TEST PULL', 'listening = free'],
    [`RIDE AT ${s.hungKg} KG`, s.hungKg === target && !s.trunkCarried ? '62 = 62 — through the hatch' : `wrong = −1 strand (${s.strands} left)`],
    [s.trunkCarried ? 'DROP THE TRUNK' : 'TRUNK LEFT BEHIND', s.trunkCarried ? 'travel light = free' : 'done ✓'],
  ];
  return [['', ''], ['', ''], [s.grade || '', ''], ['', '']];
}

function drawHeadline(ctx, s, t) {
  txt(ctx, 'THE LAST LOCK IS YOUR OWN WEIGHT', 26, 38, 30, '#fff3d6', 'left', 900, 'Georgia, serif');
  txt(ctx, "THE PORTER'S SHAFT", 26, 72, 17, '#e8b45a', 'left', 900, 'Arial, sans-serif');
  const status = {
    cabinet: 'Lock 1: the tags are the code. Count every bag.',
    cage: `Lock 1 open. Balance the 23 kg crate — dial reads ${s.hungKg}.`,
    hatch: s.scaleSeen
      ? 'The crate is up. Now the cage must carry a man: 62 kg, travelling light.'
      : 'The crate is up. A hatch above — and a scale. What does a man weigh?',
    escaped: s.grade,
    fallen: s.grade,
  }[s.phase];
  txt(ctx, status, 26, 98, 17, '#d8e2da', 'left', 700, 'Georgia, serif');
  // Bram's line: the room answering back, one line only.
  txt(ctx, `“${s.message}”`, 26, 126, 15, 'rgba(243,217,164,0.9)', 'left', 400, 'Georgia, serif');
}

function drawDecisionStrip(ctx, s, t) {
  // Inventory line above the cards.
  const items = inventory(s);
  ctx.fillStyle = 'rgba(10,16,18,0.82)';
  rr(ctx, 24, 528, 976, 26, 8); ctx.fill();
  txt(ctx, `INVENTORY · ${items.join('  ·  ')}`, 512, 542, 15, '#f3d9a4', 'center', 800, 'Arial, sans-serif');

  const labels = buttonLabels(s);
  BUTTONS.forEach((b, i) => {
    const [main, sub] = labels[i];
    const hot = i === 2 && s.phase !== 'escaped' && s.phase !== 'fallen';
    ctx.fillStyle = hot ? '#7c2a30' : 'rgba(16,26,28,0.92)';
    rr(ctx, b.x, b.y, b.w, b.h, 12); ctx.fill();
    ctx.strokeStyle = hot ? '#e8b45a' : 'rgba(201,151,63,0.65)';
    ctx.lineWidth = hot ? 3.5 : 2.5;
    rr(ctx, b.x, b.y, b.w, b.h, 12); ctx.stroke();
    txt(ctx, main, b.x + b.w / 2, b.y + 22, main.length > 22 ? 17 : 20, '#fff3d6', 'center', 900, 'Arial, sans-serif');
    txt(ctx, sub, b.x + b.w / 2, b.y + 46, 15, hot ? '#ffd9a0' : '#b9c4bd', 'center', 700, 'Arial, sans-serif');
  });
}
