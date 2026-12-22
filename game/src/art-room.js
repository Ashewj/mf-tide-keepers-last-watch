import { COLORS as C, ROOM, STATION, ENTRY_TITLE } from './config.js';

const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function rgba(hex, alpha) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${alpha})`;
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function rr(ctx, x, y, w, h, r) {
  const q = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + q, y);
  ctx.lineTo(x + w - q, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + q);
  ctx.lineTo(x + w, y + h - q);
  ctx.quadraticCurveTo(x + w, y + h, x + w - q, y + h);
  ctx.lineTo(x + q, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - q);
  ctx.lineTo(x, y + q);
  ctx.quadraticCurveTo(x, y, x + q, y);
  ctx.closePath();
}

function fillRR(ctx, x, y, w, h, r, fill, stroke = null, lw = 1) {
  rr(ctx, x, y, w, h, r);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.stroke();
  }
}

function line(ctx, x1, y1, x2, y2, color, lw = 1) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.stroke();
}

function bolt(ctx, x, y, r, base = C.brassDark, hi = C.brassBright) {
  ctx.beginPath();
  ctx.arc(x + 0.6, y + 0.8, r * 1.08, 0, TAU);
  ctx.fillStyle = rgba(C.ink, 0.55);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fillStyle = base;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x - r * 0.28, y - r * 0.3, r * 0.38, 0, TAU);
  ctx.fillStyle = hi;
  ctx.fill();
}

function spacedText(ctx, text, cx, y, gap) {
  const chars = [...text];
  let width = 0;
  for (const ch of chars) width += ctx.measureText(ch).width + gap;
  width -= gap;
  let x = cx - width / 2;
  ctx.textAlign = 'left';
  for (const ch of chars) {
    ctx.fillText(ch, x, y);
    x += ctx.measureText(ch).width + gap;
  }
}

function lampFlicker(tt) {
  return clamp(0.9 + 0.055 * Math.sin(tt * 11.3) + 0.035 * Math.sin(tt * 17.9 + 1.3) + 0.02 * Math.sin(tt * 29.1), 0.74, 1.1);
}

// Deterministic scatter tables, fixed once per page load.
const sr = mulberry32(0x51a1);
const STAINS = Array.from({ length: 18 }, () => ({
  x: sr() * 1280, y: 44 + sr() * 500, rx: 34 + sr() * 110, ry: 18 + sr() * 54,
  a: 0.025 + sr() * 0.045, drip: sr() < 0.45 ? 30 + sr() * 80 : 0,
}));
const dr = mulberry32(0xd057);
const DUST = Array.from({ length: 46 }, () => ({
  x: dr() * 1280, y: 44 + dr() * 560, r: 0.7 + dr() * 1.7, sp: 0.3 + dr() * 1.1,
  ph: dr() * TAU, amp: 8 + dr() * 22,
}));
const gr = mulberry32(0x6a71);
const DESK_GRAIN = Array.from({ length: 11 }, () => ({
  y: 439 + gr() * 20, amp: 1 + gr() * 2.2, ph: gr() * TAU, len: 120 + gr() * 280, x: 352 + gr() * 240, a: 0.06 + gr() * 0.1,
}));
const br = mulberry32(0xbea4);
const GLASS_DROPS = Array.from({ length: 38 }, () => {
  const a = br() * TAU;
  const rad = Math.sqrt(br()) * 50;
  return { dx: Math.cos(a) * rad, dy: Math.sin(a) * rad, l: 7 + br() * 15, sp: 35 + br() * 50, off: br() * 140, a: 0.18 + br() * 0.32 };
});
const BEADS = [
  { dx: -22, dy: 14, r: 3.2 }, { dx: 18, dy: -24, r: 2.2 }, { dx: 28, dy: 20, r: 2.8 },
  { dx: -8, dy: 34, r: 1.8 }, { dx: -33, dy: -10, r: 2.2 },
];
const fr = mulberry32(0xf100);
const FLOOR_GLINTS = Array.from({ length: 28 }, () => ({
  x: fr() * 1280, y: 589 + fr() * 51, w: 12 + fr() * 58, h: 1 + fr() * 1.6, a: 0.04 + fr() * 0.09, warm: fr() < 0.22,
}));
const rf = mulberry32(0x71a1);
const REFLECTIONS = Array.from({ length: 14 }, () => ({
  x: 18 + rf() * 300, y: 70 + rf() * 430, l: 24 + rf() * 64, w: 0.8 + rf() * 1.6, ph: rf() * TAU, sp: 0.3 + rf() * 0.6, a: 0.025 + rf() * 0.045,
}));
const wr = mulberry32(0x9a17);
const PLASTER_SPECKS = Array.from({ length: 150 }, () => ({
  x: wr() * 1280, y: 40 + wr() * 282, rx: 1.4 + wr() * 5.2, ry: 0.5 + wr() * 1.6, rot: wr() * 0.5 - 0.25,
  a: 0.03 + wr() * 0.075, light: wr() < 0.42,
}));
const CRACKS = Array.from({ length: 9 }, () => {
  const pts = [];
  let x = 30 + wr() * 1220;
  let y = 42 + wr() * 130;
  pts.push([x, y]);
  for (let i = 0; i < 5; i += 1) {
    x += (wr() - 0.45) * 30;
    y += 7 + wr() * 17;
    pts.push([x, y]);
  }
  return pts;
});
const wg = mulberry32(0x3c0a);
const WAINSCOT_GRAIN = Array.from({ length: 90 }, () => ({
  x: wg() * 1280, y: 342 + wg() * 232, len: 14 + wg() * 64, w: 0.8 + wg() * 1.3, a: 0.03 + wg() * 0.055, light: wg() < 0.38,
}));
const plr = mulberry32(0x71a2);
const PLANKS = Array.from({ length: 20 }, (_, i) => ({
  top: i * 64,
  tone: (i % 2 === 0 ? 1 : -1) * (0.03 + plr() * 0.045),
  warm: plr() * 0.05,
  joint: [592, 606, 620, 636][Math.floor(plr() * 4)] + (plr() - 0.5) * 5,
  jointX: 0.28 + plr() * 0.44,
  grains: Array.from({ length: 3 }, () => ({ u: 0.12 + plr() * 0.76, w: 1 + plr() * 2.4, a: 0.05 + plr() * 0.09, light: plr() < 0.45, wob: plr() * TAU })),
  knot: plr() < 0.4 ? { u: 0.2 + plr() * 0.6, y: 594 + plr() * 38, r: 2 + plr() * 2.4 } : null,
}));

function seamX(top, y) {
  const bot = 640 + (top - 640) * 1.28;
  return top + ((y - 584) / 62) * (bot - top);
}

function drawWall(ctx, tt) {
  let g = ctx.createLinearGradient(0, 0, 0, 646);
  g.addColorStop(0, C.night);
  g.addColorStop(0.55, C.tealDeep);
  g.addColorStop(1, C.ink);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1280, 646);

  g = ctx.createLinearGradient(0, 36, 0, 584);
  g.addColorStop(0, '#102832');
  g.addColorStop(0.42, '#17343e');
  g.addColorStop(0.7, '#112b34');
  g.addColorStop(1, '#0a1d25');
  ctx.fillStyle = g;
  ctx.fillRect(0, 36, 1280, 548);

  // Damp plaster blooms and seep lines.
  for (const s of STAINS) {
    ctx.save();
    ctx.translate(s.x, s.y);
    ctx.scale(1, s.ry / s.rx);
    const sg = ctx.createRadialGradient(0, 0, 2, 0, 0, s.rx);
    sg.addColorStop(0, rgba(C.ink, s.a));
    sg.addColorStop(0.6, rgba(C.ink, s.a * 0.45));
    sg.addColorStop(1, rgba(C.ink, 0));
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.arc(0, 0, s.rx, 0, TAU);
    ctx.fill();
    ctx.restore();
    if (s.drip) {
      ctx.fillStyle = rgba(C.ink, 0.08);
      ctx.fillRect(s.x - 1.5, s.y, 3, s.drip);
    }
  }
  g = ctx.createLinearGradient(0, 36, 0, 170);
  g.addColorStop(0, rgba(C.ink, 0.42));
  g.addColorStop(1, rgba(C.ink, 0));
  ctx.fillStyle = g;
  ctx.fillRect(0, 36, 1280, 134);

  // Aged plaster: mottled specks, hairline cracks and pitted patches.
  for (const s of PLASTER_SPECKS) {
    ctx.save();
    ctx.translate(s.x, s.y);
    ctx.rotate(s.rot);
    ctx.beginPath();
    ctx.ellipse(0, 0, s.rx, s.ry, 0, 0, TAU);
    ctx.fillStyle = s.light ? rgba(C.fog, s.a) : rgba(C.ink, s.a * 1.5);
    ctx.fill();
    ctx.restore();
  }
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const pts of CRACKS) {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i += 1) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.strokeStyle = rgba(C.ink, 0.3);
    ctx.lineWidth = 1.1;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1] + 1);
    for (let i = 1; i < pts.length; i += 1) ctx.lineTo(pts[i][0] + 0.8, pts[i][1] + 1);
    ctx.strokeStyle = rgba(C.fog, 0.06);
    ctx.lineWidth = 0.8;
    ctx.stroke();
  }

  // Wood-panelled wainscot below the chair rail.
  const railY = 326;
  ctx.fillStyle = rgba(C.ink, 0.28);
  ctx.fillRect(0, railY + 6, 1280, 584 - railY - 6);
  for (let x = 0; x < 1280; x += 80) {
    if ((x / 80) % 2 === 0) {
      ctx.fillStyle = rgba(C.bone, 0.028);
      ctx.fillRect(x + 2, railY + 8, 76, 584 - railY - 8);
    }
    line(ctx, x, railY + 6, x, 584, rgba(C.ink, 0.4), 1.2);
    line(ctx, x + 1.5, railY + 8, x + 1.5, 582, rgba(C.fog, 0.055), 1);
    line(ctx, x + 79, railY + 6, x + 79, 584, rgba(C.ink, 0.24), 2.2);
  }
  for (const gr of WAINSCOT_GRAIN) {
    line(ctx, gr.x, gr.y, gr.x, Math.min(582, gr.y + gr.len), gr.light ? rgba(C.fog, gr.a) : rgba(C.ink, gr.a * 1.4), gr.w);
  }
  for (let x = 110; x < 1280; x += 160) {
    ctx.strokeStyle = rgba(C.ink, 0.28);
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x, railY + 20, 44, 584 - railY - 40);
    ctx.strokeStyle = rgba(C.fog, 0.055);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x + 1.5, railY + 21);
    ctx.lineTo(x + 45.5, railY + 21);
    ctx.stroke();
  }
  g = ctx.createLinearGradient(0, railY, 0, railY + 8);
  g.addColorStop(0, '#2b4a51');
  g.addColorStop(0.45, '#183039');
  g.addColorStop(1, '#09171d');
  ctx.fillStyle = g;
  ctx.fillRect(0, railY, 1280, 8);
  line(ctx, 0, railY, 1280, railY, rgba(C.fog, 0.16), 1.2);

  // Riveted iron seams dividing the wall bays.
  for (const sx of [334, 976]) {
    const sg = ctx.createLinearGradient(sx - 6, 0, sx + 6, 0);
    sg.addColorStop(0, rgba(C.ink, 0.05));
    sg.addColorStop(0.5, rgba(C.ink, 0.42));
    sg.addColorStop(1, rgba(C.ink, 0.05));
    ctx.fillStyle = sg;
    ctx.fillRect(sx - 6, 36, 12, railY - 36);
    line(ctx, sx, 36, sx, railY, rgba(C.fog, 0.12), 1);
    for (let y = 58; y < railY - 10; y += 42) {
      bolt(ctx, sx, y, 2.4, '#4d5f65', '#9fb0b1');
    }
  }
  line(ctx, 340, 300, 972, 300, rgba(C.ink, 0.3), 3);
  line(ctx, 340, 302, 972, 302, rgba(C.fog, 0.07), 1);
  for (let x = 360; x < 970; x += 76) bolt(ctx, x, 300, 2.2, '#4d5f65', '#9fb0b1');

  // Ceiling beam and stepped cornice, y 0..36.
  g = ctx.createLinearGradient(0, 0, 0, 36);
  g.addColorStop(0, '#050b10');
  g.addColorStop(0.4, '#11242b');
  g.addColorStop(0.72, '#1d343b');
  g.addColorStop(1, '#071218');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1280, 36);
  ctx.fillStyle = rgba(C.ink, 0.45);
  ctx.fillRect(0, 0, 1280, 4);
  ctx.fillStyle = rgba(C.fog, 0.08);
  ctx.fillRect(0, 27, 1280, 1.5);
  g = ctx.createLinearGradient(0, 29, 0, 36);
  g.addColorStop(0, '#243c43');
  g.addColorStop(1, '#071116');
  ctx.fillStyle = g;
  ctx.fillRect(0, 29, 1280, 7);
  ctx.fillStyle = rgba(C.ink, 0.55);
  ctx.fillRect(0, 36, 1280, 4);
  for (let x = 68; x < 1280; x += 128) {
    fillRR(ctx, x - 20, 10, 40, 13, 2, rgba(C.ink, 0.4), rgba(C.fog, 0.09), 1);
    bolt(ctx, x - 12, 16.5, 2, '#4a5b60', '#96a7a8');
    bolt(ctx, x + 12, 16.5, 2, '#4a5b60', '#96a7a8');
  }
  line(ctx, 0, 12, 1280, 12, rgba(C.brassDark, 0.25), 1);
}

function drawFloor(ctx) {
  let g = ctx.createLinearGradient(0, 584, 0, 646);
  g.addColorStop(0, '#15313b');
  g.addColorStop(0.45, '#0f2530');
  g.addColorStop(1, '#07141c');
  ctx.fillStyle = g;
  ctx.fillRect(0, 584, 1280, 62);

  // Perspective boards: per-plank tone, end joints, grain and knots.
  for (let i = 0; i < PLANKS.length; i += 1) {
    const pl = PLANKS[i];
    const t0 = pl.top;
    const t1 = pl.top + 64;
    ctx.beginPath();
    ctx.moveTo(seamX(t0, 584), 584);
    ctx.lineTo(seamX(t1, 584), 584);
    ctx.lineTo(seamX(t1, 646), 646);
    ctx.lineTo(seamX(t0, 646), 646);
    ctx.closePath();
    ctx.fillStyle = pl.tone > 0 ? rgba(C.fog, pl.tone) : rgba(C.ink, -pl.tone * 2.1 + 0.04);
    ctx.fill();
    ctx.fillStyle = rgba(C.amberGlow, pl.warm * 0.35);
    ctx.fill();

    // Horizontal board end joint.
    const jx0 = seamX(t0, pl.joint);
    const jx1 = seamX(t1, pl.joint);
    ctx.fillStyle = rgba(C.ink, 0.55);
    ctx.fillRect(jx0, pl.joint - 1, Math.max(0, jx1 - jx0), 2);
    ctx.fillStyle = rgba(C.fog, 0.08);
    ctx.fillRect(jx0, pl.joint + 1, Math.max(0, jx1 - jx0), 0.9);

    // Wood grain strokes running along the board.
    for (const gr of pl.grains) {
      ctx.beginPath();
      for (let y = 587; y <= 645; y += 7) {
        const frac = gr.u + Math.sin((y - 584) * 0.11 + gr.wob) * 0.025;
        const x = seamX(t0 + frac * 64, y);
        if (y === 587) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = gr.light ? rgba(C.fog, gr.a) : rgba(C.ink, gr.a * 1.7);
      ctx.lineWidth = gr.w;
      ctx.stroke();
    }

    // Knots.
    if (pl.knot) {
      const kx = seamX(t0 + pl.knot.u * 64, pl.knot.y);
      const ky = pl.knot.y;
      ctx.save();
      ctx.translate(kx, ky);
      ctx.scale(1.9, 1);
      ctx.beginPath();
      ctx.arc(0, 0, pl.knot.r, 0, TAU);
      ctx.fillStyle = rgba(C.ink, 0.42);
      ctx.fill();
      ctx.strokeStyle = rgba(C.fog, 0.1);
      ctx.lineWidth = 0.9;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0.4, 0, pl.knot.r * 0.5, 0, TAU);
      ctx.strokeStyle = rgba(C.ink, 0.4);
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();
    }
  }

  // Perspective plank seams.
  for (let i = 0; i <= 20; i += 1) {
    const top = i * 64;
    const bot = 640 + (top - 640) * 1.28;
    line(ctx, top, 584, bot, 646, rgba(C.ink, 0.62), 1.4);
    line(ctx, top + 1.4, 584, bot + 1.5, 646, rgba(C.fog, 0.07), 1);
  }
  for (const y of [594, 608, 624, 641]) line(ctx, 0, y, 1280, y, rgba(C.ink, 0.18), 1);

  // Wet glints along the boards.
  for (const gl of FLOOR_GLINTS) {
    ctx.fillStyle = rgba(gl.warm ? C.amberGlow : C.blue, gl.a * 1.25);
    ctx.fillRect(gl.x, gl.y, gl.w, gl.h);
  }
  // Cool porthole sheen and warm lamp spill across the boards.
  const fg = ctx.createLinearGradient(0, 584, 0, 646);
  fg.addColorStop(0, rgba(C.sea, 0.2));
  fg.addColorStop(0.5, rgba(C.sea, 0.05));
  fg.addColorStop(1, rgba(C.ink, 0.3));
  ctx.fillStyle = fg;
  ctx.fillRect(0, 584, 1280, 62);
  const pg = ctx.createRadialGradient(120, 600, 8, 120, 600, 230);
  pg.addColorStop(0, rgba(C.amberGlow, 0.22));
  pg.addColorStop(0.5, rgba(C.amber, 0.08));
  pg.addColorStop(1, rgba(C.amber, 0));
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = pg;
  ctx.fillRect(0, 584, 420, 62);
  ctx.restore();

  line(ctx, 0, 584.8, 1280, 584.8, rgba(C.fog, 0.2), 1.6);
  ctx.fillStyle = rgba(C.ink, 0.55);
  ctx.fillRect(0, 585.8, 1280, 2.4);
}

function drawPorthole(ctx, tt) {
  const { cx, cy, r } = ROOM.porthole;
  const R = r - 5;
  const horizon = cy + 5;

  // Soft shadow and rim.
  ctx.beginPath();
  ctx.arc(cx, cy, r + 5.5, 0, TAU);
  ctx.strokeStyle = rgba(C.ink, 0.42);
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, TAU);
  ctx.clip();

  let g = ctx.createLinearGradient(0, cy - R, 0, cy + R);
  g.addColorStop(0, '#06111f');
  g.addColorStop(0.38, '#123044');
  g.addColorStop(0.56, '#3b6470');
  g.addColorStop(0.59, '#1c5360');
  g.addColorStop(0.8, '#0f3442');
  g.addColorStop(1, '#06141d');
  ctx.fillStyle = g;
  ctx.fillRect(cx - R, cy - R, R * 2, R * 2);

  // Pale moonlit horizon.
  g = ctx.createRadialGradient(cx + 18, horizon, 2, cx + 18, horizon, 60);
  g.addColorStop(0, rgba(C.fog, 0.55));
  g.addColorStop(0.35, rgba(C.fog, 0.26));
  g.addColorStop(1, rgba(C.fog, 0));
  ctx.fillStyle = g;
  ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
  ctx.fillStyle = rgba(C.bone, 0.2);
  ctx.fillRect(cx - R, horizon - 1.2, R * 2, 2.4);

  // Storm swell lines.
  for (let i = 0; i < 8; i += 1) {
    const y = horizon + 5 + i * 5.6;
    ctx.beginPath();
    for (let x = cx - R - 4; x <= cx + R + 4; x += 6) {
      const yy = y + Math.sin(x * 0.14 + tt * 0.9 + i * 1.7) * (1.2 + i * 0.12);
      if (x === cx - R - 4) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.strokeStyle = rgba(C.fog, 0.08 + i * 0.022);
    ctx.lineWidth = 1.1;
    ctx.stroke();
  }
  // Moon path on the water.
  g = ctx.createLinearGradient(0, horizon, 0, cy + R);
  g.addColorStop(0, rgba(C.fog, 0.24));
  g.addColorStop(1, rgba(C.fog, 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(cx + 8, horizon + 1);
  ctx.lineTo(cx + 28, horizon + 1);
  ctx.lineTo(cx + 40, cy + R);
  ctx.lineTo(cx - 4, cy + R);
  ctx.closePath();
  ctx.fill();

  // Distant lighthouse and its slow sweeping beam.
  const lx = cx + 34;
  const baseY = horizon + 1;
  ctx.fillStyle = '#071018';
  ctx.beginPath();
  ctx.moveTo(lx - 22, baseY);
  ctx.quadraticCurveTo(lx - 8, baseY - 7, lx + 1, baseY - 2);
  ctx.quadraticCurveTo(lx + 11, baseY - 7, lx + 22, baseY);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#0b1a22';
  ctx.beginPath();
  ctx.moveTo(lx - 7, baseY - 3);
  ctx.lineTo(lx - 4.2, baseY - 37);
  ctx.lineTo(lx + 4.2, baseY - 37);
  ctx.lineTo(lx + 7, baseY - 3);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#132a33';
  ctx.fillRect(lx - 5.5, baseY - 40, 11, 4);
  ctx.fillStyle = rgba(C.fog, 0.3);
  ctx.fillRect(lx - 3, baseY - 47, 6, 7);
  ctx.fillStyle = '#0a151d';
  ctx.beginPath();
  ctx.moveTo(lx - 5, baseY - 47);
  ctx.lineTo(lx, baseY - 54);
  ctx.lineTo(lx + 5, baseY - 47);
  ctx.closePath();
  ctx.fill();

  ctx.save();
  ctx.translate(lx, baseY - 43);
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = rgba(C.amber, 0.25);
  ctx.fillRect(lx - 8, horizon - 6, 16, 13);
  const sweep = Math.sin(tt * 0.55) * 0.62 - 0.08;
  ctx.rotate(sweep);
  const bg = ctx.createLinearGradient(0, 0, 96, 0);
  bg.addColorStop(0, rgba(C.amberGlow, 0.55));
  bg.addColorStop(0.35, rgba(C.amber, 0.22));
  bg.addColorStop(1, rgba(C.amber, 0));
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.moveTo(0, -1.5);
  ctx.lineTo(98, -24);
  ctx.lineTo(98, 16);
  ctx.closePath();
  ctx.fill();
  ctx.rotate(Math.PI * 1.08);
  const bg2 = ctx.createLinearGradient(0, 0, 74, 0);
  bg2.addColorStop(0, rgba(C.amberGlow, 0.3));
  bg2.addColorStop(1, rgba(C.amber, 0));
  ctx.fillStyle = bg2;
  ctx.beginPath();
  ctx.moveTo(0, -1);
  ctx.lineTo(74, -16);
  ctx.lineTo(74, 12);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Wind-driven rain across the glass.
  ctx.lineCap = 'round';
  for (const d of GLASS_DROPS) {
    const yy = cy - 72 + ((d.off + tt * d.sp) % 140);
    const xx = cx + d.dx;
    ctx.strokeStyle = rgba(C.fog, d.a);
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(xx, yy);
    ctx.lineTo(xx - d.l * 0.24, yy + d.l);
    ctx.stroke();
  }
  // Beaded drops resting on the pane.
  for (const b of BEADS) {
    const bx = cx + b.dx;
    const by = cy + b.dy;
    ctx.beginPath();
    ctx.arc(bx, by, b.r + 1, 0, TAU);
    ctx.fillStyle = rgba(C.ink, 0.32);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(bx, by, b.r, 0, TAU);
    ctx.fillStyle = rgba(C.fog, 0.16);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(bx - b.r * 0.3, by - b.r * 0.35, b.r * 0.36, 0, TAU);
    ctx.fillStyle = rgba(C.bone, 0.6);
    ctx.fill();
  }
  ctx.restore();

  // Brass rim with bolts and a cool inner shadow.
  const rim = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
  rim.addColorStop(0, C.brassBright);
  rim.addColorStop(0.28, C.brass);
  rim.addColorStop(0.6, C.brassDark);
  rim.addColorStop(0.82, C.brass);
  rim.addColorStop(1, C.brassDark);
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, TAU);
  ctx.strokeStyle = rim;
  ctx.lineWidth = 10;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, TAU);
  ctx.strokeStyle = rgba(C.ink, 0.62);
  ctx.lineWidth = 2.2;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, r + 4.6, 0, TAU);
  ctx.strokeStyle = rgba(C.ink, 0.55);
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, r, -2.65, -1.05);
  ctx.strokeStyle = rgba(C.bone, 0.38);
  ctx.lineWidth = 1.8;
  ctx.stroke();
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * TAU + 0.26;
    bolt(ctx, cx + Math.cos(a) * r, cy + Math.sin(a) * r, 2.2);
  }
}

function drawPlaque(ctx) {
  const { x, y, w, h } = ROOM.plaque;
  ctx.save();
  ctx.shadowColor = rgba(C.ink, 0.55);
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 4;
  const g = ctx.createLinearGradient(x, y, x + w, y + h);
  g.addColorStop(0, '#8e6b35');
  g.addColorStop(0.28, C.brass);
  g.addColorStop(0.55, C.brassBright);
  g.addColorStop(0.8, C.brass);
  g.addColorStop(1, C.brassDark);
  fillRR(ctx, x, y, w, h, 5, g);
  ctx.restore();
  fillRR(ctx, x, y, w, h, 5, null, rgba(C.brassDark, 0.95), 2);
  rr(ctx, x + 4, y + 4, w - 8, h - 8, 3);
  ctx.strokeStyle = rgba(C.bone, 0.22);
  ctx.lineWidth = 1;
  ctx.stroke();
  bolt(ctx, x + 10, y + 10, 2.2);
  bolt(ctx, x + w - 10, y + 10, 2.2);
  bolt(ctx, x + 10, y + h - 10, 2.2);
  bolt(ctx, x + w - 10, y + h - 10, 2.2);
  // Patina streaks.
  ctx.fillStyle = rgba(C.tealDeep, 0.14);
  ctx.fillRect(x + 20, y + 6, 58, 3);
  ctx.fillRect(x + w - 96, y + h - 12, 72, 4);

  ctx.textBaseline = 'alphabetic';
  ctx.font = '600 8px Georgia, serif';
  ctx.fillStyle = rgba(C.ink, 0.28);
  spacedText(ctx, STATION.toUpperCase(), x + w / 2, y + 18, 1.25);
  ctx.fillStyle = rgba(C.ink, 0.82);
  spacedText(ctx, STATION.toUpperCase(), x + w / 2, y + 17, 1.25);
  ctx.font = '700 14px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = rgba(C.bone, 0.35);
  ctx.fillText(ENTRY_TITLE, x + w / 2, y + 36);
  ctx.fillStyle = rgba(C.ink, 0.9);
  ctx.fillText(ENTRY_TITLE, x + w / 2, y + 35);
  ctx.fillStyle = rgba(C.ink, 0.45);
  ctx.fillRect(x + w / 2 - 62, y + 39, 124, 1);
}

function drawShelfLamp(ctx, tt) {
  const s = ROOM.shelf;
  const L = ROOM.lamp;
  // Shelf drop shadow and corbels.
  let g = ctx.createLinearGradient(0, s.y + s.h, 0, s.y + s.h + 26);
  g.addColorStop(0, rgba(C.ink, 0.5));
  g.addColorStop(1, rgba(C.ink, 0));
  ctx.fillStyle = g;
  ctx.fillRect(s.x, s.y + s.h, s.w, 26);
  for (const bx of [74, 296]) {
    ctx.beginPath();
    ctx.moveTo(bx, s.y + s.h);
    ctx.lineTo(bx + 20, s.y + s.h);
    ctx.quadraticCurveTo(bx + 14, s.y + s.h + 18, bx + 4, s.y + s.h + 30);
    ctx.closePath();
    ctx.fillStyle = '#2a2018';
    ctx.fill();
    line(ctx, bx + 4, s.y + s.h + 1, bx + 6, s.y + s.h + 26, rgba(C.fog, 0.09), 1);
  }
  // Plank.
  g = ctx.createLinearGradient(0, s.y, 0, s.y + s.h);
  g.addColorStop(0, '#6d5438');
  g.addColorStop(0.28, '#4c3926');
  g.addColorStop(0.72, '#33261b');
  g.addColorStop(1, '#1d1511');
  fillRR(ctx, s.x, s.y, s.w, s.h, 2, g, rgba(C.ink, 0.8), 1.5);
  ctx.fillStyle = rgba(C.fog, 0.2);
  ctx.fillRect(s.x + 2, s.y + 1, s.w - 4, 1.4);
  line(ctx, s.x, s.y + 6, s.x + s.w, s.y + 6, rgba(C.ink, 0.28), 1);

  // Coiled rope at the right end of the shelf.
  ctx.save();
  ctx.lineCap = 'round';
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.ellipse(303, 386 - i * 1.1, 21 - i * 2.4, 6 - i * 0.45, -0.07, 0, TAU);
    ctx.strokeStyle = '#8b6e47';
    ctx.lineWidth = 3.2;
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(302, 385 - i * 1.1, 21 - i * 2.4, 6 - i * 0.45, -0.07, Math.PI * 1.05, Math.PI * 1.75);
    ctx.strokeStyle = rgba(C.bone, 0.32);
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  ctx.restore();

  // Tin mug (hotspot rect 196,352,40,40).
  ctx.beginPath();
  ctx.ellipse(216, 392.5, 17, 3.2, 0, 0, TAU);
  ctx.fillStyle = rgba(C.ink, 0.45);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(231, 376, 7.2, -Math.PI * 0.46, Math.PI * 0.46);
  ctx.strokeStyle = '#7d9699';
  ctx.lineWidth = 3.4;
  ctx.stroke();
  g = ctx.createLinearGradient(203, 0, 229, 0);
  g.addColorStop(0, '#4a6065');
  g.addColorStop(0.3, '#9aadb0');
  g.addColorStop(0.55, '#d0dcda');
  g.addColorStop(0.78, '#657d82');
  g.addColorStop(1, '#2d3f45');
  fillRR(ctx, 203, 362, 27, 30, 3.5, g, rgba(C.ink, 0.6), 1.2);
  ctx.beginPath();
  ctx.ellipse(216.5, 362, 13.5, 4, 0, 0, TAU);
  ctx.fillStyle = '#8fa4a7';
  ctx.fill();
  ctx.strokeStyle = rgba(C.ink, 0.6);
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(216.5, 362.6, 10.8, 2.7, 0, 0, TAU);
  ctx.fillStyle = '#182322';
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(214, 362.2, 5.2, 1, -0.1, 0, TAU);
  ctx.fillStyle = rgba(C.amberGlow, 0.22);
  ctx.fill();
  ctx.fillStyle = rgba(C.fog, 0.28);
  ctx.fillRect(206, 384, 21, 2);
  line(ctx, 208, 366, 207.5, 387, rgba(C.bone, 0.32), 1.6);

  // Oil lamp at ROOM.lamp, flame flicker scaled by t.
  const fl = lampFlicker(tt);
  ctx.beginPath();
  ctx.ellipse(108, 392.5, 21, 4, 0, 0, TAU);
  ctx.fillStyle = rgba(C.ink, 0.48);
  ctx.fill();
  fillRR(ctx, 99, 386, 18, 6, 2.5, '#3d2c17', rgba(C.ink, 0.7), 1);
  g = ctx.createLinearGradient(L.x, 0, L.x + L.w, 0);
  g.addColorStop(0, C.brassDark);
  g.addColorStop(0.32, C.brass);
  g.addColorStop(0.55, C.brassBright);
  g.addColorStop(0.8, C.brass);
  g.addColorStop(1, '#3f2d15');
  fillRR(ctx, 92, 370, 32, 18, 8, g, rgba(C.ink, 0.78), 1.4);
  fillRR(ctx, 101, 366, 14, 6, 2, C.brassDark, rgba(C.ink, 0.65), 1);

  // Glass chimney.
  ctx.beginPath();
  ctx.moveTo(101, 368);
  ctx.bezierCurveTo(96, 359, 100, 349, 104, 346);
  ctx.lineTo(112, 346);
  ctx.bezierCurveTo(116, 349, 120, 359, 115, 368);
  ctx.closePath();
  ctx.fillStyle = rgba(C.amberGlow, 0.11);
  ctx.fill();
  ctx.strokeStyle = rgba(C.fog, 0.42);
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // Flame and wick.
  line(ctx, 108, 372, 108, 366, '#24170d', 2.2);
  ctx.save();
  ctx.translate(108, 372);
  ctx.scale(fl, fl);
  const fg = ctx.createRadialGradient(0, -8, 1, 0, -8, 17);
  fg.addColorStop(0, '#fff7d6');
  fg.addColorStop(0.32, C.amberGlow);
  fg.addColorStop(0.68, C.amber);
  fg.addColorStop(1, rgba(C.ember, 0.1));
  ctx.fillStyle = fg;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(-8, -5, -6.5, -13, 0.6, -21);
  ctx.bezierCurveTo(6.5, -13, 8, -5, 0, 0);
  ctx.fill();
  ctx.restore();
  ctx.beginPath();
  ctx.ellipse(107, 359, 1.3, 3.2, 0, 0, TAU);
  ctx.fillStyle = rgba(C.amberGlow, 0.5);
  ctx.fill();
}

function drawChest(ctx) {
  const { x, y, w, h } = ROOM.chest;
  const cx = x + w / 2;
  // Shadow on the floor.
  ctx.beginPath();
  ctx.ellipse(cx + 6, y + h + 4, 102, 11, 0, 0, TAU);
  ctx.fillStyle = rgba(C.ink, 0.55);
  ctx.fill();

  // Body and curved lid.
  let g = ctx.createLinearGradient(x, y, x + w, y + h);
  g.addColorStop(0, '#543424');
  g.addColorStop(0.35, '#3d271d');
  g.addColorStop(0.7, '#2a1c18');
  g.addColorStop(1, '#171112');
  fillRR(ctx, x, y + 36, w, h - 36, 4, g, rgba(C.ink, 0.86), 2);
  ctx.beginPath();
  ctx.moveTo(x, y + 40);
  ctx.lineTo(x, y + 18);
  ctx.quadraticCurveTo(x + 3, y, x + 25, y);
  ctx.lineTo(x + w - 25, y);
  ctx.quadraticCurveTo(x + w - 3, y, x + w, y + 18);
  ctx.lineTo(x + w, y + 40);
  ctx.closePath();
  g = ctx.createLinearGradient(0, y, 0, y + 42);
  g.addColorStop(0, '#6a422d');
  g.addColorStop(0.5, '#43291f');
  g.addColorStop(1, '#261a17');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = rgba(C.ink, 0.85);
  ctx.lineWidth = 2;
  ctx.stroke();
  // Wood plank lines and lid seam.
  for (let yy = y + 56; yy < y + h; yy += 19) line(ctx, x + 4, yy, x + w - 4, yy, rgba(C.ink, 0.26), 1);
  line(ctx, x, y + 40, x + w, y + 40, rgba(C.ink, 0.8), 2.4);
  line(ctx, x + 2, y + 41.8, x + w - 2, y + 41.8, rgba(C.fog, 0.12), 1);

  // Iron bands.
  for (const bx of [x + 14, x + 78, x + w - 30]) {
    g = ctx.createLinearGradient(bx, 0, bx + 13, 0);
    g.addColorStop(0, '#1d2c33');
    g.addColorStop(0.4, '#51636a');
    g.addColorStop(0.7, '#2f4047');
    g.addColorStop(1, '#121d23');
    fillRR(ctx, bx, y + 2, 13, h - 4, 2, g, rgba(C.ink, 0.6), 1);
    for (let yy = y + 14; yy < y + h - 6; yy += 21) bolt(ctx, bx + 6.5, yy, 1.9, '#566a71', '#a8b7b7');
  }
  // Corner irons.
  fillRR(ctx, x - 2, y + 30, 12, h - 26, 2, rgba(C.ink, 0.6));
  fillRR(ctx, x + w - 10, y + 30, 12, h - 26, 2, rgba(C.ink, 0.6));
  ctx.fillStyle = rgba(C.fog, 0.09);
  ctx.fillRect(x + 8, y + 3, 30, 2);

  // Salt bloom near the bottom edge.
  ctx.strokeStyle = rgba(C.fog, 0.25);
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(x + 6, y + h - 10);
  ctx.quadraticCurveTo(x + 38, y + h - 20, x + 66, y + h - 8);
  ctx.quadraticCurveTo(x + 112, y + h - 16, x + 148, y + h - 7);
  ctx.stroke();
  ctx.fillStyle = rgba(C.fog, 0.15);
  ctx.fillRect(x + 10, y + h - 5, 50, 3);
  ctx.fillRect(x + 96, y + h - 6, 62, 3.5);

  // Lock plate.
  g = ctx.createLinearGradient(x + 70, y + 32, x + 108, y + 68);
  g.addColorStop(0, C.brassBright);
  g.addColorStop(0.45, C.brass);
  g.addColorStop(1, C.brassDark);
  fillRR(ctx, cx - 13, y + 32, 26, 32, 4, g, rgba(C.ink, 0.78), 1.5);
  for (const [dx, dy] of [[-8, 37], [8, 37], [-8, 59], [8, 59]]) bolt(ctx, cx + dx, y + dy, 2);
  ctx.beginPath();
  ctx.arc(cx, y + 45, 3.6, 0, TAU);
  ctx.fillStyle = rgba(C.ink, 0.9);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx - 2.2, y + 46);
  ctx.lineTo(cx + 2.2, y + 46);
  ctx.lineTo(cx + 3.3, y + 56);
  ctx.lineTo(cx - 3.3, y + 56);
  ctx.closePath();
  ctx.fill();

  // Heavy rope draped over the right corner.
  ctx.save();
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + w - 16, y + 14);
  ctx.bezierCurveTo(x + w + 22, y + 34, x + w + 16, y + 86, x + w - 4, y + 102);
  ctx.bezierCurveTo(x + w - 30, y + 122, x + w - 68, y + 114, x + w - 86, y + 108);
  ctx.strokeStyle = '#3a2b1a';
  ctx.lineWidth = 8.5;
  ctx.stroke();
  ctx.strokeStyle = '#92744a';
  ctx.lineWidth = 5.6;
  ctx.stroke();
  ctx.setLineDash([5, 6]);
  ctx.strokeStyle = rgba(C.bone, 0.3);
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.restore();
}

function drawSafe(ctx, state) {
  const { x, y, w, h } = ROOM.safe;
  const open = Boolean(state && state.safeOpen);
  ctx.fillStyle = rgba(C.ink, 0.5);
  fillRR(ctx, x + 5, y + 8, w, h, 10, rgba(C.ink, 0.45));
  let g = ctx.createLinearGradient(x, y, x + w, y + h);
  g.addColorStop(0, '#4b5d63');
  g.addColorStop(0.35, '#263a42');
  g.addColorStop(0.72, '#162830');
  g.addColorStop(1, '#0a161c');
  fillRR(ctx, x, y, w, h, 10, g, rgba(C.ink, 0.9), 2.4);
  fillRR(ctx, x + 4, y + 4, w - 8, h - 8, 7, null, rgba(C.fog, 0.2), 1.2);
  line(ctx, x + 12, y + 2.2, x + w - 12, y + 2.2, rgba(C.bone, 0.25), 1.4);
  for (const [dx, dy] of [[10, 10], [w - 10, 10], [10, h - 10], [w - 10, h - 10]]) {
    bolt(ctx, x + dx, y + dy, 2.6, '#566a70', '#b0c0bf');
  }

  if (open) {
    ctx.save();
    rr(ctx, x + 10, y + 10, w - 20, h - 20, 6);
    ctx.clip();
    g = ctx.createLinearGradient(0, y + 10, 0, y + h - 10);
    g.addColorStop(0, '#03080c');
    g.addColorStop(0.65, '#08141b');
    g.addColorStop(1, '#020608');
    ctx.fillStyle = g;
    ctx.fillRect(x + 10, y + 10, w - 20, h - 20);
    // Soft amber glow and inner shelf inside the empty safe.
    const og = ctx.createRadialGradient(x + w / 2, y + h * 0.62, 4, x + w / 2, y + h * 0.62, 58);
    og.addColorStop(0, rgba(C.amberGlow, 0.32));
    og.addColorStop(0.42, rgba(C.amber, 0.16));
    og.addColorStop(1, rgba(C.amber, 0));
    ctx.fillStyle = og;
    ctx.fillRect(x + 10, y + 10, w - 20, h - 20);
    ctx.fillStyle = rgba(C.fog, 0.08);
    ctx.fillRect(x + 14, y + 10, 5, h - 20);
    ctx.fillRect(x + w - 19, y + 10, 5, h - 20);
    line(ctx, x + 18, y + h - 42, x + w - 18, y + h - 42, rgba(C.fog, 0.16), 1.4);
    ctx.fillStyle = rgba(C.ink, 0.5);
    ctx.fillRect(x + 10, y + 10, w - 20, 10);
    ctx.restore();
    ctx.strokeStyle = rgba(C.ink, 0.9);
    ctx.lineWidth = 2;
    rr(ctx, x + 10, y + 10, w - 20, h - 20, 6);
    ctx.stroke();
  } else {
    g = ctx.createLinearGradient(x + 8, y + 8, x + w - 8, y + h - 8);
    g.addColorStop(0, '#3e545c');
    g.addColorStop(0.4, '#21343d');
    g.addColorStop(0.75, '#14242c');
    g.addColorStop(1, '#0b171d');
    fillRR(ctx, x + 8, y + 8, w - 16, h - 16, 6, g, rgba(C.ink, 0.82), 2);
    rr(ctx, x + 17, y + 17, w - 34, h - 34, 4);
    ctx.strokeStyle = rgba(C.ink, 0.7);
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.strokeStyle = rgba(C.fog, 0.16);
    ctx.lineWidth = 1;
    rr(ctx, x + 18.5, y + 18.5, w - 37, h - 37, 3);
    ctx.stroke();
    line(ctx, x + 24, y + 17, x + w - 24, y + 17, rgba(C.fog, 0.22), 1);
    // Faint brushed marks on the steel.
    for (let i = 0; i < 4; i += 1) line(ctx, x + 26 + i * 18, y + 146 - i * 8, x + 42 + i * 18, y + 140 - i * 8, rgba(C.fog, 0.06), 1.2);
    for (const [dx, dy] of [[20, 20], [w - 20, 20], [20, h - 20], [w - 20, h - 20]]) {
      bolt(ctx, x + dx, y + dy, 2.2, '#566a70', '#b0c0bf');
    }
  }

  // Hinge knuckles on the left edge.
  for (const hy of [y + 34, y + h / 2, y + h - 34]) {
    g = ctx.createLinearGradient(x - 8, 0, x + 5, 0);
    g.addColorStop(0, '#3f2d17');
    g.addColorStop(0.45, C.brass);
    g.addColorStop(0.7, C.brassBright);
    g.addColorStop(1, '#3a2914');
    fillRR(ctx, x - 7, hy - 13, 13, 26, 4, g, rgba(C.ink, 0.85), 1.5);
    line(ctx, x - 0.5, hy - 11, x - 0.5, hy + 11, rgba(C.ink, 0.45), 1.2);
    bolt(ctx, x - 0.5, hy - 7, 1.8);
    bolt(ctx, x - 0.5, hy + 7, 1.8);
  }
}

function drawDesk(ctx) {
  const top = ROOM.deskTop;
  const front = ROOM.deskFront;
  const dr = ROOM.drawer;

  // Floor shadow under the desk.
  ctx.beginPath();
  ctx.ellipse(618, 620, 296, 27, 0, 0, TAU);
  ctx.fillStyle = rgba(C.ink, 0.38);
  ctx.fill();

  // Legs down to the boards.
  const legG = ctx.createLinearGradient(0, 588, 0, 636);
  legG.addColorStop(0, '#33251b');
  legG.addColorStop(0.6, '#241913');
  legG.addColorStop(1, '#130e0d');
  for (const lx of [360, 858]) {
    fillRR(ctx, lx, 588, 24, 46, 3, legG, rgba(C.ink, 0.8), 1.5);
    line(ctx, lx + 4, 590, lx + 4, 626, rgba(C.fog, 0.09), 1.2);
    const cg = ctx.createLinearGradient(lx, 0, lx + 24, 0);
    cg.addColorStop(0, C.brassDark);
    cg.addColorStop(0.5, C.brass);
    cg.addColorStop(1, C.brassDark);
    fillRR(ctx, lx - 1, 628, 26, 8, 2, cg, rgba(C.ink, 0.7), 1);
  }

  // Desk carcass front.
  let g = ctx.createLinearGradient(0, front.y, 0, front.y + front.h);
  g.addColorStop(0, '#493526');
  g.addColorStop(0.28, '#35261d');
  g.addColorStop(0.72, '#251a15');
  g.addColorStop(1, '#140f0f');
  fillRR(ctx, front.x, front.y, front.w, front.h, 3, g, rgba(C.ink, 0.88), 2);
  line(ctx, front.x + 4, front.y + 2, front.x + front.w - 4, front.y + 2, rgba(C.bone, 0.15), 1.2);

  // Recessed panels either side of the drawer.
  for (const [px, py, pw, ph] of [[372, 478, 214, 92], [816, 478, 50, 92]]) {
    fillRR(ctx, px, py, pw, ph, 3, rgba(C.ink, 0.24), rgba(C.ink, 0.62), 2);
    line(ctx, px + 2, py + 2.5, px + pw - 2, py + 2.5, rgba(C.fog, 0.11), 1);
    line(ctx, px + 2.5, py + 3, px + 2.5, py + ph - 2, rgba(C.fog, 0.07), 1);
    ctx.strokeStyle = rgba(C.brassDark, 0.32);
    ctx.lineWidth = 1;
    ctx.strokeRect(px + 10, py + 10, pw - 20, ph - 20);
  }
  // Lower rail.
  ctx.fillStyle = rgba(C.ink, 0.25);
  ctx.fillRect(front.x + 6, 576, front.w - 12, 6);
  line(ctx, front.x + 8, 576, front.x + front.w - 8, 576, rgba(C.fog, 0.08), 1);

  // Dark open cavity behind the drawer front.
  g = ctx.createLinearGradient(0, dr.y, 0, dr.y + dr.h);
  g.addColorStop(0, '#010406');
  g.addColorStop(0.55, '#050d12');
  g.addColorStop(1, '#0b1920');
  fillRR(ctx, dr.x, dr.y, dr.w, dr.h, 3, g, rgba(C.ink, 0.95), 2.4);
  const sg = ctx.createLinearGradient(0, dr.y, 0, dr.y + 18);
  sg.addColorStop(0, rgba(C.ink, 0.9));
  sg.addColorStop(1, rgba(C.ink, 0));
  ctx.fillStyle = sg;
  ctx.fillRect(dr.x + 2, dr.y + 2, dr.w - 4, 18);
  ctx.fillStyle = rgba(C.fog, 0.07);
  ctx.fillRect(dr.x + 8, dr.y + dr.h - 14, dr.w - 16, 2);
  ctx.fillStyle = rgba(C.sea, 0.12);
  ctx.fillRect(dr.x + 10, dr.y + dr.h - 12, dr.w - 20, 8);

  // Brass corner caps on the desk front.
  const cap = (cx, cy, sx, sy) => {
    const cg = ctx.createLinearGradient(cx, cy, cx + sx * 26, cy + sy * 20);
    cg.addColorStop(0, C.brassBright);
    cg.addColorStop(0.45, C.brass);
    cg.addColorStop(1, C.brassDark);
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + sx * 28, cy);
    ctx.lineTo(cx + sx * 28, cy + sy * 6);
    ctx.quadraticCurveTo(cx + sx * 9, cy + sy * 7, cx + sx * 6, cy + sy * 22);
    ctx.lineTo(cx, cy + sy * 22);
    ctx.closePath();
    ctx.fillStyle = cg;
    ctx.fill();
    ctx.strokeStyle = rgba(C.ink, 0.7);
    ctx.lineWidth = 1.2;
    ctx.stroke();
    bolt(ctx, cx + sx * 9, cy + sy * 9, 1.9);
    bolt(ctx, cx + sx * 21, cy + sy * 9, 1.7);
  };
  cap(front.x + 1, front.y + 1, 1, 1);
  cap(front.x + front.w - 1, front.y + 1, -1, 1);
  cap(front.x + 1, front.y + front.h - 1, 1, -1);
  cap(front.x + front.w - 1, front.y + front.h - 1, -1, -1);

  // Desk top with bevel, grain and brass corner protectors.
  ctx.fillStyle = rgba(C.ink, 0.42);
  ctx.fillRect(top.x + 2, top.y + top.h, top.w - 4, 7);
  g = ctx.createLinearGradient(0, top.y, 0, top.y + top.h);
  g.addColorStop(0, '#7b6347');
  g.addColorStop(0.16, '#65503a');
  g.addColorStop(0.55, '#4b3929');
  g.addColorStop(0.86, '#32251c');
  g.addColorStop(1, '#1d1512');
  fillRR(ctx, top.x, top.y, top.w, top.h, 3, g, rgba(C.ink, 0.86), 1.8);
  ctx.save();
  rr(ctx, top.x + 2, top.y + 1, top.w - 4, top.h - 3, 2);
  ctx.clip();
  for (const gr of DESK_GRAIN) {
    ctx.beginPath();
    ctx.moveTo(gr.x, gr.y);
    ctx.bezierCurveTo(gr.x + gr.len * 0.3, gr.y + Math.sin(gr.ph) * gr.amp, gr.x + gr.len * 0.65, gr.y - Math.sin(gr.ph + 1) * gr.amp, gr.x + gr.len, gr.y + Math.cos(gr.ph) * gr.amp * 0.5);
    ctx.strokeStyle = rgba(C.ink, gr.a);
    ctx.lineWidth = 1.1;
    ctx.stroke();
  }
  ctx.restore();
  line(ctx, top.x + 5, top.y + 1.4, top.x + top.w - 5, top.y + 1.4, rgba(C.bone, 0.3), 1.4);
  line(ctx, top.x + 3, top.y + top.h - 4.2, top.x + top.w - 3, top.y + top.h - 4.2, rgba(C.ink, 0.55), 1.4);
  for (const [cx, sx] of [[top.x + 1, 1], [top.x + top.w - 1, -1]]) {
    const cg = ctx.createLinearGradient(cx, top.y, cx + sx * 30, top.y + 10);
    cg.addColorStop(0, C.brassBright);
    cg.addColorStop(0.5, C.brass);
    cg.addColorStop(1, C.brassDark);
    fillRR(ctx, Math.min(cx, cx + sx * 30), top.y + 1, 30, 7, 2, cg, rgba(C.ink, 0.6), 1);
  }
}

function drawRadioBody(ctx) {
  const { x, y, w, h } = ROOM.radio;
  ctx.save();
  ctx.shadowColor = rgba(C.ink, 0.6);
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 5;
  const g = ctx.createLinearGradient(x, y, x + w * 0.25, y + h);
  g.addColorStop(0, '#5c4732');
  g.addColorStop(0.28, '#3f3023');
  g.addColorStop(0.68, '#2a211a');
  g.addColorStop(1, '#171210');
  fillRR(ctx, x, y, w, h, 9, g, rgba(C.ink, 0.9), 2);
  ctx.restore();
  fillRR(ctx, x + 3, y + 3, w - 6, h - 6, 6, null, rgba(C.fog, 0.16), 1.2);
  line(ctx, x + 12, y + 2.2, x + w - 12, y + 2.2, rgba(C.bone, 0.25), 1.3);
  line(ctx, x + 12, y + 10, x + w - 12, y + 10, rgba(C.brass, 0.32), 1.2);
  // Wood grain on the cabinet flanks.
  for (let i = 0; i < 4; i += 1) {
    line(ctx, x + 8, y + 24 + i * 14, x + 26, y + 22 + i * 14, rgba(C.ink, 0.22), 1);
    line(ctx, x + w - 8, y + 26 + i * 14, x + w - 24, y + 24 + i * 14, rgba(C.ink, 0.22), 1);
  }
  // Rubber feet resting on the desk top.
  fillRR(ctx, x + 18, y + h - 2, 28, 7, 2, '#0a0d0e', rgba(C.ink, 0.8), 1);
  fillRR(ctx, x + w - 46, y + h - 2, 28, 7, 2, '#0a0d0e', rgba(C.ink, 0.8), 1);
  // Brass edge strips.
  fillRR(ctx, x + 2, y + 22, 4, h - 50, 2, C.brassDark);
  fillRR(ctx, x + w - 6, y + 22, 4, h - 50, 2, C.brassDark);
}

function drawDoor(ctx, state, tt) {
  const d = ROOM.door;
  const open = Boolean(state && state.doorUnlocked);
  const fx = d.x - 16;
  const fy = d.y - 16;
  const fw = d.w + 32;
  const fh = d.h + 18;

  // Wall shadow and heavy frame.
  fillRR(ctx, fx - 8, fy - 2, fw + 16, fh + 8, 12, rgba(C.ink, 0.32));
  let g = ctx.createLinearGradient(fx, fy, fx + fw, fy + fh);
  g.addColorStop(0, '#4b5b5e');
  g.addColorStop(0.3, '#2b3d44');
  g.addColorStop(0.7, '#1a2b32');
  g.addColorStop(1, '#0c171c');
  fillRR(ctx, fx, fy, fw, fh, 7, g, rgba(C.ink, 0.9), 2.4);
  fillRR(ctx, fx + 4, fy + 4, fw - 8, 21, 3, '#425458', rgba(C.ink, 0.7), 1.5);
  line(ctx, fx + 8, fy + 5, fx + fw - 8, fy + 5, rgba(C.bone, 0.22), 1.2);
  for (let yy = fy + 56; yy < fy + fh - 8; yy += 74) {
    line(ctx, fx + 1, yy, fx + 15, yy + 3, rgba(C.ink, 0.45), 1.4);
    line(ctx, fx + fw - 1, yy + 9, fx + fw - 15, yy + 12, rgba(C.ink, 0.45), 1.4);
  }
  for (const [bx, by] of [[fx + 10, fy + 32], [fx + fw - 10, fy + 32], [fx + 10, fy + fh - 18], [fx + fw - 10, fy + fh - 18], [fx + 12, fy + 286], [fx + fw - 12, fy + 286]]) {
    bolt(ctx, bx, by, 3, '#5b6c70', '#b6c3c1');
  }
  fillRR(ctx, d.x - 5, d.y - 5, d.w + 10, d.h + 8, 3, '#03080b', rgba(C.ink, 0.95), 2);
  line(ctx, d.x - 5, d.y - 4, d.x + d.w + 5, d.y - 4, rgba(C.fog, 0.16), 1);

  const px = d.x + d.w / 2;
  const py = d.y + 94;
  const pr = 30;

  if (!open) {
    ctx.save();
    rr(ctx, d.x, d.y, d.w, d.h, 2);
    ctx.clip();
    g = ctx.createLinearGradient(d.x, d.y, d.x + d.w, d.y + d.h);
    g.addColorStop(0, '#2d4950');
    g.addColorStop(0.3, '#1d363e');
    g.addColorStop(0.65, '#142930');
    g.addColorStop(1, '#0b1a20');
    ctx.fillStyle = g;
    ctx.fillRect(d.x, d.y, d.w, d.h);
    // Vertical planks.
    for (let i = 0; i < 6; i += 1) {
      const x = d.x + i * 37;
      if (i % 2 === 0) {
        ctx.fillStyle = rgba(C.bone, 0.022);
        ctx.fillRect(x, d.y, 37, d.h);
      }
      line(ctx, x, d.y, x, d.y + d.h, rgba(C.ink, 0.32), 1.2);
      line(ctx, x + 1.5, d.y, x + 1.5, d.y + d.h, rgba(C.fog, 0.05), 1);
    }
    // Inset panels.
    rr(ctx, d.x + 17, d.y + 16, d.w - 34, d.h - 32, 3);
    ctx.strokeStyle = rgba(C.ink, 0.7);
    ctx.lineWidth = 3;
    ctx.stroke();
    rr(ctx, d.x + 19, d.y + 18, d.w - 38, d.h - 36, 2);
    ctx.strokeStyle = rgba(C.fog, 0.13);
    ctx.lineWidth = 1.2;
    ctx.stroke();
    // Iron cross straps.
    for (const sy of [d.y + 146, d.y + 356]) {
      g = ctx.createLinearGradient(0, sy, 0, sy + 11);
      g.addColorStop(0, '#4c5e64');
      g.addColorStop(0.45, '#26383f');
      g.addColorStop(1, '#101b21');
      ctx.fillStyle = g;
      ctx.fillRect(d.x + 2, sy, d.w - 4, 11);
      line(ctx, d.x + 2, sy + 1, d.x + d.w - 2, sy + 1, rgba(C.fog, 0.2), 1);
      for (let x = d.x + 20; x < d.x + d.w - 10; x += 30) bolt(ctx, x, sy + 5.5, 2.1, '#5d7076', '#b4c2c1');
    }
    // Perimeter rivets.
    for (let x = d.x + 28; x < d.x + d.w - 14; x += 34) {
      bolt(ctx, x, d.y + 11, 2.2, '#5d7076', '#b4c2c1');
      bolt(ctx, x, d.y + d.h - 11, 2.2, '#5d7076', '#b4c2c1');
    }
    for (let y = d.y + 44; y < d.y + d.h - 50; y += 42) {
      bolt(ctx, d.x + 10, y, 2.2, '#5d7076', '#b4c2c1');
      bolt(ctx, d.x + d.w - 10, y, 2.2, '#5d7076', '#b4c2c1');
    }
    // Wired-glass porthole.
    ctx.save();
    ctx.beginPath();
    ctx.arc(px, py, pr - 3, 0, TAU);
    ctx.clip();
    g = ctx.createLinearGradient(px - pr, py - pr, px + pr, py + pr);
    g.addColorStop(0, '#50676c');
    g.addColorStop(0.42, '#243e47');
    g.addColorStop(1, '#08131a');
    ctx.fillStyle = g;
    ctx.fillRect(px - pr, py - pr, pr * 2, pr * 2);
    for (const off of [-16, 0, 16]) {
      line(ctx, px + off - 24, py - 30, px + off + 24, py + 30, rgba(C.fogDim, 0.36), 1);
      line(ctx, px - 30, py + off - 18, px + 30, py + off + 18, rgba(C.fogDim, 0.26), 1);
    }
    ctx.beginPath();
    ctx.arc(px - 8, py - 10, 14, Math.PI * 1.05, Math.PI * 1.55);
    ctx.strokeStyle = rgba(C.fog, 0.4);
    ctx.lineWidth = 2.2;
    ctx.stroke();
    ctx.restore();
    ctx.beginPath();
    ctx.arc(px, py, pr, 0, TAU);
    ctx.strokeStyle = g = ctx.createLinearGradient(px - pr, py - pr, px + pr, py + pr);
    g.addColorStop(0, C.brassDark);
    g.addColorStop(0.5, C.brass);
    g.addColorStop(1, C.brassDark);
    ctx.lineWidth = 7;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(px, py, pr + 4.2, 0, TAU);
    ctx.strokeStyle = rgba(C.ink, 0.7);
    ctx.lineWidth = 1.8;
    ctx.stroke();
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * TAU + 0.39;
      bolt(ctx, px + Math.cos(a) * pr, py + Math.sin(a) * pr, 1.9);
    }
    // Kick plate.
    g = ctx.createLinearGradient(1018, 590, 1212, 620);
    g.addColorStop(0, C.brassDark);
    g.addColorStop(0.28, C.brass);
    g.addColorStop(0.52, C.brassBright);
    g.addColorStop(0.8, C.brass);
    g.addColorStop(1, C.brassDark);
    fillRR(ctx, 1018, 590, 194, 30, 3, g, rgba(C.ink, 0.85), 1.8);
    line(ctx, 1022, 593, 1208, 593, rgba(C.bone, 0.32), 1.2);
    for (let x = 1032; x <= 1200; x += 28) bolt(ctx, x, 607, 2.1);
    // Big brass handle near (1180, 388).
    g = ctx.createLinearGradient(1170, 368, 1190, 410);
    g.addColorStop(0, C.brassBright);
    g.addColorStop(0.4, C.brass);
    g.addColorStop(1, C.brassDark);
    fillRR(ctx, 1169, 368, 22, 42, 6, g, rgba(C.ink, 0.82), 1.6);
    bolt(ctx, 1180, 375, 2.3);
    bolt(ctx, 1180, 403, 2.3);
    ctx.lineCap = 'round';
    line(ctx, 1180, 388, 1150, 397, rgba(C.ink, 0.7), 11);
    g = ctx.createLinearGradient(1150, 390, 1180, 400);
    g.addColorStop(0, C.brass);
    g.addColorStop(0.55, C.brassBright);
    g.addColorStop(1, C.brass);
    ctx.beginPath();
    ctx.moveTo(1180, 388);
    ctx.lineTo(1150, 397);
    ctx.strokeStyle = g;
    ctx.lineWidth = 7.5;
    ctx.stroke();
    line(ctx, 1176, 386, 1153, 393.5, rgba(C.bone, 0.36), 1.8);
    bolt(ctx, 1180, 388, 8.2);
    // Reveal highlight and foot shadow.
    line(ctx, d.x + 2, d.y + 2, d.x + d.w - 2, d.y + 2, rgba(C.fog, 0.14), 1.4);
    g = ctx.createLinearGradient(0, d.y + d.h - 24, 0, d.y + d.h);
    g.addColorStop(0, rgba(C.ink, 0));
    g.addColorStop(1, rgba(C.ink, 0.45));
    ctx.fillStyle = g;
    ctx.fillRect(d.x, d.y + d.h - 24, d.w, 24);
    ctx.restore();
  } else {
    // Open doorway flooded with dawn.
    const ox = d.x + 14;
    const oy = d.y + 12;
    const ow = d.w - 28;
    const oh = d.h - 24;
    const horizon = oy + 300;
    ctx.save();
    rr(ctx, ox, oy, ow, oh, 2);
    ctx.clip();
    g = ctx.createLinearGradient(0, oy, 0, horizon);
    g.addColorStop(0, '#2f4a5c');
    g.addColorStop(0.28, '#7c6f70');
    g.addColorStop(0.55, '#dc9864');
    g.addColorStop(0.82, '#f6c47f');
    g.addColorStop(1, '#ffe3a4');
    ctx.fillStyle = g;
    ctx.fillRect(ox, oy, ow, horizon - oy);
    // Rising sun.
    let rg = ctx.createRadialGradient(ox + ow * 0.58, horizon - 26, 3, ox + ow * 0.58, horizon - 26, 104);
    rg.addColorStop(0, rgba(C.bone, 0.98));
    rg.addColorStop(0.18, rgba(C.amberGlow, 0.85));
    rg.addColorStop(0.5, rgba(C.amber, 0.35));
    rg.addColorStop(1, rgba(C.amber, 0));
    ctx.fillStyle = rg;
    ctx.fillRect(ox, oy, ow, horizon - oy);
    // Pale sea horizon and water.
    g = ctx.createLinearGradient(0, horizon, 0, oy + oh);
    g.addColorStop(0, '#f3d192');
    g.addColorStop(0.16, '#93b0a5');
    g.addColorStop(0.46, '#3f7580');
    g.addColorStop(0.78, '#1a4553');
    g.addColorStop(1, '#0c2833');
    ctx.fillStyle = g;
    ctx.fillRect(ox, horizon, ow, oy + oh - horizon);
    ctx.fillStyle = rgba(C.bone, 0.65);
    ctx.fillRect(ox, horizon - 1.5, ow, 3);
    for (let i = 0; i < 13; i += 1) {
      const wx = ox + 16 + ((i * 43) % 128);
      const wy = horizon + 9 + i * 6.5;
      ctx.fillStyle = rgba(C.amberGlow, Math.max(0.06, 0.42 - i * 0.026));
      ctx.fillRect(wx, wy, 20 + ((i * 17) % 44), 1.6);
    }
    // Low headland at the right edge.
    ctx.beginPath();
    ctx.moveTo(ox + ow, horizon - 34);
    ctx.quadraticCurveTo(ox + ow - 38, horizon - 24, ox + ow - 66, horizon + 22);
    ctx.lineTo(ox + ow, horizon + 34);
    ctx.closePath();
    ctx.fillStyle = rgba(C.ink, 0.55);
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = rgba(C.ink, 0.88);
    ctx.lineWidth = 2.6;
    rr(ctx, ox, oy, ow, oh, 2);
    ctx.stroke();

    // Door leaf swung inward on its left hinges, catching dawn rim light.
    const leafR = ox + 58;
    ctx.beginPath();
    ctx.moveTo(ox, oy);
    ctx.lineTo(leafR, oy + 20);
    ctx.lineTo(leafR, oy + oh - 18);
    ctx.lineTo(ox, oy + oh);
    ctx.closePath();
    g = ctx.createLinearGradient(ox, 0, leafR, 0);
    g.addColorStop(0, '#09151b');
    g.addColorStop(0.55, '#1d343c');
    g.addColorStop(1, '#2f4b4f');
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = rgba(C.ink, 0.9);
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.save();
    ctx.clip();
    for (let i = 1; i < 4; i += 1) {
      const lx = ox + i * 14;
      line(ctx, lx, oy + 2, lx + 2, oy + oh - 2, rgba(C.ink, 0.4), 1.2);
      line(ctx, lx + 1.4, oy + 2, lx + 3.4, oy + oh - 2, rgba(C.fog, 0.07), 1);
    }
    line(ctx, leafR, oy + 20, leafR, oy + oh - 18, rgba(C.amberGlow, 0.58), 3);
    ctx.restore();
    fillRR(ctx, ox + 39, 378, 9, 34, 3, C.brass, rgba(C.ink, 0.75), 1.2);
    bolt(ctx, ox + 43.5, 386, 2.3);
    bolt(ctx, ox + 43.5, 404, 2.3);

    // Warm light spilling across the boards and into the room.
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.save();
    ctx.translate(1098, 626);
    ctx.scale(1, 0.34);
    rg = ctx.createRadialGradient(0, 0, 12, 0, 0, 300);
    rg.addColorStop(0, rgba(C.amberGlow, 0.42));
    rg.addColorStop(0.4, rgba(C.amber, 0.17));
    rg.addColorStop(1, rgba(C.amber, 0));
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(0, 0, 300, 0, TAU);
    ctx.fill();
    ctx.restore();
    g = ctx.createLinearGradient(ox, 250, 690, 580);
    g.addColorStop(0, rgba(C.amberGlow, 0.15));
    g.addColorStop(0.55, rgba(C.amber, 0.06));
    g.addColorStop(1, rgba(C.amber, 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(ox + 4, oy + 4);
    ctx.lineTo(d.x + d.w - 8, oy + 12);
    ctx.lineTo(980, 646);
    ctx.lineTo(640, 646);
    ctx.lineTo(ox + 4, 520);
    ctx.closePath();
    ctx.fill();
    rg = ctx.createRadialGradient(px, py, 10, px, py, 230);
    rg.addColorStop(0, rgba(C.amberGlow, 0.22));
    rg.addColorStop(1, rgba(C.amberGlow, 0));
    ctx.fillStyle = rg;
    ctx.fillRect(860, 110, 420, 540);
    ctx.restore();
  }

  // Hinges on the left edge.
  for (const hy of [d.y + 58, d.y + 236, d.y + 432]) {
    g = ctx.createLinearGradient(d.x - 14, 0, d.x + 9, 0);
    g.addColorStop(0, '#2a1d10');
    g.addColorStop(0.35, C.brassDark);
    g.addColorStop(0.62, C.brass);
    g.addColorStop(0.8, C.brassBright);
    g.addColorStop(1, '#3a2914');
    fillRR(ctx, d.x - 13, hy - 21, 21, 42, 5, g, rgba(C.ink, 0.88), 1.8);
    line(ctx, d.x - 2.5, hy - 18, d.x - 2.5, hy + 18, rgba(C.ink, 0.55), 1.4);
    bolt(ctx, d.x - 2.5, hy - 12, 2.6);
    bolt(ctx, d.x - 2.5, hy + 12, 2.6);
  }
}

function drawAtmosphere(ctx, state, tt) {
  const fl = lampFlicker(tt);
  const p = ROOM.porthole;

  // Cool sea glow leaking from the porthole across the wall.
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  let g = ctx.createRadialGradient(p.cx + 12, p.cy + 12, 18, p.cx + 12, p.cy + 12, 270);
  g.addColorStop(0, rgba(C.sea, 0.34));
  g.addColorStop(0.42, rgba(C.teal, 0.18));
  g.addColorStop(1, rgba(C.teal, 0));
  ctx.fillStyle = g;
  ctx.fillRect(0, 36, 470, 560);

  // Flickering warm oil-lamp pools on the wall, shelf and desk edge.
  g = ctx.createRadialGradient(108, 362, 5, 108, 362, 104);
  g.addColorStop(0, rgba(C.amberGlow, 0.58 * fl));
  g.addColorStop(0.35, rgba(C.amber, 0.24 * fl));
  g.addColorStop(1, rgba(C.amber, 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(108, 362, 104, 0, TAU);
  ctx.fill();

  g = ctx.createRadialGradient(126, 392, 10, 126, 392, 290);
  g.addColorStop(0, rgba(C.amberGlow, 0.28 * fl));
  g.addColorStop(0.36, rgba(C.amber, 0.14 * fl));
  g.addColorStop(0.72, rgba(C.ember, 0.05 * fl));
  g.addColorStop(1, rgba(C.amber, 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(126, 392, 290, 165, 0.04, 0, TAU);
  ctx.fill();
  ctx.restore();

  // Faint rain-streak reflections sliding down the left wall.
  ctx.save();
  ctx.lineCap = 'round';
  for (const r of REFLECTIONS) {
    const x = r.x + Math.sin(tt * r.sp + r.ph) * 7;
    const y = r.y + Math.sin(tt * r.sp * 0.7 + r.ph * 1.4) * 14;
    const rg = ctx.createLinearGradient(0, y, 0, y + r.l);
    rg.addColorStop(0, rgba(C.fog, 0));
    rg.addColorStop(0.35, rgba(C.fog, r.a));
    rg.addColorStop(1, rgba(C.fog, 0));
    ctx.strokeStyle = rg;
    ctx.lineWidth = r.w;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 2.4, y + r.l);
    ctx.stroke();
  }
  ctx.restore();

  // Slow drifting dust motes.
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const d of DUST) {
    const cycle = 600;
    const yy = 42 + ((((d.y - 42) - tt * 7 * d.sp) % cycle) + cycle) % cycle;
    const xx = d.x + Math.sin(tt * 0.23 * d.sp + d.ph) * d.amp;
    const a = 0.09 + 0.24 * (0.5 + 0.5 * Math.sin(tt * 0.75 * d.sp + d.ph));
    const col = xx < 380 ? C.amberGlow : C.fog;
    ctx.beginPath();
    ctx.arc(xx, yy, d.r, 0, TAU);
    ctx.fillStyle = rgba(col, a);
    ctx.fill();
    if (d.r > 1.6) {
      ctx.beginPath();
      ctx.arc(xx, yy, d.r * 2.8, 0, TAU);
      ctx.fillStyle = rgba(col, a * 0.16);
      ctx.fill();
    }
  }
  ctx.restore();

  // Soft dark vignette framing the readable mid-tones.
  g = ctx.createRadialGradient(640, 324, 285, 640, 324, 800);
  g.addColorStop(0, rgba(C.ink, 0));
  g.addColorStop(0.58, rgba(C.ink, 0.1));
  g.addColorStop(0.82, rgba(C.ink, 0.34));
  g.addColorStop(1, rgba(C.ink, 0.68));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1280, 646);
  g = ctx.createLinearGradient(0, 0, 0, 70);
  g.addColorStop(0, rgba(C.ink, 0.34));
  g.addColorStop(1, rgba(C.ink, 0));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1280, 70);
}

export function drawRoom(ctx, state, t, env) {
  const tt = Number.isFinite(t) ? t : 0;
  ctx.save();
  drawWall(ctx, tt);
  drawFloor(ctx);
  drawPorthole(ctx, tt);
  drawPlaque(ctx);
  drawShelfLamp(ctx, tt);
  drawChest(ctx);
  drawSafe(ctx, state);
  drawDesk(ctx);
  drawRadioBody(ctx);
  drawDoor(ctx, state, tt);
  drawAtmosphere(ctx, state, tt);
  ctx.restore();
}
