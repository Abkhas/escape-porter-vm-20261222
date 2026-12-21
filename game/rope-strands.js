// rope-strands.js — the loss counter: three strands, snapping one by one.
// SPDX-License-Identifier: MIT
// Giant and top-right, because the price of a wrong pull must read at
// sheet size before any small print does.

function drawStrands(ctx, s, t) {
  const x = 880, y = 122;
  ctx.fillStyle = 'rgba(10,16,18,0.78)';
  rr(ctx, x - 108, y - 34, 216, 76, 14); ctx.fill();
  ctx.strokeStyle = s.strands === 1 ? '#e05a4e' : 'rgba(201,151,63,0.7)';
  ctx.lineWidth = 3; rr(ctx, x - 108, y - 34, 216, 76, 14); ctx.stroke();

  for (let i = 0; i < 3; i++) {
    const sx = x - 82 + i * 30;
    const alive = i < s.strands;
    ctx.strokeStyle = alive ? '#e8c98a' : 'rgba(224,90,78,0.85)';
    ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath();
    if (alive) {
      const sway = Math.sin(t * 1.4 + i) * 2;
      ctx.moveTo(sx, y - 22);
      ctx.quadraticCurveTo(sx + sway, y, sx, y + 22);
    } else {
      // Snapped: two frayed ends that no longer meet.
      ctx.moveTo(sx, y - 22); ctx.lineTo(sx - 5, y - 4);
      ctx.moveTo(sx + 6, y + 22); ctx.lineTo(sx + 2, y + 6);
    }
    ctx.stroke();
    if (!alive) {
      ctx.strokeStyle = 'rgba(224,90,78,0.6)'; ctx.lineWidth = 2;
      for (const [fx, fy] of [[-9, -8], [0, -10], [8, 2], [-4, 10]]) {
        ctx.beginPath(); ctx.moveTo(sx, y + (fy < 0 ? -4 : 6)); ctx.lineTo(sx + fx, y + fy); ctx.stroke();
      }
    }
  }
  txt(ctx, `${s.strands} STRAND${s.strands === 1 ? '' : 'S'} LEFT`, x + 46, y + 2, 19,
    s.strands === 1 ? '#ff9a8a' : '#ffe9b8', 'center', 900, 'Arial, sans-serif');
}
