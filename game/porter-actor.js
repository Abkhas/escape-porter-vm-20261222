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

  // Coat folds + collar + scarf: cloth under strain, not a flat slab.
  ctx.strokeStyle = 'rgba(30,8,10,0.45)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (const [fx, bend] of [[-38, -14], [-12, -6], [38, 10]]) {
    ctx.beginPath(); ctx.moveTo(fx, -330 + breathe);
    ctx.quadraticCurveTo(fx + bend, -240, fx + bend * 1.4, -140); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255,190,120,0.28)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-30, -332 + breathe);
  ctx.quadraticCurveTo(-42, -240, -48, -146); ctx.stroke();
  ctx.fillStyle = '#e8dcc0';
  ctx.beginPath(); ctx.moveTo(-30, -356 + breathe); ctx.lineTo(30, -356 + breathe);
  ctx.lineTo(8, -318 + breathe); ctx.lineTo(-12, -318 + breathe); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#31424a';
  ctx.beginPath(); ctx.moveTo(-34, -360 + breathe); ctx.lineTo(34, -360 + breathe);
  ctx.lineTo(20, -336 + breathe); ctx.lineTo(-20, -336 + breathe); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c9973f'; ctx.beginPath(); ctx.arc(0, -342 + breathe, 7, 0, Math.PI * 2); ctx.fill();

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
  // Haul motion arcs trailing the raised hand.
  if (!escaped) {
    ctx.strokeStyle = 'rgba(255,220,160,0.35)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(96, -372, 44 + i * 17, -0.5 - i * 0.12, 0.55 - i * 0.1);
      ctx.stroke();
    }
  }
  // Hands.
  ctx.fillStyle = '#d9a075';
  const hands = escaped ? [[-104, -428], [112, -420]]
    : [[128, -404 + Math.sin(t * 2.2) * 9], [112, -296 - Math.sin(t * 2.2) * 9]];
  for (const [hx, hy] of hands) {
    ctx.beginPath(); ctx.arc(hx, hy, 15, 0, Math.PI * 2); ctx.fill();
    // Fingers wrapped round the rope + brass cuff stripe.
    ctx.strokeStyle = 'rgba(120,60,30,0.65)'; ctx.lineWidth = 3.5;
    for (let f = -1; f <= 1; f++) {
      ctx.beginPath(); ctx.arc(hx + f * 8, hy - 4, 7, Math.PI * 0.15, Math.PI * 0.95); ctx.stroke();
    }
  }
  if (!escaped) {
    ctx.strokeStyle = '#e8b45a'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(104, -388 + Math.sin(t * 2.2) * 9);
    ctx.lineTo(122, -374 + Math.sin(t * 2.2) * 9); ctx.stroke();
  }

  // Head: big, acting — eyes up at the pulley, brows raised, teeth
  // gritted under the moustache, sweat flying off the strain.
  const hy = -404 + breathe;
  // Neck + jaw shadow.
  ctx.fillStyle = '#c98a5c'; ctx.fillRect(-14, hy + 30, 34, 34);
  const skin = ctx.createLinearGradient(-40, hy - 40, 48, hy + 44);
  skin.addColorStop(0, '#e8b183'); skin.addColorStop(0.65, '#d9a075'); skin.addColorStop(1, '#b97a4e');
  ctx.fillStyle = skin;
  ctx.beginPath(); ctx.ellipse(4, hy, 41, 45, 0, 0, Math.PI * 2); ctx.fill();
  // Nose in near-profile, pointing up-right toward the cage.
  ctx.fillStyle = '#d9a075';
  ctx.beginPath(); ctx.moveTo(34, hy - 8); ctx.lineTo(54, hy + 10); ctx.lineTo(36, hy + 18);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(120,60,30,0.5)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(36, hy + 18); ctx.quadraticCurveTo(46, hy + 20, 50, hy + 14); ctx.stroke();
  // Ear + cheek shading + stubble jaw.
  ctx.fillStyle = '#c98a5c';
  ctx.beginPath(); ctx.arc(-34, hy + 6, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(150,80,40,0.30)';
  ctx.beginPath(); ctx.ellipse(24, hy + 16, 17, 12, 0.4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(74,52,35,0.35)';
  ctx.beginPath(); ctx.ellipse(10, hy + 38, 30, 13, 0, 0, Math.PI); ctx.fill();
  // Cap with brass badge, tilted back by the haul.
  ctx.fillStyle = '#3d1a1e';
  ctx.beginPath(); ctx.ellipse(-2, hy - 34, 50, 24, -0.10, Math.PI, 0); ctx.fill();
  ctx.save(); ctx.translate(0, hy - 38); ctx.rotate(-0.10);
  rr(ctx, -52, -4, 108, 13, 6); ctx.fill();
  ctx.fillStyle = '#e8b45a'; rr(ctx, -16, -22, 34, 12, 4); ctx.fill();
  ctx.fillStyle = '#3d1a1e'; ctx.beginPath(); ctx.arc(1, -16, 4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // Eyes wide, pupils up-right on the pulley; worried raised brows.
  for (const ex of [8, 30]) {
    ctx.fillStyle = '#fff6e6';
    ctx.beginPath(); ctx.ellipse(ex, hy - 6, 8.5, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#241a14';
    ctx.beginPath(); ctx.arc(ex + 3.5, hy - 11, 4.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(ex + 5, hy - 13, 1.5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = '#4a3423'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-2, hy - 24); ctx.quadraticCurveTo(10, hy - 31, 20, hy - 25); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(24, hy - 26); ctx.quadraticCurveTo(34, hy - 32, 42, hy - 26); ctx.stroke();
  // Gritted teeth under a big moustache.
  ctx.fillStyle = '#fff6e6'; rr(ctx, 2, hy + 30, 34, 11, 4); ctx.fill();
  ctx.strokeStyle = 'rgba(90,60,40,0.7)'; ctx.lineWidth = 2;
  for (let i = 1; i < 4; i++) {
    ctx.beginPath(); ctx.moveTo(2 + i * 8.5, hy + 30); ctx.lineTo(2 + i * 8.5, hy + 41); ctx.stroke();
  }
  ctx.strokeStyle = '#4a3423'; ctx.lineWidth = 11;
  ctx.beginPath(); ctx.moveTo(16, hy + 24); ctx.quadraticCurveTo(38, hy + 34, 52, hy + 20); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(16, hy + 24); ctx.quadraticCurveTo(-6, hy + 33, -24, hy + 20); ctx.stroke();
  // Sweat drops flung off by the strain (animated, visible in stills).
  if (!escaped && !fallen) {
    ctx.fillStyle = 'rgba(215,240,250,0.95)';
    for (let i = 0; i < 4; i++) {
      const ph = (t * 0.9 + i * 0.27) % 1;
      const sx = -40 - ph * 40, sy = hy - 34 + ph * ph * 58;
      ctx.beginPath(); ctx.ellipse(sx, sy, 4.6, 7.2, 0.5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(120,180,200,0.8)'; ctx.lineWidth = 1.6; ctx.stroke();
    }
  }

  ctx.restore();

  // Name plate on the coat pocket: who you are, readable at sheet size.
  if (!escaped) txt(ctx, 'BRAM · 62 KG', x - 44, feetY - 238 + breathe, 15, '#f3d9a4', 'center', 800, 'Arial, sans-serif');
}
