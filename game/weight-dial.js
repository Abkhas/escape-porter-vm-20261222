// weight-dial.js — the counterweight hook, its plates, and the giant dial.
// SPDX-License-Identifier: MIT
// One visible mechanic: hang iron until the dial equals the load. The dial
// needle and the hung stack both answer at once; the pull is priced.

const PLATE_RECTS = WEIGHT_PLATES.map((kg, i) => ({
  kg, index: i, x: 448 + (i % 5) * 41, y: 200 + Math.floor(i / 5) * 52, w: 38, h: 46,
}));

function drawHookAndDial(ctx, s, t) {
  const hookX = 556;
  const target = targetKg(s);
  const balanced = s.hungKg === target && (s.phase === 'cage' || s.phase === 'hatch');
  const sway = Math.sin(t * 1.1) * 2;

  // Pulley wheel at the top of the shaft.
  ctx.fillStyle = '#22282c';
  ctx.beginPath(); ctx.arc(556, 92, 34, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#c9973f'; ctx.lineWidth = 5; ctx.stroke();
  ctx.strokeStyle = '#8d9aa0'; ctx.lineWidth = 4;
  for (let i = 0; i < 4; i++) {
    const a = t * 0.15 + i * Math.PI / 2;
    ctx.beginPath();
    ctx.moveTo(556, 92);
    ctx.lineTo(556 + Math.cos(a) * 30, 92 + Math.sin(a) * 30);
    ctx.stroke();
  }
  ctx.fillStyle = '#e8b45a';
  ctx.beginPath(); ctx.arc(556, 92, 8, 0, Math.PI * 2); ctx.fill();

  // Rope: pulley to cage, pulley to hook, pulley to Bram's hands.
  ctx.strokeStyle = '#d8c49a'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(582, 78); ctx.lineTo(800, 118); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(532, 80); ctx.lineTo(hookX + sway, 300); ctx.stroke();
  ctx.strokeStyle = 'rgba(216,196,154,0.85)';
  ctx.beginPath(); ctx.moveTo(532, 104); ctx.quadraticCurveTo(510, 170, 502, 238); ctx.stroke();

  // Hung plates stacked on the hook, each labelled.
  shadow(ctx, hookX, 548, 120, 0.35);
  let py = 300;
  const hung = [...s.hungPlates].sort((a, b) => WEIGHT_PLATES[b] - WEIGHT_PLATES[a]);
  for (const i of hung) {
    const kg = WEIGHT_PLATES[i];
    const w = 44 + kg * 3.4;
    ctx.fillStyle = '#22282c';
    rr(ctx, hookX + sway - w / 2, py, w, 26, 8); ctx.fill();
    ctx.strokeStyle = balanced ? '#7dd88f' : '#8d9aa0'; ctx.lineWidth = 2.5;
    rr(ctx, hookX + sway - w / 2, py, w, 26, 8); ctx.stroke();
    txt(ctx, `${kg}`, hookX + sway, py + 14, 16, '#e8eef0', 'center', 900, 'Arial, sans-serif');
    py += 29;
  }
  ctx.strokeStyle = '#c9973f'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(hookX + sway, 292, 11, Math.PI * 0.1, Math.PI * 1.5); ctx.stroke();
  txt(ctx, 'COUNTERWEIGHT', hookX, 272, 13, '#b9c4bd', 'center', 900, 'Arial, sans-serif');

  // Giant dial: hung kg against target, needle + number both giant.
  const dx = 556, dy = 440, dr = 58;
  shadow(ctx, dx, dy + dr + 8, 130, 0.4);
  ctx.fillStyle = '#10181a';
  ctx.beginPath(); ctx.arc(dx, dy, dr, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = balanced ? '#7dd88f' : '#c9973f'; ctx.lineWidth = 6; ctx.stroke();
  for (let v = 0; v <= 80; v += 10) {
    const a = Math.PI * 0.75 + (v / 80) * Math.PI * 1.5;
    ctx.strokeStyle = '#b9c4bd'; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(dx + Math.cos(a) * (dr - 12), dy + Math.sin(a) * (dr - 12));
    ctx.lineTo(dx + Math.cos(a) * (dr - 4), dy + Math.sin(a) * (dr - 4));
    ctx.stroke();
  }
  // Target tick in green, needle in brass.
  const ta = Math.PI * 0.75 + (target / 80) * Math.PI * 1.5;
  ctx.strokeStyle = '#7dd88f'; ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(dx + Math.cos(ta) * (dr - 18), dy + Math.sin(ta) * (dr - 18));
  ctx.lineTo(dx + Math.cos(ta) * (dr - 2), dy + Math.sin(ta) * (dr - 2));
  ctx.stroke();
  const na = Math.PI * 0.75 + (Math.min(s.hungKg, 80) / 80) * Math.PI * 1.5;
  ctx.strokeStyle = '#e8b45a'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(dx, dy); ctx.lineTo(dx + Math.cos(na) * (dr - 16), dy + Math.sin(na) * (dr - 16)); ctx.stroke();
  ctx.fillStyle = '#e8b45a';
  ctx.beginPath(); ctx.arc(dx, dy, 8, 0, Math.PI * 2); ctx.fill();
  txt(ctx, `${s.hungKg}`, dx, dy + 24, 34, balanced ? '#7dd88f' : '#fff3d6', 'center', 900, 'Arial, sans-serif');
  txt(ctx, `OF ${target} KG`, dx, dy + 47, 12, '#b9c4bd', 'center', 900, 'Arial, sans-serif');
}

function drawPlateRack(ctx, s, t) {
  if (!s.cabinetOpen) return;
  txt(ctx, 'IRON PLATES — CLICK TO HANG', 550, 186, 13, '#b9c4bd', 'center', 900, 'Arial, sans-serif');
  for (const r of PLATE_RECTS) {
    const hung = s.hungPlates.includes(r.index);
    ctx.fillStyle = hung ? 'rgba(34,40,44,0.35)' : '#22282c';
    rr(ctx, r.x, r.y, r.w, r.h, 8); ctx.fill();
    ctx.strokeStyle = hung ? 'rgba(141,154,160,0.4)' : '#c9973f';
    ctx.lineWidth = 2.5; rr(ctx, r.x, r.y, r.w, r.h, 8); ctx.stroke();
    txt(ctx, `${r.kg}`, r.x + r.w / 2, r.y + r.h / 2 - 6, 19,
      hung ? 'rgba(232,238,240,0.35)' : '#fff3d6', 'center', 900, 'Arial, sans-serif');
    txt(ctx, 'KG', r.x + r.w / 2, r.y + r.h / 2 + 13, 10,
      hung ? 'rgba(185,196,189,0.35)' : '#b9c4bd', 'center', 800, 'Arial, sans-serif');
  }
}
