// luggage-tags.js — the clue in plain sight + Lock 1, the weight cabinet.
// SPDX-License-Identifier: MIT
// Three bags, three tags, one stencil: 8 + 5 + 3. The keypad beside them
// is the first lock; counting is forced before guessing is allowed.

const TAGS_RECT = { x: 150, y: 398, w: 300, h: 142 };
const KEYPAD_RECT = { x: 166, y: 206, w: 112, h: 150 };

function bag(ctx, x, y, w, h, body, strap, tagKg, counted) {
  shadow(ctx, x + w / 2, y + h + 4, w, 0.4);
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, body); g.addColorStop(1, '#241811');
  ctx.fillStyle = g;
  rr(ctx, x, y, w, h, 12); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.55)'; ctx.lineWidth = 3; rr(ctx, x, y, w, h, 12); ctx.stroke();
  ctx.fillStyle = strap;
  ctx.fillRect(x + w * 0.22, y, 12, h);
  ctx.fillRect(x + w * 0.72, y, 12, h);
  ctx.strokeStyle = '#c9973f'; ctx.lineWidth = 4;
  rr(ctx, x + w / 2 - 26, y - 16, 52, 20, 9); ctx.stroke();
  // The tag: big, pale, swinging slightly — the largest clue object.
  ctx.save();
  ctx.translate(x + w / 2, y + 8);
  ctx.rotate(Math.sin(tagKg) * 0.06);
  ctx.strokeStyle = '#d8c49a'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 22); ctx.stroke();
  ctx.fillStyle = counted ? '#ffe9b8' : '#e8dcc0';
  rr(ctx, -34, 22, 68, 46, 6); ctx.fill();
  ctx.strokeStyle = '#8a6f3f'; ctx.lineWidth = 2; rr(ctx, -34, 22, 68, 46, 6); ctx.stroke();
  txt(ctx, `${tagKg}`, 0, 40, 30, '#3a2410', 'center', 900, 'Arial, sans-serif');
  txt(ctx, 'KG', 0, 60, 12, '#7a5a28', 'center', 800, 'Arial, sans-serif');
  ctx.restore();
}

function drawLuggage(ctx, s, t) {
  // Stencil on the wall above the bags: the rule, in the room, not a panel.
  txt(ctx, 'CABINET = ALL BAGS TOGETHER', 222, 384, 17, 'rgba(243,217,164,0.92)', 'center', 900, 'Arial, sans-serif');
  bag(ctx, 150, 448, 122, 92, '#6b4a2c', '#3a2817', 8, s.tagsCounted);
  bag(ctx, 276, 468, 100, 72, '#54604f', '#2e362b', 5, s.tagsCounted);
  bag(ctx, 378, 466, 80, 62, '#71563a', '#42301e', 3, s.tagsCounted);
  if (s.tagsCounted && !s.cabinetOpen) {
    txt(ctx, '8 + 5 + 3 = ?', 222, 414, 24, '#ffe9b8', 'center', 900, 'Arial, sans-serif');
  }
  // Bram's own trunk, apart from the tagged bags: 14 kg he must leave.
  if (s.trunkCarried || s.phase === 'hatch' || s.phase === 'escaped') {
    const tx = s.trunkCarried ? 466 : 470;
    shadow(ctx, tx + 46, 546, 100, 0.4);
    ctx.fillStyle = '#4c2f22';
    rr(ctx, tx, 492, 92, 50, 9); ctx.fill();
    ctx.strokeStyle = '#c9973f'; ctx.lineWidth = 3; rr(ctx, tx, 492, 92, 50, 9); ctx.stroke();
    txt(ctx, 'TRUNK 14', tx + 46, 517, 15, '#f3d9a4', 'center', 900, 'Arial, sans-serif');
  }
}

function drawCabinet(ctx, s, t) {
  const { x, y, w, h } = KEYPAD_RECT;
  shadow(ctx, x + w / 2, y + h + 6, w + 30, 0.4);
  const g = ctx.createLinearGradient(x, y, x + w, y + h);
  g.addColorStop(0, s.cabinetOpen ? '#4d5a4a' : '#3d4a4d');
  g.addColorStop(1, '#1c2628');
  ctx.fillStyle = g;
  rr(ctx, x, y, w, h, 10); ctx.fill();
  ctx.strokeStyle = '#c9973f'; ctx.lineWidth = 3; rr(ctx, x, y, w, h, 10); ctx.stroke();
  txt(ctx, 'LOCK 1', x + w / 2, y + 20, 16, '#f3d9a4', 'center', 900, 'Arial, sans-serif');
  txt(ctx, 'WEIGHT CABINET', x + w / 2, y + 40, 11, '#b9c4bd', 'center', 800, 'Arial, sans-serif');
  if (s.cabinetOpen) {
    // Open: plates stacked inside, green OPEN chip.
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = '#22282c';
      ctx.beginPath(); ctx.ellipse(x + w / 2, y + 118 - i * 16, 34, 11, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#8d9aa0'; ctx.lineWidth = 2; ctx.stroke();
    }
    ctx.fillStyle = '#2e7d4f';
    rr(ctx, x + 24, y + 54, w - 48, 24, 12); ctx.fill();
    txt(ctx, 'OPEN ✓', x + w / 2, y + 67, 15, '#eafff0', 'center', 900, 'Arial, sans-serif');
  } else {
    // Keypad: display + digit grid, the dial/keypad criterion object.
    ctx.fillStyle = '#0d1512';
    rr(ctx, x + 16, y + 52, w - 32, 30, 5); ctx.fill();
    txt(ctx, s.keypad ? s.keypad.padEnd(2, '·') : '··', x + w / 2, y + 68, 24, '#9fe8b0', 'center', 900, 'Courier New, monospace');
    for (let d = 1; d <= 9; d++) {
      const cx = x + 24 + ((d - 1) % 3) * 35;
      const cy = y + 100 + Math.floor((d - 1) / 3) * 17;
      ctx.fillStyle = '#141e20';
      ctx.beginPath(); ctx.arc(cx, cy, 8, 0, Math.PI * 2); ctx.fill();
      txt(ctx, String(d), cx, cy + 1, 11, '#d8e2da', 'center', 800, 'Arial, sans-serif');
    }
  }
}
