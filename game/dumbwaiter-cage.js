// dumbwaiter-cage.js — Lock 2 (the cage) and Lock 3 (the hatch).
// SPDX-License-Identifier: MIT
// The cage is the biggest object in the room: iron bars, the 23 kg crate,
// the counterweight hook beside it, and the hatch it must rise through.

const CAGE_RECT = { x: 682, y: 158, w: 256, h: 384 };

function drawCage(ctx, s, t) {
  const { x, w } = CAGE_RECT;
  const sway = Math.sin(t * 1.1) * 3;
  const lift = s.phase === 'escaped' ? -120 : (s.cageUp ? -64 : 0);
  const top = CAGE_RECT.y + lift;
  const bottom = top + CAGE_RECT.h;

  // Shaft rails.
  ctx.strokeStyle = 'rgba(0,0,0,0.6)'; ctx.lineWidth = 8;
  for (const rx of [x - 14, x + w + 14]) {
    ctx.beginPath(); ctx.moveTo(rx, 56); ctx.lineTo(rx, 545); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(201,151,63,0.35)'; ctx.lineWidth = 2;
  for (const rx of [x - 14, x + w + 14]) {
    ctx.beginPath(); ctx.moveTo(rx - 3, 56); ctx.lineTo(rx - 3, 545); ctx.stroke();
  }

  shadow(ctx, x + w / 2, 550, w + 40, 0.45);
  // Sway ghost: where the cage was a beat ago — motion proof in a still.
  ctx.strokeStyle = 'rgba(190,220,215,0.20)'; ctx.lineWidth = 4;
  rr(ctx, x - sway * 2.4 - 7, top + 4, w, CAGE_RECT.h, 8); ctx.stroke();
  ctx.save();
  ctx.translate(sway, 0);

  // Cage frame.
  ctx.fillStyle = 'rgba(16,24,26,0.72)';
  rr(ctx, x, top, w, CAGE_RECT.h, 8); ctx.fill();
  ctx.strokeStyle = '#0b1113'; ctx.lineWidth = 10;
  rr(ctx, x, top, w, CAGE_RECT.h, 8); ctx.stroke();
  ctx.strokeStyle = 'rgba(201,151,63,0.8)'; ctx.lineWidth = 3;
  rr(ctx, x + 5, top + 5, w - 10, CAGE_RECT.h - 10, 6); ctx.stroke();
  // Bars.
  ctx.strokeStyle = 'rgba(190,205,200,0.5)'; ctx.lineWidth = 5;
  for (let bx = x + 34; bx < x + w - 10; bx += 34) {
    ctx.beginPath(); ctx.moveTo(bx, top + 8); ctx.lineTo(bx, bottom - 8); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(x + 6, top + 130); ctx.lineTo(x + w - 6, top + 130); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 6, bottom - 96); ctx.lineTo(x + w - 6, bottom - 96); ctx.stroke();

  if (s.phase !== 'escaped') {
    // Parcels on the cage shelf: the shaft's other cargo, labelled.
    for (const [px, pw, label] of [[x + 22, 92, 'MAIL'], [x + w - 114, 92, 'GLASS']]) {
      ctx.fillStyle = '#7a5a36';
      rr(ctx, px, top + 66, pw, 52, 5); ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 2.5; rr(ctx, px, top + 66, pw, 52, 5); ctx.stroke();
      ctx.strokeStyle = '#4a3423'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(px + pw / 2, top + 66); ctx.lineTo(px + pw / 2, top + 118); ctx.stroke();
      txt(ctx, label, px + pw / 2, top + 93, 15, '#fff3d6', 'center', 900, 'Arial, sans-serif');
    }
    // The crate: stencilled weight is the Lock 2 target, huge and plain.
    const cx = x + 36, cy = bottom - 232, cw = w - 72, ch = 200;
    const wood = ctx.createLinearGradient(cx, cy, cx, cy + ch);
    wood.addColorStop(0, '#8a643c'); wood.addColorStop(1, '#5d4126');
    ctx.fillStyle = wood;
    rr(ctx, cx, cy, cw, ch, 6); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 3;
    for (let py = cy + 34; py < cy + ch; py += 34) {
      ctx.beginPath(); ctx.moveTo(cx, py); ctx.lineTo(cx + cw, py); ctx.stroke();
    }
    ctx.strokeStyle = '#3a2817'; ctx.lineWidth = 7;
    ctx.strokeRect(cx + 6, cy + 6, cw - 12, ch - 12);
    // Wood grain + corner nails.
    ctx.strokeStyle = 'rgba(58,40,23,0.45)'; ctx.lineWidth = 2;
    for (let g = 0; g < 9; g++) {
      const gy = cy + 16 + g * 21;
      ctx.beginPath(); ctx.moveTo(cx + 12, gy);
      ctx.quadraticCurveTo(cx + cw / 2, gy + ((g % 3) - 1) * 5, cx + cw - 12, gy); ctx.stroke();
    }
    ctx.fillStyle = '#2c1e14';
    for (const [nx, ny] of [[14,14],[cw-14,14],[14,ch-14],[cw-14,ch-14],[14,ch/2],[cw-14,ch/2]]) {
      ctx.beginPath(); ctx.arc(cx + nx, cy + ny, 4, 0, Math.PI * 2); ctx.fill();
    }
    txt(ctx, `${CRATE_KG} KG`, x + w / 2, cy + 66, 54, '#fff3d6', 'center', 900, 'Arial, sans-serif');
    txt(ctx, 'FRAGILE — DO NOT DROP', x + w / 2, cy + 112, 15, '#f3d9a4', 'center', 900, 'Arial, sans-serif');
  } else {
    txt(ctx, 'MORNING', x + w / 2, top + 84, 30, '#ffe9b8', 'center', 900, 'Georgia, serif');
    txt(ctx, 'the hatch stands open', x + w / 2, top + 116, 16, '#f3d9a4', 'center', 700, 'Georgia, serif');
  }

  // Lock chips on the cage: Lock 2 gate, Lock 3 hatch above.
  const lock2Open = s.cageUp || s.phase === 'escaped';
  ctx.fillStyle = lock2Open ? '#2e7d4f' : '#8c2f2f';
  rr(ctx, x + w / 2 - 86, top + 18, 172, 28, 14); ctx.fill();
  txt(ctx, lock2Open ? 'LOCK 2 · OPEN ✓' : 'LOCK 2 · BALANCE 23', x + w / 2, top + 33, 15, '#ffffff', 'center', 900, 'Arial, sans-serif');

  ctx.restore();

  // Lock 3 chip by the hatch.
  const lock3 = s.phase === 'escaped' ? ['LOCK 3 · OPEN ✓', '#2e7d4f']
    : s.phase === 'hatch' ? ['LOCK 3 · HANG 62', '#b07a1e']
    : ['LOCK 3 · THE HATCH', '#46545a'];
  ctx.fillStyle = lock3[1];
  rr(ctx, 676, 56, 152, 25, 12); ctx.fill();
  txt(ctx, lock3[0], 752, 69, 13, '#ffffff', 'center', 900, 'Arial, sans-serif');

  // Platform scale at the cage foot: where 62 is earned by looking.
  if (s.phase === 'hatch' || s.phase === 'escaped') {
    shadow(ctx, 612, 548, 110, 0.4);
    ctx.fillStyle = '#39464a';
    rr(ctx, 566, 500, 92, 44, 8); ctx.fill();
    ctx.strokeStyle = '#c9973f'; ctx.lineWidth = 3; rr(ctx, 566, 500, 92, 44, 8); ctx.stroke();
    ctx.fillStyle = '#e8dcc0';
    ctx.beginPath(); ctx.arc(612, 518, 17, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#8c2f2f'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(612, 518); ctx.lineTo(624, 506); ctx.stroke();
    txt(ctx, s.scaleSeen ? '62 KG' : 'SCALE', 612, 537, 14, '#ffe9b8', 'center', 900, 'Arial, sans-serif');
  }
}
