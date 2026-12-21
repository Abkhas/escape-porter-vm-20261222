// porter-actor.js — Bram the night porter, the big acting character.
// SPDX-License-Identifier: MIT
// He hauls the rope with his whole weight: lean, arms and coat all answer
// the state — straining on a pull, upright and travelling light at the end.

function drawPorter(ctx, s, t) {
  const escaped = s.phase === 'escaped';
  const fallen = s.phase === 'fallen';
  const breathe = Math.sin(t * 1.6) * 3;
  const strain = s.phase === 'cage' || s.phase === 'hatch' ? Math.sin(t * 2.2) * 4 : 0;
  const x = escaped ? 800 : 352;
  const feetY = escaped ? 452 : 548;
  const lean = escaped ? 0 : 0.16 + strain * 0.004;

  shadow(ctx, x, feetY + 6, escaped ? 150 : 230, 0.42);
  ctx.save();
  ctx.translate(x, feetY);
  const scale = escaped ? 0.72 : 0.8;
  ctx.scale(scale, scale);
  ctx.rotate(fallen ? 0.05 : -lean);

  // Legs: braced wide, boots planted.
  ctx.strokeStyle = '#232a33'; ctx.lineWidth = 30; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-6, -168); ctx.lineTo(-58, -14); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(14, -168); ctx.lineTo(66, -20); ctx.stroke();
  ctx.fillStyle = '#17120e';
  rr(ctx, -96, -22, 58, 20, 7); ctx.fill();
  rr(ctx, 40, -28, 60, 20, 7); ctx.fill();

  // Long porter's coat, brass buttons, warm rim light on the cage side.
  const coat = ctx.createLinearGradient(-70, -360, 80, -140);
  coat.addColorStop(0, '#5d1f26');
  coat.addColorStop(0.6, '#7c2a30');
  coat.addColorStop(1, '#93363a');
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-52, -352 + breathe);
  ctx.quadraticCurveTo(0, -372 + breathe, 54, -350 + breathe);
  ctx.quadraticCurveTo(72, -240, 62, -128);
  ctx.quadraticCurveTo(0, -108, -64, -130);
  ctx.quadraticCurveTo(-70, -245, -52, -352 + breathe);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,205,130,0.55)'; ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(54, -348 + breathe);
  ctx.quadraticCurveTo(72, -240, 62, -130);
  ctx.stroke();
  ctx.fillStyle = '#e8b45a';
  for (let i = 0; i < 4; i++) {
    ctx.beginPath(); ctx.arc(16, -322 + i * 44 + breathe, 6, 0, Math.PI * 2); ctx.fill();
  }
  // Belt + keys.
  ctx.fillStyle = '#2a1c12'; ctx.fillRect(-62, -196, 128, 20);
  ctx.fillStyle = '#e8b45a'; rr(ctx, -8, -194, 24, 16, 3); ctx.fill();
  ctx.strokeStyle = '#c9973f'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(52, -162, 11, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(52, -151); ctx.lineTo(52, -128); ctx.stroke();

  // Arms hauling the rope up toward the pulley (or raised, escaped).
  ctx.strokeStyle = '#6e262c'; ctx.lineWidth = 27;
  if (escaped) {
    ctx.beginPath(); ctx.moveTo(-44, -332); ctx.lineTo(-104, -428); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(48, -332); ctx.lineTo(112, -420); ctx.stroke();
  } else {
    const pull = Math.sin(t * 2.2) * 9;
    ctx.beginPath(); ctx.moveTo(46, -330 + breathe); ctx.lineTo(128, -404 + pull); ctx.stroke();
    ctx.strokeStyle = '#8c343a'; ctx.lineWidth = 24;
    ctx.beginPath(); ctx.moveTo(44, -306 + breathe); ctx.lineTo(112, -296 - pull); ctx.stroke();
  }
  // Hands.
  ctx.fillStyle = '#d9a075';
  const hands = escaped ? [[-104, -428], [112, -420]]
    : [[128, -404 + Math.sin(t * 2.2) * 9], [112, -296 - Math.sin(t * 2.2) * 9]];
  for (const [hx, hy] of hands) {
    ctx.beginPath(); ctx.arc(hx, hy, 15, 0, Math.PI * 2); ctx.fill();
  }

  // Head: cap, moustache, eyes on the cage. Unease, not cartoon.
  const hy = -398 + breathe;
  ctx.fillStyle = '#d9a075';
  ctx.beginPath(); ctx.arc(4, hy, 35, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(120,60,30,0.35)';
  ctx.beginPath(); ctx.arc(22, hy + 10, 30, 0.2, 1.7); ctx.fill();
  ctx.fillStyle = '#3d1a1e';
  ctx.beginPath(); ctx.ellipse(2, hy - 30, 46, 20, 0, Math.PI, 0); ctx.fill();
  rr(ctx, -46, hy - 34, 96, 12, 6); ctx.fill();
  ctx.fillStyle = '#e8b45a'; rr(ctx, -14, hy - 50, 30, 10, 4); ctx.fill();
  ctx.fillStyle = '#d9a075';
  ctx.beginPath(); ctx.arc(-32, hy + 4, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c9973f';
  ctx.beginPath(); ctx.ellipse(2, hy + 42, 34, 13, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(18, hy + 44, 16, 44);
  ctx.fillStyle = '#241a14';
  ctx.beginPath(); ctx.arc(20, hy - 2, 4.5, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#241a14'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(8, hy - 14); ctx.lineTo(30, hy - 10); ctx.stroke();
  // Moustache.
  ctx.strokeStyle = '#4a3423'; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(6, hy + 20); ctx.quadraticCurveTo(28, hy + 28, 40, hy + 18); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(6, hy + 20); ctx.quadraticCurveTo(-12, hy + 27, -22, hy + 17); ctx.stroke();

  ctx.restore();

  // Name plate on the coat pocket: who you are, readable at sheet size.
  if (!escaped) txt(ctx, 'BRAM · 62 KG', x - 6, feetY - 252 + breathe, 15, '#f3d9a4', 'center', 800, 'Arial, sans-serif');
}
