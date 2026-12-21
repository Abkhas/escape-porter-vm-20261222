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
  const dust = rng(777);
  ctx.fillStyle = 'rgba(255,236,190,0.5)';
  for (let i = 0; i < 46; i++) {
    const dx = 660 + dust() * 300;
    const dy = 70 + ((dust() * 460 + t * (4 + dust() * 7)) % 460);
    ctx.beginPath(); ctx.arc(dx, dy, 1 + dust() * 1.8, 0, Math.PI * 2); ctx.fill();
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
