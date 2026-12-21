// shaft-room.js — the one room: brick luggage shaft, hatch light, floor.
// SPDX-License-Identifier: MIT
// Also the shared drawing helpers every other module uses.

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function txt(ctx, str, x, y, size, color, align = 'left', weight = 800, font = 'Georgia, serif') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function shadow(ctx, x, y, w, alpha = 0.35) {
  ctx.save();
  ctx.fillStyle = `rgba(0,0,0,${alpha})`;
  ctx.beginPath();
  ctx.ellipse(x, y, w / 2, w / 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// Deterministic pseudo-random for bricks/dust so stills are stable.
function rng(seed) {
  let n = seed;
  return () => { n = (n * 16807) % 2147483647; return (n - 1) / 2147483646; };
}

function drawRoom(ctx, s, t) {
  const W = 1024, H = 640;
  // Wall: deep teal-ink gradient, warmer where the hatch light lands.
  const wall = ctx.createLinearGradient(0, 0, W, H);
  wall.addColorStop(0, '#16262b');
  wall.addColorStop(0.55, '#1d3230');
  wall.addColorStop(1, '#2a2c20');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, W, H);

  // Brick courses, faint and irregular.
  const rand = rng(12345);
  ctx.strokeStyle = 'rgba(0,0,0,0.28)';
  ctx.lineWidth = 2;
  for (let y = 36; y < 540; y += 34) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    const off = (y / 34) % 2 ? 44 : 0;
    for (let x = off; x < W; x += 88) {
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 34); ctx.stroke();
    }
  }
  for (let i = 0; i < 90; i++) {
    ctx.fillStyle = `rgba(${rand() > 0.5 ? '255,214,150' : '0,0,0'},${0.03 + rand() * 0.05})`;
    ctx.fillRect(rand() * W, rand() * 520, 30 + rand() * 70, 12 + rand() * 20);
  }

  // Shaft depth: side walls converging, ceiling beams, a pipe run — the
  // room is a vertical shaft, not a flat backdrop. Parallax: foreground
  // chains sway wider than the wall layers behind them.
  const swayFg = Math.sin(t * 0.9) * 7, swayBg = Math.sin(t * 0.9 + 1.2) * 2;
  ctx.fillStyle = 'rgba(6,12,14,0.55)';
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(150, 70); ctx.lineTo(150, 528); ctx.lineTo(0, 640); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(6,12,14,0.42)';
  ctx.beginPath(); ctx.moveTo(W, 0); ctx.lineTo(880, 64); ctx.lineTo(880, 528); ctx.lineTo(W, 640); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(201,151,63,0.28)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(150, 70); ctx.lineTo(150, 528); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(880, 64); ctx.lineTo(880, 528); ctx.stroke();
  // Ceiling beams receding toward the hatch.
  for (let i = 0; i < 4; i++) {
    const by = 8 + i * 26, inset = i * 46;
    ctx.fillStyle = `rgba(24,16,10,${0.85 - i * 0.16})`;
    ctx.fillRect(430 + inset, by, W - 430 - inset, 13 - i * 2);
    ctx.fillStyle = 'rgba(255,214,150,0.10)';
    ctx.fillRect(430 + inset, by + 11 - i * 2, W - 430 - inset, 2);
  }
  // Riveted pipe down the left wall, valve wheel catching the light.
  ctx.strokeStyle = '#31424a'; ctx.lineWidth = 17; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(178 + swayBg, 84); ctx.lineTo(178 + swayBg, 520); ctx.stroke();
  ctx.strokeStyle = 'rgba(220,235,230,0.30)'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(172 + swayBg, 90); ctx.lineTo(172 + swayBg, 514); ctx.stroke();
  // Foreground hanging chains + hook silhouettes at both edges.
  for (const [cx0, len] of [[16, 300], [1006, 380]]) {
    ctx.strokeStyle = 'rgba(4,8,10,0.9)'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(cx0, 0);
    ctx.quadraticCurveTo(cx0 + swayFg, len * 0.55, cx0 + swayFg * 1.7, len); ctx.stroke();
    ctx.strokeStyle = 'rgba(201,151,63,0.35)'; ctx.lineWidth = 2;
    for (let ly = 18; ly < len; ly += 26) {
      const lx = cx0 + swayFg * (ly / len) * 1.4;
      ctx.beginPath(); ctx.ellipse(lx, ly, 6, 10, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(4,8,10,0.95)'; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.arc(cx0 + swayFg * 1.7 + 10, len + 16, 17, Math.PI * 0.9, Math.PI * 2.15); ctx.stroke();
  }

  // Bricked-up shaft door, left wall: why the cage is the only way out.
  ctx.save();
  rr(ctx, 28, 196, 128, 300, 60);
  ctx.fillStyle = '#101c1f'; ctx.fill();
  ctx.clip();
  ctx.fillStyle = '#3a2f28';
  for (let y = 200; y < 500; y += 26) {
    for (let x = 20 + ((y / 26) % 2) * 26; x < 170; x += 52) {
      ctx.fillStyle = ['#4a382c', '#413126', '#513d2f'][(x + y) % 3];
      rr(ctx, x, y, 48, 22, 3); ctx.fill();
    }
  }
  ctx.restore();
  ctx.strokeStyle = '#0a1214'; ctx.lineWidth = 6;
  rr(ctx, 28, 196, 128, 300, 60); ctx.stroke();
  txt(ctx, 'BRICKED UP', 92, 516, 15, '#c8a06a', 'center', 800, 'Arial, sans-serif');

  // Hatch in the ceiling above the cage, morning light falling through.
  const open = s.phase === 'escaped';
  ctx.fillStyle = open ? '#ffe9b8' : '#5d6b5a';
  rr(ctx, 700, 18, 210, 34, 6); ctx.fill();
  ctx.strokeStyle = '#0c1416'; ctx.lineWidth = 5; rr(ctx, 700, 18, 210, 34, 6); ctx.stroke();
  for (let i = 0; i < 4; i++) {
    ctx.strokeStyle = 'rgba(10,16,18,0.7)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(742 + i * 42, 20); ctx.lineTo(742 + i * 42, 50); ctx.stroke();
  }
  const beam = ctx.createLinearGradient(760, 50, 700, 540);
  beam.addColorStop(0, open ? 'rgba(255,226,160,0.42)' : 'rgba(255,226,160,0.20)');
  beam.addColorStop(1, 'rgba(255,226,160,0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(712, 52); ctx.lineTo(900, 52); ctx.lineTo(968, 545); ctx.lineTo(640, 545);
  ctx.closePath(); ctx.fill();

  // Dust motes drifting in the beam.
  // Light rays streaking down the beam (motion proof even in a still).
  ctx.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    const rx = 726 + i * 26, drift = Math.sin(t * 0.7 + i * 1.7) * 10;
    ctx.strokeStyle = `rgba(255,232,175,${0.10 + (i % 3) * 0.05})`;
    ctx.lineWidth = 5 - (i % 3);
    ctx.beginPath(); ctx.moveTo(rx + drift, 58);
    ctx.lineTo(rx - 52 + drift * 1.6, 470 + (i % 3) * 30); ctx.stroke();
  }
  // Dust motes with falling trails inside the beam.
  const dust = rng(777);
  for (let i = 0; i < 54; i++) {
    const dx = 660 + dust() * 300;
    const speed = 4 + dust() * 7;
    const dy = 70 + ((dust() * 460 + t * speed) % 460);
    const r = 1 + dust() * 1.9;
    ctx.strokeStyle = 'rgba(255,236,190,0.28)'; ctx.lineWidth = r;
    ctx.beginPath(); ctx.moveTo(dx + 3, dy - 14 - speed); ctx.lineTo(dx, dy); ctx.stroke();
    ctx.fillStyle = 'rgba(255,240,200,0.75)';
    ctx.beginPath(); ctx.arc(dx, dy, r, 0, Math.PI * 2); ctx.fill();
  }

  // Floor boards.
  const floor = ctx.createLinearGradient(0, 528, 0, H);
  floor.addColorStop(0, '#4b3626');
  floor.addColorStop(1, '#2c1e14');
  ctx.fillStyle = floor;
  ctx.fillRect(0, 528, W, H - 528);
  ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 2;
  for (let x = 0; x < W; x += 92) {
    ctx.beginPath(); ctx.moveTo(x, 528); ctx.lineTo(x - 26, H); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,220,160,0.10)';
  ctx.beginPath(); ctx.ellipse(800, 552, 190, 22, 0, 0, Math.PI * 2); ctx.fill();

  // Vignette: unease at the edges, the room composed centre-frame.
  const vig = ctx.createRadialGradient(512, 310, 260, 512, 320, 720);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(0,0,0,0.52)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, W, H);
}
