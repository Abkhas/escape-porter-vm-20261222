// stall-hints.js — a hint only once the room has stalled (90 quiet seconds).
// SPDX-License-Identifier: MIT

function drawHint(ctx, s, t) {
  const h = hint(s);
  if (!h) return;
  ctx.fillStyle = 'rgba(10,16,18,0.88)';
  rr(ctx, 262, 140, 500, 34, 17); ctx.fill();
  ctx.strokeStyle = 'rgba(232,180,90,0.8)'; ctx.lineWidth = 2;
  rr(ctx, 262, 140, 500, 34, 17); ctx.stroke();
  txt(ctx, h, 512, 158, 16, '#ffe9b8', 'center', 700, 'Georgia, serif');
}
