import { COLORS as C, ROOM } from './config.js';

const TAU = Math.PI * 2;

function rgba(hex, alpha) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${alpha})`;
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

function brass(ctx, x0, y0, x1, y1) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  g.addColorStop(0, C.brassBright);
  g.addColorStop(0.35, C.brass);
  g.addColorStop(0.7, C.brassDark);
  g.addColorStop(1, '#3c2b15');
  return g;
}

function brassV(ctx, y0, y1) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, C.brassBright);
  g.addColorStop(0.3, C.brass);
  g.addColorStop(0.72, C.brassDark);
  g.addColorStop(1, '#392812');
  return g;
}

function bolt(ctx, x, y, r, base = C.brassDark, hi = C.brassBright) {
  ctx.beginPath();
  ctx.arc(x + 0.5, y + 0.7, r * 1.1, 0, TAU);
  ctx.fillStyle = rgba(C.ink, 0.55);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fillStyle = base;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x - r * 0.28, y - r * 0.3, r * 0.4, 0, TAU);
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

function text(ctx, str, x, y, font, color, align = 'left') {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
}

// Shared flag silhouette, with a gentle time-driven flutter at the fly end.
function flagPath(ctx, kind, w, h, t, phase, flutter = 1) {
  const sway = Math.sin(t * 2.15 + phase) * 0.05 * flutter * w;
  const wave = Math.sin(t * 2.7 + phase * 1.4) * 1.2 * flutter;
  ctx.beginPath();
  if (kind === 'pennant') {
    ctx.moveTo(0, 0);
    ctx.lineTo(w, 0);
    ctx.quadraticCurveTo(w + sway * 0.45, h * 0.42, w + sway, h);
    ctx.lineTo(w * 0.5 + wave, h * 0.66);
    ctx.lineTo(sway, h);
    ctx.quadraticCurveTo(sway * 0.35, h * 0.45, 0, 0);
    ctx.closePath();
  } else {
    ctx.moveTo(0, 0);
    ctx.lineTo(w, 0);
    ctx.quadraticCurveTo(w + sway * 0.45, h * 0.45, w + sway, h);
    ctx.quadraticCurveTo(w * 0.5 + wave, h + 1.6 + wave * 0.4, sway, h);
    ctx.quadraticCurveTo(sway * 0.35, h * 0.45, 0, 0);
    ctx.closePath();
  }
}

// Draws one cloth flag inside the local rect (0,0,w,h).
function drawFlagDesign(ctx, kind, w, h, t = 0, phase = 0, detail = true) {
  const flutter = detail ? 1 : 0;
  ctx.save();
  if (detail) {
    ctx.save();
    ctx.translate(2.4, 3.6);
    flagPath(ctx, kind, w, h, t, phase, flutter);
    ctx.fillStyle = rgba(C.ink, 0.38);
    ctx.fill();
    ctx.restore();
  }
  const path = () => flagPath(ctx, kind, w, h, t, phase, flutter);
  let g;
  if (kind === 'pennant') {
    g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#dd5749');
    g.addColorStop(0.45, C.red);
    g.addColorStop(1, '#8e2924');
  } else if (kind === 'cross') {
    g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#5697bc');
    g.addColorStop(0.48, C.blue);
    g.addColorStop(1, '#275573');
  } else if (kind === 'stripe') {
    g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#f2cd65');
    g.addColorStop(0.5, C.yellow);
    g.addColorStop(1, '#a9822d');
  } else {
    g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#64b789');
    g.addColorStop(0.48, C.green);
    g.addColorStop(1, '#286045');
  }
  path();
  ctx.fillStyle = g;
  ctx.fill();

  ctx.save();
  path();
  ctx.clip();

  if (kind === 'pennant') {
    ctx.fillStyle = rgba(C.bone, 0.9);
    ctx.fillRect(0, 0, w, Math.max(2, h * 0.065));
    ctx.fillStyle = rgba(C.ink, 0.16);
    ctx.fillRect(0, Math.max(2, h * 0.065), w, Math.max(1.2, h * 0.02));
    if (detail) {
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.38, w * 0.1, 0, TAU);
      ctx.fillStyle = rgba(C.bone, 0.85);
      ctx.fill();
      ctx.beginPath();
      for (let i = 0; i < 8; i += 1) {
        const a = (i / 8) * TAU;
        const r1 = w * 0.09;
        const r2 = w * 0.18;
        ctx.moveTo(w * 0.5 + Math.cos(a) * r1, h * 0.38 + Math.sin(a) * r1);
        ctx.lineTo(w * 0.5 + Math.cos(a) * r2, h * 0.38 + Math.sin(a) * r2);
      }
      ctx.strokeStyle = rgba(C.bone, 0.8);
      ctx.lineWidth = w * 0.04;
      ctx.stroke();
    }
  } else if (kind === 'cross') {
    const cg = ctx.createLinearGradient(0, 0, w, 0);
    cg.addColorStop(0, '#f3ecd9');
    cg.addColorStop(0.5, C.bone);
    cg.addColorStop(1, '#c8c4b3');
    ctx.fillStyle = cg;
    ctx.fillRect(w * 0.34, 0, w * 0.32, h);
    ctx.fillRect(0, h * 0.38, w, h * 0.24);
    ctx.fillStyle = rgba(C.ink, 0.14);
    ctx.fillRect(w * 0.34, 0, w * 0.035, h);
    ctx.fillRect(0, h * 0.38, w, h * 0.035);
    ctx.strokeStyle = rgba(C.bone, 0.35);
    ctx.lineWidth = Math.max(0.6, w * 0.018);
    ctx.beginPath();
    ctx.moveTo(w * 0.66, 0);
    ctx.lineTo(w * 0.66, h * 0.38);
    ctx.lineTo(w, h * 0.38);
    ctx.moveTo(w * 0.34, h);
    ctx.lineTo(w * 0.34, h * 0.62);
    ctx.lineTo(0, h * 0.62);
    ctx.stroke();
  } else if (kind === 'stripe') {
    ctx.fillStyle = '#172a30';
    for (const s of [0.15, 0.44, 0.73]) {
      ctx.fillRect(w * s, 0, w * 0.12, h);
    }
    ctx.fillStyle = rgba(C.bone, 0.22);
    for (const s of [0.15, 0.44, 0.73]) {
      ctx.fillRect(w * (s - 0.025), 0, Math.max(0.8, w * 0.025), h);
    }
  } else {
    ctx.strokeStyle = C.bone;
    ctx.lineWidth = Math.max(1.2, w * 0.085);
    ctx.strokeRect(w * 0.045, h * 0.035, w * 0.91, h * 0.93);
    const dg = ctx.createLinearGradient(0, h * 0.17, 0, h * 0.83);
    dg.addColorStop(0, '#2f7358');
    dg.addColorStop(0.5, '#1d523d');
    dg.addColorStop(1, '#123d2d');
    ctx.fillStyle = dg;
    ctx.beginPath();
    ctx.moveTo(w * 0.5, h * 0.17);
    ctx.lineTo(w * 0.85, h * 0.5);
    ctx.lineTo(w * 0.5, h * 0.83);
    ctx.lineTo(w * 0.15, h * 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = C.bone;
    ctx.lineWidth = Math.max(1.1, w * 0.065);
    ctx.stroke();
  }

  if (detail) {
    // Cloth folds and a soft moving sheen.
    for (const [fx, a, lw] of [[0.22, 0.12, 0.13], [0.5, 0.08, 0.1], [0.76, 0.14, 0.12]]) {
      const fg = ctx.createLinearGradient(w * (fx - lw), 0, w * (fx + lw), 0);
      fg.addColorStop(0, rgba(C.ink, 0));
      fg.addColorStop(0.5, rgba(fx === 0.5 ? C.bone : C.ink, a * (0.75 + 0.25 * Math.sin(t * 1.7 + phase + fx * 5))));
      fg.addColorStop(1, rgba(C.ink, 0));
      ctx.fillStyle = fg;
      ctx.fillRect(w * (fx - lw), 0, w * lw * 2, h + 2);
    }
    ctx.beginPath();
    path();
    ctx.setLineDash([2.6, 2.6]);
    ctx.strokeStyle = rgba(C.bone, 0.32);
    ctx.lineWidth = 0.9;
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.restore();

  path();
  ctx.strokeStyle = rgba(C.ink, 0.62);
  ctx.lineWidth = detail ? 1.6 : Math.max(0.8, w * 0.045);
  ctx.stroke();
  ctx.restore();
}

function ropePoint(u, line) {
  const mx = (line.x1 + line.x2) / 2;
  const my = Math.max(line.y1, line.y2) + 18;
  const a = (1 - u) * (1 - u);
  const b = 2 * (1 - u) * u;
  const c = u * u;
  return { x: a * line.x1 + b * mx + c * line.x2, y: a * line.y1 + b * my + c * line.y2 };
}

function drawFlags(ctx, state, t, env) {
  const fl = ROOM.flagLine;
  const mx = (fl.x1 + fl.x2) / 2;
  const my = Math.max(fl.y1, fl.y2) + 18;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(fl.x1, fl.y1);
  ctx.quadraticCurveTo(mx, my, fl.x2, fl.y2);
  ctx.strokeStyle = rgba(C.ink, 0.55);
  ctx.lineWidth = 5.5;
  ctx.stroke();
  ctx.strokeStyle = '#a38659';
  ctx.lineWidth = 3.2;
  ctx.stroke();
  ctx.setLineDash([4, 4.5]);
  ctx.strokeStyle = rgba(C.bone, 0.34);
  ctx.lineWidth = 1.1;
  ctx.stroke();
  ctx.setLineDash([]);
  bolt(ctx, fl.x1, fl.y1, 3);
  bolt(ctx, fl.x2, fl.y2, 3);

  ROOM.flags.forEach((f, i) => {
    const u = Math.max(0, Math.min(1, (f.cx - fl.x1) / (fl.x2 - fl.x1)));
    const rp = ropePoint(u, fl);
    const top = f.cy - f.h / 2;
    const left = f.cx - f.w / 2;
    // Short hanger cords from the line to each flag's top corners.
    ctx.strokeStyle = '#91764e';
    ctx.lineWidth = 1.8;
    for (const hx of [left + 7, left + f.w - 7]) {
      ctx.beginPath();
      ctx.moveTo(hx, rp.y);
      ctx.lineTo(hx, top + 3);
      ctx.stroke();
    }
    ctx.save();
    ctx.translate(left, top);
    drawFlagDesign(ctx, f.kind, f.w, f.h, t, i * 1.45, true);
    ctx.restore();
    // Brass hanging eyelets on the hoist.
    for (const hx of [left + 7, left + f.w - 7]) {
      ctx.beginPath();
      ctx.arc(hx, top + 3, 2.3, 0, TAU);
      ctx.fillStyle = rgba(C.ink, 0.65);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(hx, top + 3, 2.1, 0, TAU);
      ctx.strokeStyle = C.brassBright;
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
  });
  ctx.restore();
}

export function drawItemIcon(ctx, id, x, y, size) {
  const s = size / 64;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  if (id === 'cassette') {
    // Soft shadow.
    ctx.save();
    ctx.translate(1.5, 2);
    fillRR(ctx, -28, -19, 56, 38, 5, rgba(C.ink, 0.42));
    ctx.restore();
    let g = ctx.createLinearGradient(0, -19, 0, 19);
    g.addColorStop(0, '#3f4d53');
    g.addColorStop(0.35, '#222d32');
    g.addColorStop(1, '#0d1519');
    fillRR(ctx, -28, -19, 56, 38, 5, g, rgba(C.ink, 0.9), 1.8);
    // Cream label stripe.
    g = ctx.createLinearGradient(0, -15, 0, 0);
    g.addColorStop(0, '#f5ead0');
    g.addColorStop(1, '#cbb98f');
    fillRR(ctx, -22, -15, 44, 15, 2, g, rgba(C.ink, 0.5), 1);
    line(ctx, -18, -10, 15, -10, rgba(C.red, 0.85), 2.2);
    line(ctx, -18, -5.8, 8, -5.8, rgba(C.tealDeep, 0.7), 1.4);
    line(ctx, 18, -13.5, 18, -2, rgba(C.ink, 0.35), 1);
    // Tape window and reels.
    fillRR(ctx, -16, 3, 32, 11, 3, '#0a1216', rgba(C.fog, 0.25), 1);
    for (const rx of [-8.5, 8.5]) {
      ctx.beginPath();
      ctx.arc(rx, 8.5, 4.7, 0, TAU);
      ctx.fillStyle = '#d9c9a3';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(rx, 8.5, 2, 0, TAU);
      ctx.fillStyle = '#2a2a2a';
      ctx.fill();
      for (let k = 0; k < 6; k += 1) {
        const a = (k / 6) * TAU;
        line(ctx, rx + Math.cos(a) * 2.4, 8.5 + Math.sin(a) * 2.4, rx + Math.cos(a) * 4.3, 8.5 + Math.sin(a) * 4.3, '#6f5d3e', 0.9);
      }
    }
    // Head opening and corner screws.
    ctx.beginPath();
    ctx.moveTo(-12, 19);
    ctx.lineTo(-9, 14.5);
    ctx.lineTo(9, 14.5);
    ctx.lineTo(12, 19);
    ctx.closePath();
    ctx.fillStyle = '#060b0e';
    ctx.fill();
    ctx.strokeStyle = rgba(C.fog, 0.2);
    ctx.lineWidth = 0.9;
    ctx.stroke();
    for (const [sx, sy] of [[-23, -16], [23, -16], [-23, 14], [23, 14]]) bolt(ctx, sx, sy, 1.5, '#5b6a6f', '#aeb9b8');
    line(ctx, -25, -16.5, -8, -16.5, rgba(C.bone, 0.3), 1.2);
  } else if (id === 'key') {
    ctx.save();
    ctx.rotate(-0.52);
    ctx.save();
    ctx.translate(1.5, 2.2);
    ctx.beginPath();
    ctx.arc(-15, 0, 11.5, 0, TAU);
    ctx.fillStyle = rgba(C.ink, 0.4);
    ctx.fill();
    fillRR(ctx, -6, -2.8, 32, 5.6, 2, rgba(C.ink, 0.4));
    fillRR(ctx, 11, 0, 5, 10, 1, rgba(C.ink, 0.4));
    fillRR(ctx, 19, 0, 5, 8, 1, rgba(C.ink, 0.4));
    ctx.restore();
    // Bow (ring).
    let g = brass(ctx, -26, -12, -2, 12);
    ctx.beginPath();
    ctx.arc(-15, 0, 11.2, 0, TAU);
    ctx.arc(-15, 0, 4.6, 0, TAU, true);
    ctx.fillStyle = g;
    ctx.fill('evenodd');
    ctx.strokeStyle = rgba(C.ink, 0.85);
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-15, 0, 8.2, Math.PI * 1.05, Math.PI * 1.55);
    ctx.strokeStyle = rgba(C.bone, 0.55);
    ctx.lineWidth = 1.5;
    ctx.stroke();
    // Shaft, collar and bit.
    g = ctx.createLinearGradient(0, -3.5, 0, 3.5);
    g.addColorStop(0, C.brassBright);
    g.addColorStop(0.45, C.brass);
    g.addColorStop(1, C.brassDark);
    fillRR(ctx, -6, -2.8, 32, 5.6, 2.2, g, rgba(C.ink, 0.85), 1.4);
    fillRR(ctx, -6.5, -4, 4.5, 8, 1.6, brassV(ctx, -4, 4), rgba(C.ink, 0.85), 1.2);
    g = ctx.createLinearGradient(0, 0, 0, 10);
    g.addColorStop(0, C.brass);
    g.addColorStop(0.5, C.brassBright);
    g.addColorStop(1, C.brassDark);
    ctx.beginPath();
    ctx.moveTo(10, 0);
    ctx.lineTo(26, 0);
    ctx.lineTo(26, 10.5);
    ctx.lineTo(21.5, 10.5);
    ctx.lineTo(21.5, 6.5);
    ctx.lineTo(18, 6.5);
    ctx.lineTo(18, 9);
    ctx.lineTo(13.5, 9);
    ctx.lineTo(13.5, 5.5);
    ctx.lineTo(10, 5.5);
    ctx.closePath();
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = rgba(C.ink, 0.85);
    ctx.lineWidth = 1.4;
    ctx.stroke();
    line(ctx, 0, -1.6, 24, -1.6, rgba(C.bone, 0.45), 1.1);
    ctx.restore();
  } else if (id === 'fuse') {
    ctx.save();
    ctx.translate(0, 2);
    fillRR(ctx, -27, -6, 54, 13, 5, rgba(C.ink, 0.38));
    ctx.restore();
    // Glass tube.
    let g = ctx.createLinearGradient(0, -8, 0, 8);
    g.addColorStop(0, rgba(C.bone, 0.48));
    g.addColorStop(0.28, rgba(C.fog, 0.2));
    g.addColorStop(0.62, rgba(C.tealDeep, 0.5));
    g.addColorStop(1, rgba(C.fog, 0.28));
    fillRR(ctx, -21, -7.5, 42, 15, 6, g, rgba(C.bone, 0.68), 1.4);
    // Amber inner glow and filament.
    g = ctx.createLinearGradient(-18, 0, 18, 0);
    g.addColorStop(0, rgba(C.amber, 0));
    g.addColorStop(0.5, rgba(C.amberGlow, 0.42));
    g.addColorStop(1, rgba(C.amber, 0));
    ctx.fillStyle = g;
    ctx.fillRect(-20, -4.5, 40, 9);
    ctx.beginPath();
    ctx.moveTo(-20, 0);
    for (let i = 0; i <= 8; i += 1) {
      const fx = -18 + i * 4.5;
      ctx.lineTo(fx, (i % 2 === 0 ? -1 : 1) * 3.1);
    }
    ctx.lineTo(20, 0);
    ctx.strokeStyle = rgba(C.amberGlow, 0.9);
    ctx.lineWidth = 1.3;
    ctx.stroke();
    line(ctx, -17, 1, -19, 1, C.brassDark, 2.4);
    line(ctx, 17, 1, 19, 1, C.brassDark, 2.4);
    line(ctx, -16, -4.3, 13, -4.3, rgba(C.bone, 0.6), 1.4);
    // Metal end caps.
    g = ctx.createLinearGradient(0, -9, 0, 9);
    g.addColorStop(0, '#f0e2bd');
    g.addColorStop(0.32, C.brassBright);
    g.addColorStop(0.68, C.brass);
    g.addColorStop(1, C.brassDark);
    fillRR(ctx, -28, -8.5, 9.5, 17, 3, g, rgba(C.ink, 0.85), 1.5);
    fillRR(ctx, 18.5, -8.5, 9.5, 17, 3, g, rgba(C.ink, 0.85), 1.5);
    for (const cx of [-23.2, 23.2]) {
      line(ctx, cx, -7.4, cx, 7.4, rgba(C.ink, 0.35), 1);
      line(ctx, cx - 1.8, -5.8, cx - 1.8, 5.8, rgba(C.bone, 0.35), 1);
    }
  }
  ctx.restore();
}

function drawChart(ctx) {
  const { x, y, w, h } = ROOM.chart;
  ctx.save();
  ctx.shadowColor = rgba(C.ink, 0.55);
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 5;
  const g = ctx.createLinearGradient(x, y, x + w * 0.4, y + h);
  g.addColorStop(0, '#f0e4c4');
  g.addColorStop(0.45, '#e0d0aa');
  g.addColorStop(1, '#bda77d');
  fillRR(ctx, x + 2, y + 3, w - 4, h - 4, 2, g);
  ctx.restore();
  fillRR(ctx, x + 2, y + 3, w - 4, h - 4, 2, null, rgba(C.ink, 0.82), 1.8);
  ctx.strokeStyle = rgba(C.brassDark, 0.5);
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 9, y + 9, w - 18, h - 18);

  // Fold creases, foxing and damp along the lower edge.
  line(ctx, x + w * 0.5, y + 6, x + w * 0.5 + 1.5, y + h - 6, rgba(C.ink, 0.1), 1.2);
  line(ctx, x + 8, y + h * 0.56, x + w - 8, y + h * 0.56 - 1, rgba(C.ink, 0.09), 1.2);
  const dg = ctx.createLinearGradient(0, y + h - 34, 0, y + h - 3);
  dg.addColorStop(0, rgba(C.brassDark, 0));
  dg.addColorStop(1, rgba(C.brassDark, 0.26));
  ctx.fillStyle = dg;
  ctx.fillRect(x + 4, y + h - 34, w - 8, 31);
  ctx.fillStyle = rgba(C.ember, 0.09);
  ctx.beginPath();
  ctx.ellipse(x + w - 36, y + 30, 18, 11, 0.3, 0, TAU);
  ctx.fill();

  // Brass tacks.
  bolt(ctx, x + 14, y + 15, 3.3);
  bolt(ctx, x + w - 14, y + 15, 3.3);
  bolt(ctx, x + 14, y + h - 14, 3.3);
  bolt(ctx, x + w - 14, y + h - 14, 3.3);

  ctx.fillStyle = rgba(C.ink, 0.12);
  spacedText(ctx, 'SIGNAL CHART', x + w / 2 + 0.8, y + 31.8, 1.1);
  ctx.font = '700 13px Georgia, serif';
  ctx.fillStyle = rgba(C.ink, 0.9);
  spacedText(ctx, 'SIGNAL CHART', x + w / 2, y + 31, 1.1);
  line(ctx, x + 24, y + 37, x + w - 24, y + 37, rgba(C.ink, 0.6), 1.4);
  line(ctx, x + 44, y + 40, x + w - 44, y + 40, rgba(C.ink, 0.28), 1);

  const kinds = ['pennant', 'cross', 'stripe', 'diamond'];
  const digits = ['4', '1', '9', '2'];
  const centers = [y + 54, y + 75.5, y + 97, y + 118.5];
  for (let i = 0; i < 4; i += 1) {
    const cy = centers[i];
    const gx = x + 28;
    const gw = 18;
    const gh = 22;
    ctx.save();
    ctx.translate(gx, cy - gh / 2);
    drawFlagDesign(ctx, kinds[i], gw, gh, 0, 0, false);
    ctx.restore();
    // Dotted leader and worn stencil digit.
    ctx.save();
    ctx.setLineDash([1.5, 4]);
    line(ctx, gx + gw + 14, cy + 1, x + w - 48, cy + 1, rgba(C.ink, 0.38), 1.3);
    ctx.restore();
    ctx.font = '800 19px "Courier New", Courier, monospace';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = rgba(C.bone, 0.5);
    ctx.fillText(digits[i], x + w - 26.5, cy + 2);
    ctx.fillStyle = rgba(C.ink, 0.86);
    ctx.fillText(digits[i], x + w - 28, cy + 1);
    if (i < 3) line(ctx, x + 26, cy + 11.2, x + w - 26, cy + 11.2, rgba(C.ink, 0.13), 1);
  }

  // Small compass rose ornament.
  const cx = x + w / 2;
  const cy = y + h - 20;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.beginPath();
  ctx.arc(0, 0, 9.5, 0, TAU);
  ctx.strokeStyle = rgba(C.ink, 0.55);
  ctx.lineWidth = 1.1;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 6.6, 0, TAU);
  ctx.strokeStyle = rgba(C.ink, 0.25);
  ctx.lineWidth = 0.8;
  ctx.stroke();
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * TAU - Math.PI / 2;
    const long = i % 2 === 0;
    const len = long ? 8.2 : 4.5;
    const side = long ? 1.8 : 1.1;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * len, Math.sin(a) * len);
    ctx.lineTo(Math.cos(a + Math.PI / 2) * side, Math.sin(a + Math.PI / 2) * side);
    ctx.lineTo(Math.cos(a - Math.PI / 2) * side, Math.sin(a - Math.PI / 2) * side);
    ctx.closePath();
    ctx.fillStyle = i % 4 === 0 ? rgba(C.red, 0.82) : rgba(C.ink, 0.76);
    ctx.fill();
  }
  ctx.beginPath();
  ctx.arc(0, 0, 1.6, 0, TAU);
  ctx.fillStyle = rgba(C.bone, 0.8);
  ctx.fill();
  ctx.restore();

  ctx.font = 'italic 7.5px Georgia, serif';
  ctx.fillStyle = rgba(C.ink, 0.5);
  ctx.textAlign = 'left';
  ctx.fillText('hoist first', x + 24, y + h - 15);
  ctx.textAlign = 'right';
  ctx.fillText('read below', x + w - 24, y + h - 15);
  ctx.restore();
}

function drawTides(ctx, t) {
  const { x, y, w, h } = ROOM.tides;
  ctx.save();
  ctx.shadowColor = rgba(C.ink, 0.55);
  ctx.shadowBlur = 11;
  ctx.shadowOffsetY = 5;
  const g = ctx.createLinearGradient(x, y, x + w * 0.25, y + h);
  g.addColorStop(0, '#f4ead0');
  g.addColorStop(0.5, '#e5d7b7');
  g.addColorStop(1, '#c8b48d');
  fillRR(ctx, x + 1, y + 2, w - 2, h - 2, 2, g);
  ctx.restore();
  fillRR(ctx, x + 1, y + 2, w - 2, h - 2, 2, null, rgba(C.ink, 0.82), 1.8);
  ctx.strokeStyle = rgba(C.brassDark, 0.48);
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 7, y + 7, w - 14, h - 14);
  line(ctx, x + w * 0.5 + 2, y + 8, x + w * 0.5, y + h - 8, rgba(C.ink, 0.07), 1.4);

  // Header.
  ctx.font = '700 9.5px Georgia, serif';
  ctx.fillStyle = rgba(C.tealDeep, 0.94);
  spacedText(ctx, 'SABLE POINT TIDES', x + w / 2, y + 20, 0.55);
  line(ctx, x + 16, y + 24.5, x + w - 16, y + 24.5, rgba(C.tealDeep, 0.6), 1.4);
  line(ctx, x + 28, y + 27.5, x + w - 28, y + 27.5, rgba(C.tealDeep, 0.25), 1);

  const rows = [['MON', '03:17'], ['TUE', '04:15'], ['WED', '05:26'], ['THU', '06:08']];
  const baseY = [y + 41, y + 62.5, y + 84, y + 105.5];
  for (let i = 0; i < rows.length; i += 1) {
    const by = baseY[i];
    text(ctx, rows[i][0], x + 17, by, '700 11px "Courier New", Courier, monospace', rgba(i === 1 ? C.red : C.tealDeep, 0.92));
    ctx.save();
    ctx.setLineDash([1, 3.5]);
    line(ctx, x + 49, by - 3, x + 96, by - 3, rgba(C.ink, 0.25), 1.2);
    ctx.restore();
    text(ctx, rows[i][1], x + w - 17, by, '700 12.5px "Courier New", Courier, monospace', rgba(C.ink, 0.9), 'right');
  }

  // Red wax-pencil ring around Tuesday's 04:15.
  ctx.save();
  ctx.translate(x + w / 2, y + 56.4);
  ctx.rotate(-0.025);
  ctx.beginPath();
  ctx.ellipse(0, 0, 64.5, 10.4, 0, 0, TAU);
  ctx.fillStyle = rgba(C.red, 0.07);
  ctx.fill();
  ctx.strokeStyle = rgba(C.red, 0.88);
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(0.8, 0.5, 65.6, 11.2, 0.015, Math.PI * 0.96, Math.PI * 2.04);
  ctx.strokeStyle = rgba(C.red, 0.52);
  ctx.lineWidth = 1.1;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-58, -6.5);
  ctx.lineTo(-49, -8.8);
  ctx.strokeStyle = rgba(C.red, 0.65);
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.restore();

  // Handwritten note at the bottom.
  ctx.save();
  ctx.translate(x + w - 19, y + 131.5);
  ctx.rotate(-0.045);
  ctx.font = 'italic 700 10px Georgia, serif';
  ctx.fillStyle = rgba(C.red, 0.92);
  ctx.textAlign = 'right';
  ctx.fillText('stopped here', 0, 0);
  ctx.beginPath();
  ctx.moveTo(-73, 2.6);
  ctx.quadraticCurveTo(-38, 0.2, -2, 2.2);
  ctx.strokeStyle = rgba(C.red, 0.58);
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();

  // Strips of tape holding the card to the bulkhead.
  for (const [tx, rot] of [[x + 24, -0.3], [x + w - 24, 0.26]]) {
    ctx.save();
    ctx.translate(tx, y + 4);
    ctx.rotate(rot);
    ctx.fillStyle = rgba(C.fog, 0.34);
    ctx.fillRect(-15, -5, 30, 10);
    line(ctx, -13, -3.5, 13, -3.5, rgba(C.bone, 0.35), 1);
    line(ctx, -13, 4, 13, 4, rgba(C.ink, 0.16), 1);
    ctx.restore();
  }
  ctx.restore();
}

function drawClock(ctx, state, t) {
  const { cx, cy, r } = ROOM.clock;
  const unlocked = Boolean(state && state.clockUnlocked);

  // Wall bracket and drop shadow.
  fillRR(ctx, cx - 12, cy - r - 22, 24, 18, 4, brassV(ctx, cy - r - 22, cy - r - 4), rgba(C.ink, 0.82), 1.6);
  bolt(ctx, cx, cy - r - 13, 2.6);
  ctx.beginPath();
  ctx.arc(cx + 3, cy + 5, r + 5, 0, TAU);
  ctx.fillStyle = rgba(C.ink, 0.38);
  ctx.fill();

  // Brass rim.
  const rim = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
  rim.addColorStop(0, '#f2d38c');
  rim.addColorStop(0.25, C.brassBright);
  rim.addColorStop(0.55, C.brass);
  rim.addColorStop(0.8, C.brassDark);
  rim.addColorStop(1, '#3a2914');
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, TAU);
  ctx.fillStyle = rim;
  ctx.fill();
  ctx.strokeStyle = rgba(C.ink, 0.86);
  ctx.lineWidth = 2.2;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, r - 3.2, 0, TAU);
  ctx.strokeStyle = rgba(C.bone, 0.3);
  ctx.lineWidth = 1.1;
  ctx.stroke();

  // Face dial.
  const fr = r - 10;
  const fg = ctx.createRadialGradient(cx - 14, cy - 16, 4, cx, cy, fr);
  fg.addColorStop(0, '#f4ecd6');
  fg.addColorStop(0.55, '#e2d6b8');
  fg.addColorStop(0.86, '#bfae88');
  fg.addColorStop(1, '#8d7b58');
  ctx.beginPath();
  ctx.arc(cx, cy, fr, 0, TAU);
  ctx.fillStyle = fg;
  ctx.fill();
  ctx.strokeStyle = rgba(C.ink, 0.75);
  ctx.lineWidth = 2;
  ctx.stroke();

  // Tick marks and numerals.
  ctx.save();
  ctx.translate(cx, cy);
  for (let i = 0; i < 60; i += 1) {
    const a = (i / 60) * TAU - Math.PI / 2;
    const big = i % 5 === 0;
    const r1 = fr - (big ? 7 : 3.6);
    const r2 = fr - 1.6;
    line(ctx, Math.cos(a) * r1, Math.sin(a) * r1, Math.cos(a) * r2, Math.sin(a) * r2, big ? rgba(C.ink, 0.85) : rgba(C.ink, 0.35), big ? 1.6 : 0.8);
  }
  ctx.font = '700 11px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let n = 1; n <= 12; n += 1) {
    const a = (n / 12) * TAU - Math.PI / 2;
    const nr = fr - 15.5;
    ctx.fillStyle = rgba(C.ink, 0.88);
    ctx.fillText(String(n), Math.cos(a) * nr, Math.sin(a) * nr + 0.5);
  }
  // Small pendulum window at the bottom of the face.
  fillRR(ctx, -15, 23, 30, 17, 5, '#0a1418', C.brass, 1.6);
  const swing = Math.sin(t * 2.1) * 0.2 + (unlocked ? 0 : 0);
  ctx.save();
  ctx.translate(0, 25);
  ctx.rotate(swing);
  line(ctx, 0, 0, 0, 9, C.brass, 1.4);
  ctx.beginPath();
  ctx.arc(0, 10, 3.2, 0, TAU);
  ctx.fillStyle = C.brassBright;
  ctx.fill();
  ctx.strokeStyle = rgba(C.ink, 0.7);
  ctx.lineWidth = 0.8;
  ctx.stroke();
  ctx.restore();
  line(ctx, -13, 24.5, 13, 24.5, rgba(C.bone, 0.25), 1);
  ctx.restore();

  // Clock hands at 4:15. Hour hand just past 4, minute hand on 3.
  const hourA = ((4 + 15 / 60) / 12) * TAU - Math.PI / 2;
  const minA = (15 / 60) * TAU - Math.PI / 2;
  const hand = (a, len, w, col, tail = 0) => {
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * -tail, cy + Math.sin(a) * -tail);
    ctx.lineTo(cx + Math.cos(a + Math.PI / 2) * w, cy + Math.sin(a + Math.PI / 2) * w);
    ctx.lineTo(cx + Math.cos(a) * len, cy + Math.sin(a) * len);
    ctx.lineTo(cx + Math.cos(a - Math.PI / 2) * w, cy + Math.sin(a - Math.PI / 2) * w);
    ctx.closePath();
    ctx.fillStyle = col;
    ctx.fill();
    ctx.strokeStyle = rgba(C.ink, 0.65);
    ctx.lineWidth = 0.9;
    ctx.stroke();
  };
  ctx.save();
  ctx.translate(1.5, 2.2);
  ctx.globalAlpha = 0.25;
  hand(hourA, 25, 3.2, C.ink);
  hand(minA, 37, 2.4, C.ink);
  ctx.restore();
  hand(hourA, 25, 3.2, '#1a252b', 5);
  hand(minA, 37, 2.4, '#1a252b', 7);
  bolt(ctx, cx, cy, 4.4);

  // Tiny keyhole under the glass at 6 o'clock.
  fillRR(ctx, cx - 4.5, cy + 44, 9, 12, 3, C.brassDark, rgba(C.ink, 0.8), 1);
  ctx.beginPath();
  ctx.arc(cx, cy + 48, 2, 0, TAU);
  ctx.fillStyle = C.ink;
  ctx.fill();
  ctx.fillRect(cx - 0.9, cy + 48.5, 1.8, 5);
  ctx.beginPath();
  ctx.arc(cx, cy + 48, 2.6, Math.PI * 0.1, Math.PI * 0.9);
  ctx.strokeStyle = rgba(C.bone, 0.22);
  ctx.lineWidth = 0.8;
  ctx.stroke();

  // Exterior case screws and rim highlight.
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * TAU + 0.39;
    bolt(ctx, cx + Math.cos(a) * (r - 4), cy + Math.sin(a) * (r - 4), 2.1, C.brassDark, C.brassBright);
  }
  ctx.beginPath();
  ctx.arc(cx, cy, r - 1.5, Math.PI * 1.08, Math.PI * 1.45);
  ctx.strokeStyle = rgba(C.bone, 0.52);
  ctx.lineWidth = 2;
  ctx.stroke();

  if (!unlocked) {
    // Glass over the face with a diagonal glint.
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, fr, 0, TAU);
    ctx.clip();
    const gl = ctx.createLinearGradient(cx - fr, cy - fr, cx + fr, cy + fr);
    gl.addColorStop(0, rgba(C.bone, 0.26));
    gl.addColorStop(0.26, rgba(C.bone, 0.05));
    gl.addColorStop(0.5, rgba(C.fog, 0));
    gl.addColorStop(1, rgba(C.fog, 0.14));
    ctx.fillStyle = gl;
    ctx.fillRect(cx - fr, cy - fr, fr * 2, fr * 2);
    ctx.beginPath();
    ctx.moveTo(cx - 42, cy - 18);
    ctx.lineTo(cx - 18, cy - 44);
    ctx.lineTo(cx - 7, cy - 44);
    ctx.lineTo(cx - 42, cy - 5);
    ctx.closePath();
    ctx.fillStyle = rgba(C.bone, 0.24);
    ctx.fill();
    ctx.restore();
    // Glass door hinge on the right.
    fillRR(ctx, cx + r - 8, cy - 16, 8, 32, 3, brassV(ctx, cy - 16, cy + 16), rgba(C.ink, 0.82), 1.2);
    bolt(ctx, cx + r - 4, cy - 10, 1.6);
    bolt(ctx, cx + r - 4, cy + 10, 1.6);
  } else {
    // The glass door is ajar, swung out to the right on its hinge.
    ctx.save();
    ctx.translate(cx + r - 5, cy);
    ctx.rotate(0.18);
    const dg = ctx.createLinearGradient(0, -fr, 26, fr);
    dg.addColorStop(0, rgba(C.fog, 0.3));
    dg.addColorStop(0.4, rgba(C.fog, 0.08));
    dg.addColorStop(1, rgba(C.bone, 0.22));
    ctx.beginPath();
    ctx.ellipse(11, 0, 12, fr - 1, 0, 0, TAU);
    ctx.fillStyle = dg;
    ctx.fill();
    ctx.strokeStyle = rgba(C.brass, 0.95);
    ctx.lineWidth = 2.2;
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(11, 0, 9.2, fr - 6, 0, Math.PI * 1.08, Math.PI * 1.42);
    ctx.strokeStyle = rgba(C.bone, 0.42);
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.restore();
    fillRR(ctx, cx + r - 6, cy - 16, 8, 32, 3, brassV(ctx, cy - 16, cy + 16), rgba(C.ink, 0.82), 1.2);
    // Paper tag dangling from a string at the keyhole.
    ctx.save();
    ctx.translate(cx + 2, cy + 55);
    ctx.rotate(0.06 + Math.sin(t * 1.4) * 0.025);
    line(ctx, 0, -8, 0, 6, '#bda77d', 1.3);
    ctx.beginPath();
    ctx.arc(0, 6, 2, 0, TAU);
    ctx.fillStyle = rgba(C.ink, 0.75);
    ctx.fill();
    ctx.shadowColor = rgba(C.ink, 0.5);
    ctx.shadowBlur = 7;
    ctx.shadowOffsetY = 3;
    const tg = ctx.createLinearGradient(0, 6, 0, 54);
    tg.addColorStop(0, '#f5ead0');
    tg.addColorStop(1, '#cbb98f');
    ctx.beginPath();
    ctx.moveTo(-8, 8);
    ctx.lineTo(8, 8);
    ctx.lineTo(25, 28);
    ctx.lineTo(8, 52);
    ctx.lineTo(-8, 52);
    ctx.lineTo(-25, 28);
    ctx.closePath();
    ctx.fillStyle = tg;
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = rgba(C.ink, 0.78);
    ctx.lineWidth = 1.3;
    ctx.stroke();
    ctx.font = 'italic 700 6.5px Georgia, serif';
    ctx.fillStyle = rgba(C.ink, 0.86);
    ctx.textAlign = 'center';
    ctx.fillText('When the tide stops,', 0, 24);
    ctx.fillText('the safe keeps', 0, 33);
    ctx.fillText('the hour.', 0, 42);
    ctx.restore();
  }
}

function drawRadioFace(ctx, state, t) {
  const { x, y, w, h } = ROOM.radio;
  const powered = Boolean(state && state.fuseInstalled);
  const hasTape = Boolean(state && state.tapeInserted);
  const heard = Boolean(state && state.radioHeard);

  // Inset metal/wood fascia.
  let g = ctx.createLinearGradient(x + 6, y + 6, x + w - 6, y + h - 6);
  g.addColorStop(0, '#2c3a3e');
  g.addColorStop(0.32, '#18262b');
  g.addColorStop(0.72, '#0e191e');
  g.addColorStop(1, '#060d11');
  fillRR(ctx, x + 6, y + 6, w - 12, h - 12, 5, g, rgba(C.ink, 0.9), 1.8);
  fillRR(ctx, x + 9, y + 9, w - 18, h - 18, 3, null, rgba(C.fog, 0.14), 1);
  line(ctx, x + 14, y + 8, x + w - 14, y + 8, rgba(C.bone, 0.16), 1);
  for (const [bx, by] of [[x + 13, y + 13], [x + w - 13, y + 13], [x + 13, y + h - 13], [x + w - 13, y + h - 13]]) {
    bolt(ctx, bx, by, 1.9, '#52646a', '#a9b8b8');
  }

  // Woven speaker grille on the left.
  const gx = x + 12;
  const gy = y + 12;
  const gw = 74;
  const gh = h - 24;
  fillRR(ctx, gx, gy, gw, gh, 4, '#0a1013', rgba(C.brass, 0.55), 1.6);
  ctx.save();
  rr(ctx, gx + 3, gy + 3, gw - 6, gh - 6, 3);
  ctx.clip();
  const wg = ctx.createLinearGradient(gx, gy, gx + gw, gy + gh);
  wg.addColorStop(0, '#4c3a28');
  wg.addColorStop(0.5, '#2b2018');
  wg.addColorStop(1, '#17110e');
  ctx.fillStyle = wg;
  ctx.fillRect(gx, gy, gw, gh);
  ctx.lineWidth = 1;
  for (let i = -gh; i < gw + gh; i += 5) {
    line(ctx, gx + i, gy, gx + i + gh, gy + gh, rgba(C.brass, 0.26), 1.2);
    line(ctx, gx + i + gh, gy, gx + i, gy + gh, rgba(C.ink, 0.55), 1.2);
  }
  for (let yy = gy + 7; yy < gy + gh; yy += 10) {
    line(ctx, gx, yy, gx + gw, yy, rgba(C.ink, 0.26), 1);
  }
  const sp = ctx.createRadialGradient(gx + gw / 2, gy + gh / 2, 3, gx + gw / 2, gy + gh / 2, gw * 0.62);
  sp.addColorStop(0, rgba(C.amberGlow, powered ? 0.12 : 0.03));
  sp.addColorStop(0.45, rgba(C.ink, 0.1));
  sp.addColorStop(1, rgba(C.ink, 0.5));
  ctx.fillStyle = sp;
  ctx.fillRect(gx, gy, gw, gh);
  ctx.restore();
  fillRR(ctx, gx, gy, gw, gh, 4, null, rgba(C.ink, 0.85), 1.8);
  rr(ctx, gx + 2, gy + 2, gw - 4, gh - 4, 3);
  ctx.strokeStyle = rgba(C.fog, 0.13);
  ctx.lineWidth = 1;
  ctx.stroke();

  // Tuning dial glass.
  const dx = x + 96;
  const dy = y + 11;
  const dw = 94;
  const dh = 32;
  fillRR(ctx, dx, dy, dw, dh, 4, '#0a171a', rgba(C.brass, 0.75), 1.6);
  let tg = ctx.createLinearGradient(0, dy + 2, 0, dy + dh - 2);
  tg.addColorStop(0, '#162c2d');
  tg.addColorStop(0.55, '#203c3a');
  tg.addColorStop(1, '#0f2022');
  fillRR(ctx, dx + 2.5, dy + 2.5, dw - 5, dh - 5, 2.5, tg);
  const dCx = dx + dw / 2;
  const dBy = dy + dh - 5;
  ctx.save();
  rr(ctx, dx + 2.5, dy + 2.5, dw - 5, dh - 5, 2.5);
  ctx.clip();
  // Amber scale markings along an arc.
  for (let i = 0; i <= 16; i += 1) {
    const a = -Math.PI * 0.82 + (i / 16) * Math.PI * 0.64;
    const major = i % 4 === 0;
    const r1 = 30;
    const r2 = major ? 25.5 : 27.5;
    line(ctx, dCx + Math.cos(a) * r1, dBy + Math.sin(a) * r1, dCx + Math.cos(a) * r2, dBy + Math.sin(a) * r2, rgba(C.amberGlow, powered ? 0.9 : 0.55), major ? 1.5 : 1);
  }
  ctx.font = '600 5.5px Georgia, serif';
  ctx.fillStyle = rgba(C.amber, 0.75);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const [lab, yy] of [['LW', dy + 10], ['BC', dy + 15.5], ['SW', dy + 21]]) {
    ctx.fillText(lab, dx + 16 + (yy - dy) * 0.8, yy);
  }
  // Needle sweeps when powered.
  const wobble = powered ? Math.sin(t * 1.9) * 0.05 + Math.sin(t * 4.3) * 0.02 : 0;
  const target = heard ? -0.55 : powered ? 0.34 : 0.78;
  const na = -Math.PI / 2 + target + wobble;
  const nx = dCx + Math.cos(na) * 28;
  const ny = dBy + Math.sin(na) * 28;
  line(ctx, dCx, dBy, nx, ny, rgba(C.ink, 0.45), 3);
  line(ctx, dCx, dBy, nx, ny, heard ? C.good : C.amberGlow, 1.5);
  ctx.beginPath();
  ctx.arc(dCx, dBy, 3.2, 0, TAU);
  ctx.fillStyle = C.brass;
  ctx.fill();
  ctx.strokeStyle = rgba(C.ink, 0.8);
  ctx.lineWidth = 0.9;
  ctx.stroke();
  // Glass reflection.
  const gl = ctx.createLinearGradient(dx, dy, dx + dw, dy + dh);
  gl.addColorStop(0, rgba(C.bone, 0.2));
  gl.addColorStop(0.35, rgba(C.bone, 0.02));
  gl.addColorStop(0.7, rgba(C.fog, 0));
  gl.addColorStop(1, rgba(C.fog, 0.13));
  ctx.fillStyle = gl;
  ctx.fillRect(dx, dy, dw, dh);
  ctx.beginPath();
  ctx.moveTo(dx + 10, dy + 2);
  ctx.lineTo(dx + 26, dy + 2);
  ctx.lineTo(dx + 13, dy + dh - 2);
  ctx.lineTo(dx - 3, dy + dh - 2);
  ctx.closePath();
  ctx.fillStyle = rgba(C.bone, 0.1);
  ctx.fill();
  ctx.restore();

  // Pilot lamp: dark glass until the fuse is installed, then warm glow.
  const plx = x + 101;
  const ply = y + 57;
  ctx.beginPath();
  ctx.arc(plx, ply, 8.2, 0, TAU);
  ctx.fillStyle = brass(ctx, plx - 8, ply - 8, plx + 8, ply + 8);
  ctx.fill();
  ctx.strokeStyle = rgba(C.ink, 0.85);
  ctx.lineWidth = 1.4;
  ctx.stroke();
  const pulse = 0.86 + 0.14 * Math.sin(t * 5.3 + Math.sin(t * 1.7));
  if (powered) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const pg = ctx.createRadialGradient(plx, ply, 1, plx, ply, 22);
    pg.addColorStop(0, rgba(C.amberGlow, 0.55 * pulse));
    pg.addColorStop(0.4, rgba(C.amber, 0.24 * pulse));
    pg.addColorStop(1, rgba(C.amber, 0));
    ctx.fillStyle = pg;
    ctx.beginPath();
    ctx.arc(plx, ply, 22, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
  const lg = ctx.createRadialGradient(plx - 1.5, ply - 2, 0.5, plx, ply, 5.2);
  if (powered) {
    lg.addColorStop(0, '#fff8dc');
    lg.addColorStop(0.45, C.amberGlow);
    lg.addColorStop(1, C.ember);
  } else {
    lg.addColorStop(0, '#56615d');
    lg.addColorStop(0.5, '#263230');
    lg.addColorStop(1, '#0d1515');
  }
  ctx.beginPath();
  ctx.arc(plx, ply, 5.2, 0, TAU);
  ctx.fillStyle = lg;
  ctx.fill();
  ctx.strokeStyle = rgba(C.ink, 0.75);
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(plx - 1.6, ply - 1.8, 1.5, 0, TAU);
  ctx.fillStyle = rgba(C.bone, powered ? 0.85 : 0.35);
  ctx.fill();

  // Cassette slot and seated tape.
  const sx = x + 114;
  const sy = y + 44;
  const sw = 58;
  const sh = 25;
  fillRR(ctx, sx, sy, sw, sh, 3, '#03080b', rgba(C.ink, 0.9), 2);
  fillRR(ctx, sx - 2, sy - 2, sw + 4, sh + 4, 4, null, rgba(C.fog, 0.16), 1);
  if (hasTape) {
    let cg = ctx.createLinearGradient(0, sy + 2, 0, sy + sh - 2);
    cg.addColorStop(0, '#445157');
    cg.addColorStop(0.4, '#232d31');
    cg.addColorStop(1, '#10171a');
    fillRR(ctx, sx + 3, sy + 2.5, sw - 6, sh - 5, 3, cg, rgba(C.ink, 0.9), 1.2);
    let lab = ctx.createLinearGradient(0, sy + 4, 0, sy + 11);
    lab.addColorStop(0, '#f5ead0');
    lab.addColorStop(1, '#c9b78d');
    fillRR(ctx, sx + 8, sy + 4.5, sw - 16, 6.5, 1.2, lab);
    line(ctx, sx + 11, sy + 7.2, sx + 36, sy + 7.2, rgba(C.red, 0.85), 1.4);
    fillRR(ctx, sx + 11, sy + 13, sw - 22, 8, 2, '#091115', rgba(C.fog, 0.25), 0.8);
    for (const rx of [sx + 20.5, sx + sw - 20.5]) {
      ctx.beginPath();
      ctx.arc(rx, sy + 17, 2.8, 0, TAU);
      ctx.fillStyle = '#d8c8a2';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(rx, sy + 17, 1.1, 0, TAU);
      ctx.fillStyle = '#252525';
      ctx.fill();
    }
    line(ctx, sx + 5, sy + 3.6, sx + sw - 20, sy + 3.6, rgba(C.bone, 0.26), 1);
  } else {
    line(ctx, sx + 4, sy + sh - 4, sx + sw - 4, sy + sh - 4, rgba(C.fog, 0.16), 1.2);
    text(ctx, 'TAPE', sx + sw / 2, sy + 13, '600 6px Georgia, serif', rgba(C.fogDim, 0.7), 'center');
    line(ctx, sx + 6, sy + 16.5, sx + sw - 6, sy + 16.5, rgba(C.fogDim, 0.32), 1);
  }

  // Fuse socket below the cassette slot.
  const fx = x + 117;
  const fy = y + 72.5;
  fillRR(ctx, fx, fy, 38, 11, 3, '#0b0f11', rgba(C.brassDark, 0.85), 1.2);
  fillRR(ctx, fx + 2, fy + 2, 6, 7, 1.5, C.brassDark);
  fillRR(ctx, fx + 30, fy + 2, 6, 7, 1.5, C.brassDark);
  if (powered) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const fg2 = ctx.createRadialGradient(fx + 19, fy + 5.5, 1, fx + 19, fy + 5.5, 23);
    fg2.addColorStop(0, rgba(C.amberGlow, 0.42 * pulse));
    fg2.addColorStop(0.5, rgba(C.amber, 0.16 * pulse));
    fg2.addColorStop(1, rgba(C.amber, 0));
    ctx.fillStyle = fg2;
    ctx.beginPath();
    ctx.arc(fx + 19, fy + 5.5, 23, 0, TAU);
    ctx.fill();
    ctx.restore();
    let fgl = ctx.createLinearGradient(0, fy + 2, 0, fy + 9);
    fgl.addColorStop(0, '#fff6d0');
    fgl.addColorStop(0.5, C.amberGlow);
    fgl.addColorStop(1, C.ember);
    fillRR(ctx, fx + 7, fy + 2.2, 24, 6.6, 3, fgl, rgba(C.ink, 0.65), 1);
    line(ctx, fx + 10, fy + 4.2, fx + 28, fy + 4.2, rgba(C.bone, 0.65), 1);
  } else {
    fillRR(ctx, fx + 7, fy + 2.2, 24, 6.6, 3, rgba(C.fog, 0.1), rgba(C.fog, 0.25), 1);
    line(ctx, fx + 12, fy + 5.5, fx + 26, fy + 5.5, rgba(C.fogDim, 0.4), 0.9);
  }

  // Brass tuning knob with pointer.
  const kx = x + 180;
  const ky = y + 54;
  ctx.beginPath();
  ctx.arc(kx + 1.2, ky + 2, 10.6, 0, TAU);
  ctx.fillStyle = rgba(C.ink, 0.5);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(kx, ky, 10.2, 0, TAU);
  ctx.fillStyle = brass(ctx, kx - 10, ky - 10, kx + 10, ky + 10);
  ctx.fill();
  ctx.strokeStyle = rgba(C.ink, 0.86);
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(kx, ky, 6.6, 0, TAU);
  ctx.strokeStyle = rgba(C.ink, 0.35);
  ctx.lineWidth = 1.1;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(kx, ky, 8.2, Math.PI * 1.05, Math.PI * 1.45);
  ctx.strokeStyle = rgba(C.bone, 0.45);
  ctx.lineWidth = 1.3;
  ctx.stroke();
  const ka = heard ? Math.PI * 0.8 : Math.PI * 0.15;
  line(ctx, kx, ky, kx + Math.cos(ka) * 7.5, ky + Math.sin(ka) * 7.5, rgba(C.ink, 0.85), 1.8);
  bolt(ctx, kx, ky, 2.2, C.brassDark, C.brassBright);

  // Volume knob, lower right.
  const vx = x + 180;
  const vy = y + 78;
  ctx.beginPath();
  ctx.arc(vx, vy, 7.6, 0, TAU);
  ctx.fillStyle = brass(ctx, vx - 7, vy - 7, vx + 7, vy + 7);
  ctx.fill();
  ctx.strokeStyle = rgba(C.ink, 0.86);
  ctx.lineWidth = 1.3;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(vx, vy, 5.2, Math.PI * 1.05, Math.PI * 1.45);
  ctx.strokeStyle = rgba(C.bone, 0.42);
  ctx.lineWidth = 1.1;
  ctx.stroke();
  line(ctx, vx, vy, vx + 3.4, vy + 4.6, rgba(C.ink, 0.85), 1.6);

  // Tiny stamped label between the controls.
  text(ctx, 'SABLE POINT RADIO', x + 101, y + 43, '600 5px Georgia, serif', rgba(C.brass, 0.75), 'center');
}

function drawKeypad(ctx, state, t) {
  const { x, y, w, h } = ROOM.keypadBox;
  const open = Boolean(state && state.drawerOpen);
  const entry = state && state.keypad && typeof state.keypad.entry === 'string' ? state.keypad.entry : '';
  const shown = (entry + '----').slice(0, 4);
  const lit = open || entry.length > 0;

  // Angled desk shadow.
  ctx.beginPath();
  ctx.moveTo(x + 5, y + h);
  ctx.lineTo(x + w + 4, y + h);
  ctx.lineTo(x + w - 2, y + h + 8);
  ctx.lineTo(x + 10, y + h + 8);
  ctx.closePath();
  ctx.fillStyle = rgba(C.ink, 0.5);
  ctx.fill();

  // Coiled cable trailing down toward the drawer.
  ctx.save();
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + 106, y + h - 2);
  ctx.bezierCurveTo(x + 112, y + h + 18, x + 86, y + h + 28, x + 92, y + h + 42);
  ctx.bezierCurveTo(x + 96, y + h + 54, x + 120, y + h + 48, x + 128, y + h + 62);
  ctx.strokeStyle = rgba(C.ink, 0.65);
  ctx.lineWidth = 5.4;
  ctx.stroke();
  ctx.strokeStyle = '#1d2b30';
  ctx.lineWidth = 3.2;
  ctx.stroke();
  ctx.setLineDash([2.2, 4.6]);
  ctx.strokeStyle = rgba(C.fog, 0.3);
  ctx.lineWidth = 2.4;
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // Box top lip (angled back edge).
  let g = ctx.createLinearGradient(x, y - 5, x + w, y + 12);
  g.addColorStop(0, '#5a6d72');
  g.addColorStop(0.45, '#2f444b');
  g.addColorStop(1, '#152329');
  ctx.beginPath();
  ctx.moveTo(x + 5, y);
  ctx.lineTo(x + 13, y - 5);
  ctx.lineTo(x + w - 3, y - 5);
  ctx.lineTo(x + w, y);
  ctx.closePath();
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = rgba(C.ink, 0.85);
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // Main body.
  g = ctx.createLinearGradient(x, y, x + w, y + h);
  g.addColorStop(0, '#4a5e64');
  g.addColorStop(0.28, '#2b3f47');
  g.addColorStop(0.62, '#1a2c33');
  g.addColorStop(1, '#0a151a');
  fillRR(ctx, x, y, w, h, 5, g, rgba(C.ink, 0.92), 2.2);
  fillRR(ctx, x + 3, y + 3, w - 6, h - 6, 3, null, rgba(C.fog, 0.18), 1.1);
  line(ctx, x + 7, y + 2.3, x + w - 9, y + 2.3, rgba(C.bone, 0.3), 1.4);
  for (const [bx, by] of [[x + 6, y + 6], [x + w - 6, y + 6], [x + 6, y + h - 6], [x + w - 6, y + h - 6]]) {
    bolt(ctx, bx, by, 1.8, '#5e7278', '#bcc9c7');
  }

  // LCD window.
  const lx = x + 9;
  const ly = y + 9;
  const lw = 43;
  const lh = 18;
  fillRR(ctx, lx - 2, ly - 2, lw + 4, lh + 4, 3, '#26353a', rgba(C.ink, 0.85), 1.2);
  const lcd = ctx.createLinearGradient(0, ly, 0, ly + lh);
  if (open) {
    lcd.addColorStop(0, '#25422f');
    lcd.addColorStop(0.5, '#1a3325');
    lcd.addColorStop(1, '#102219');
  } else {
    lcd.addColorStop(0, '#3c4a3c');
    lcd.addColorStop(0.5, '#2b382e');
    lcd.addColorStop(1, '#1b2620');
  }
  fillRR(ctx, lx, ly, lw, lh, 2, lcd, rgba(C.ink, 0.7), 1);
  ctx.save();
  rr(ctx, lx, ly, lw, lh, 2);
  ctx.clip();
  const sc = ctx.createLinearGradient(lx, ly, lx + lw, ly + lh);
  sc.addColorStop(0, rgba(C.bone, 0.22));
  sc.addColorStop(0.36, rgba(C.bone, 0.03));
  sc.addColorStop(1, rgba(C.bone, 0.1));
  ctx.fillStyle = sc;
  ctx.fillRect(lx, ly, lw, lh);
  ctx.restore();
  ctx.font = '700 13px "Courier New", Courier, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const col = open ? '#9df0a8' : lit ? '#d8d29a' : '#7e8a72';
  for (let i = 0; i < 4; i += 1) {
    const ch = shown[i];
    const cx = lx + 6.5 + i * 10;
    ctx.fillStyle = rgba(C.ink, 0.42);
    ctx.fillText(ch, cx + 0.6, ly + lh / 2 + 1.4);
    ctx.fillStyle = ch === '-' ? rgba(col, 0.45) : col;
    ctx.fillText(ch, cx, ly + lh / 2 + 0.8);
  }
  if (open) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const eg = ctx.createRadialGradient(lx + lw / 2, ly + lh / 2, 2, lx + lw / 2, ly + lh / 2, 42);
    eg.addColorStop(0, rgba(C.good, 0.2 + 0.04 * Math.sin(t * 4)));
    eg.addColorStop(0.5, rgba(C.good, 0.07));
    eg.addColorStop(1, rgba(C.good, 0));
    ctx.fillStyle = eg;
    ctx.fillRect(lx - 36, ly - 26, lw + 72, lh + 52);
    ctx.restore();
  }

  // 3 x 4 grid of tiny round keys with etched digits.
  const cols = 3;
  const rows = 4;
  const k0x = x + 72;
  const k0y = y + 14;
  const kdx = 14.5;
  const kdy = 11.5;
  const labels = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'E'];
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const i = r * cols + c;
      const kx = k0x + c * kdx;
      const ky = k0y + r * kdy;
      ctx.beginPath();
      ctx.arc(kx + 0.6, ky + 0.9, 4.5, 0, TAU);
      ctx.fillStyle = rgba(C.ink, 0.55);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(kx, ky, 4.2, 0, TAU);
      const kg = ctx.createRadialGradient(kx - 1.4, ky - 1.6, 0.4, kx, ky, 4.4);
      if (labels[i] === 'E') {
        kg.addColorStop(0, '#a9c98f');
        kg.addColorStop(1, '#3f6a4d');
      } else if (labels[i] === 'C') {
        kg.addColorStop(0, '#d2917c');
        kg.addColorStop(1, '#7a3728');
      } else {
        kg.addColorStop(0, '#d6c495');
        kg.addColorStop(0.55, C.brass);
        kg.addColorStop(1, C.brassDark);
      }
      ctx.fillStyle = kg;
      ctx.fill();
      ctx.strokeStyle = rgba(C.ink, 0.82);
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.font = '700 5.5px Georgia, serif';
      ctx.fillStyle = rgba(C.ink, 0.86);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(labels[i], kx, ky + 0.5);
    }
  }
  // Small latch tab on the right side.
  fillRR(ctx, x + w - 3, y + h / 2 - 8, 5, 16, 2, brassV(ctx, y + h / 2 - 8, y + h / 2 + 8), rgba(C.ink, 0.8), 1);
}

function drawDrawerFront(ctx, state) {
  const { x, y, w, h } = ROOM.drawer;
  const open = Boolean(state && state.drawerOpen);
  const oy = open ? 34 : 0;
  const ox = open ? -6 : 0;
  const top = y + oy;
  const left = x + ox;

  if (open) {
    // Dark cavity and inner slide rails revealed above the pulled-out drawer.
    const cg = ctx.createLinearGradient(0, y, 0, y + h);
    cg.addColorStop(0, '#020609');
    cg.addColorStop(0.6, '#071218');
    cg.addColorStop(1, '#0d1e25');
    fillRR(ctx, x, y, w, h, 2, cg, rgba(C.ink, 0.95), 2);
    ctx.fillStyle = rgba(C.fog, 0.09);
    ctx.fillRect(x + 7, y + 5, 6, h - 28);
    ctx.fillRect(x + w - 13, y + 5, 6, h - 28);
    let ig = ctx.createLinearGradient(0, y + 16, 0, y + 48);
    ig.addColorStop(0, rgba(C.ink, 0.85));
    ig.addColorStop(1, rgba(C.ink, 0));
    ctx.fillStyle = ig;
    ctx.fillRect(x + 2, y + 1, w - 4, 50);
    // Soft highlight on the back wall of the empty drawer.
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const hg = ctx.createRadialGradient(x + w * 0.46, y + 30, 4, x + w * 0.46, y + 30, 86);
    hg.addColorStop(0, rgba(C.amberGlow, 0.18));
    hg.addColorStop(0.45, rgba(C.amber, 0.06));
    hg.addColorStop(1, rgba(C.amber, 0));
    ctx.fillStyle = hg;
    ctx.fillRect(x + 4, y + 4, w - 8, 50);
    ctx.restore();
    // Thin side rails.
    fillRR(ctx, x + 12, y + 4, w - 24, 4, 1, '#2d3d40', rgba(C.ink, 0.8), 1);
  }

  // Drop shadow behind the panel.
  ctx.fillStyle = rgba(C.ink, 0.5);
  fillRR(ctx, left + 3, top + 5, w, h, 4, rgba(C.ink, 0.42));

  // Wood panel.
  let g = ctx.createLinearGradient(0, top, 0, top + h);
  g.addColorStop(0, '#775c3f');
  g.addColorStop(0.18, '#5e4732');
  g.addColorStop(0.62, '#463222');
  g.addColorStop(1, '#281c15');
  fillRR(ctx, left, top, w, h, 4, g, rgba(C.ink, 0.9), 2.2);
  // Beveled highlight and lower shade.
  line(ctx, left + 5, top + 2.2, left + w - 5, top + 2.2, rgba(C.bone, 0.3), 1.5);
  line(ctx, left + 3, top + h - 3.4, left + w - 3, top + h - 3.4, rgba(C.ink, 0.55), 1.6);
  // Grain lines.
  ctx.save();
  rr(ctx, left + 3, top + 3, w - 6, h - 6, 3);
  ctx.clip();
  for (let i = 0; i < 5; i += 1) {
    const gy = top + 12 + i * 12.5;
    ctx.beginPath();
    ctx.moveTo(left + 8, gy);
    ctx.bezierCurveTo(left + 56, gy + (i % 2 ? 2.6 : -2.2), left + 138, gy + (i % 2 ? -1.8 : 2.4), left + w - 8, gy + (i % 2 ? 1.4 : -1.2));
    ctx.strokeStyle = rgba(C.ink, 0.17);
    ctx.lineWidth = 1.1;
    ctx.stroke();
  }
  // Inset field.
  rr(ctx, left + 13, top + 12, w - 26, h - 24, 3);
  ctx.strokeStyle = rgba(C.ink, 0.5);
  ctx.lineWidth = 2.2;
  ctx.stroke();
  rr(ctx, left + 14.6, top + 13.6, w - 29.2, h - 27.2, 2.5);
  ctx.strokeStyle = rgba(C.fog, 0.1);
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();

  // Brass corner caps and pull plate.
  for (const [cx, sx, cy, sy] of [[left + 1, 1, top + 1, 1], [left + w - 1, -1, top + 1, 1], [left + 1, 1, top + h - 1, -1], [left + w - 1, -1, top + h - 1, -1]]) {
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + sx * 18, cy);
    ctx.lineTo(cx + sx * 18, cy + sy * 5);
    ctx.quadraticCurveTo(cx + sx * 7, cy + sy * 5, cx + sx * 5, cy + sy * 14);
    ctx.lineTo(cx, cy + sy * 14);
    ctx.closePath();
    ctx.fillStyle = brass(ctx, cx, cy, cx + sx * 18, cy + sy * 14);
    ctx.fill();
    ctx.strokeStyle = rgba(C.ink, 0.75);
    ctx.lineWidth = 1;
    ctx.stroke();
    bolt(ctx, cx + sx * 6, cy + sy * 6, 1.6);
  }
  const cx = left + w / 2;
  const py = top + h * 0.5;
  const cg2 = ctx.createLinearGradient(0, py - 17, 0, py + 17);
  cg2.addColorStop(0, '#6d5a3d');
  cg2.addColorStop(0.25, C.brass);
  cg2.addColorStop(0.55, C.brassBright);
  cg2.addColorStop(1, C.brassDark);
  fillRR(ctx, cx - 30, py - 15, 60, 30, 6, cg2, rgba(C.ink, 0.85), 1.8);
  rr(ctx, cx - 26, py - 11, 52, 22, 4);
  ctx.strokeStyle = rgba(C.ink, 0.35);
  ctx.lineWidth = 1;
  ctx.stroke();
  bolt(ctx, cx - 22, py - 7, 1.7);
  bolt(ctx, cx + 22, py - 7, 1.7);
  bolt(ctx, cx - 22, py + 7, 1.7);
  bolt(ctx, cx + 22, py + 7, 1.7);
  // Bail pull with shadow.
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - 15, py - 1);
  ctx.quadraticCurveTo(cx, py + 14, cx + 15, py - 1);
  ctx.strokeStyle = rgba(C.ink, 0.65);
  ctx.lineWidth = 6.5;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx - 15, py - 2);
  ctx.quadraticCurveTo(cx, py + 12, cx + 15, py - 2);
  ctx.strokeStyle = C.brassBright;
  ctx.lineWidth = 3.8;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx - 12, py - 2.5);
  ctx.quadraticCurveTo(cx - 3, py + 7, cx + 4, py + 7);
  ctx.strokeStyle = rgba(C.bone, 0.48);
  ctx.lineWidth = 1.1;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx - 15, py - 3, 3.4, 0, TAU);
  ctx.arc(cx + 15, py - 3, 3.4, 0, TAU);
  ctx.fillStyle = C.brass;
  ctx.fill();
  ctx.strokeStyle = rgba(C.ink, 0.8);
  ctx.lineWidth = 1.2;
  ctx.stroke();
}

function drawDialFace(ctx, cx, cy, r, t) {
  // Graduated outer ring.
  let g = ctx.createRadialGradient(cx - r * 0.35, cy - r * 0.4, 2, cx, cy, r);
  g.addColorStop(0, '#f4d997');
  g.addColorStop(0.3, C.brassBright);
  g.addColorStop(0.62, C.brass);
  g.addColorStop(0.88, C.brassDark);
  g.addColorStop(1, '#33240f');
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, TAU);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = rgba(C.ink, 0.9);
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, r - 3, 0, TAU);
  ctx.strokeStyle = rgba(C.bone, 0.3);
  ctx.lineWidth = 1;
  ctx.stroke();

  // Engraved tick ring and tiny numerals.
  for (let i = 0; i < 40; i += 1) {
    const a = (i / 40) * TAU;
    const big = i % 4 === 0;
    const r1 = r - (big ? 8 : 5);
    const r2 = r - 2.2;
    line(ctx, cx + Math.cos(a) * r1, cy + Math.sin(a) * r1, cx + Math.cos(a) * r2, cy + Math.sin(a) * r2, rgba(C.ink, big ? 0.78 : 0.45), big ? 1.3 : 0.7);
  }
  const inner = r * 0.64;
  ctx.beginPath();
  ctx.arc(cx, cy, inner, 0, TAU);
  const ig = ctx.createRadialGradient(cx - inner * 0.3, cy - inner * 0.35, 1, cx, cy, inner);
  ig.addColorStop(0, '#5d4b2e');
  ig.addColorStop(0.5, '#332819');
  ig.addColorStop(1, '#16110c');
  ctx.fillStyle = ig;
  ctx.fill();
  ctx.strokeStyle = rgba(C.ink, 0.85);
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.font = `700 ${Math.max(4.5, r * 0.2)}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let n = 0; n < 10; n += 1) {
    const a = (n / 10) * TAU - Math.PI / 2;
    const nr = r * 0.83;
    ctx.fillStyle = rgba(C.ink, 0.82);
    ctx.fillText(String(n), cx + Math.cos(a) * nr, cy + Math.sin(a) * nr + 0.4);
  }
  // Inner brass knob with pointer.
  const kr = r * 0.34;
  const kg = ctx.createRadialGradient(cx - kr * 0.35, cy - kr * 0.4, 1, cx, cy, kr);
  kg.addColorStop(0, '#f6dfa3');
  kg.addColorStop(0.4, C.brass);
  kg.addColorStop(1, C.brassDark);
  ctx.beginPath();
  ctx.arc(cx, cy, kr, 0, TAU);
  ctx.fillStyle = kg;
  ctx.fill();
  ctx.strokeStyle = rgba(C.ink, 0.86);
  ctx.lineWidth = 1.4;
  ctx.stroke();
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * TAU + 0.2;
    line(ctx, cx + Math.cos(a) * (kr - 2), cy + Math.sin(a) * (kr - 2), cx + Math.cos(a) * kr, cy + Math.sin(a) * kr, rgba(C.ink, 0.45), 1);
  }
  // Pointer aimed toward 5 o'clock-ish and a warm glint.
  const pa = 0.86 + Math.sin(t * 0.6) * 0.03;
  ctx.beginPath();
  ctx.moveTo(cx + Math.cos(pa) * (r - 7), cy + Math.sin(pa) * (r - 7));
  ctx.lineTo(cx + Math.cos(pa + Math.PI / 2) * 3, cy + Math.sin(pa + Math.PI / 2) * 3);
  ctx.lineTo(cx + Math.cos(pa - Math.PI / 2) * 3, cy + Math.sin(pa - Math.PI / 2) * 3);
  ctx.closePath();
  ctx.fillStyle = C.red;
  ctx.fill();
  ctx.strokeStyle = rgba(C.ink, 0.8);
  ctx.lineWidth = 0.8;
  ctx.stroke();
  line(ctx, cx, cy, cx + Math.cos(pa) * (r - 8), cy + Math.sin(pa) * (r - 8), C.brassBright, Math.max(1.4, r * 0.07));
  bolt(ctx, cx, cy, kr * 0.36);
}

function drawSafeDial(ctx, state, t) {
  const { cx, cy, r } = ROOM.dial;
  const safe = ROOM.safe;
  const open = Boolean(state && state.safeOpen);

  if (!open) {
    // Dial shadow and plate.
    ctx.beginPath();
    ctx.arc(cx + 2.5, cy + 3.5, r + 6, 0, TAU);
    ctx.fillStyle = rgba(C.ink, 0.42);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx, cy, r + 6, 0, TAU);
    ctx.fillStyle = brass(ctx, cx - r - 6, cy - r - 6, cx + r + 6, cy + r + 6);
    ctx.fill();
    ctx.strokeStyle = rgba(C.ink, 0.9);
    ctx.lineWidth = 2;
    ctx.stroke();
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * TAU + 0.39;
      bolt(ctx, cx + Math.cos(a) * (r + 2.5), cy + Math.sin(a) * (r + 2.5), 1.9);
    }
    drawDialFace(ctx, cx, cy, r, t);

    // Heavy brass handle to the right.
    const hx = safe.x + safe.w - 19;
    fillRR(ctx, hx - 12, cy - 34, 24, 68, 6, brassV(ctx, cy - 34, cy + 34), rgba(C.ink, 0.88), 1.8);
    bolt(ctx, hx, cy - 27, 2.2);
    bolt(ctx, hx, cy + 27, 2.2);
    ctx.lineCap = 'round';
    line(ctx, hx, cy - 18, hx, cy + 18, rgba(C.ink, 0.7), 10);
    const hg = ctx.createLinearGradient(hx - 5, 0, hx + 5, 0);
    hg.addColorStop(0, C.brassDark);
    hg.addColorStop(0.45, C.brass);
    hg.addColorStop(0.7, C.brassBright);
    hg.addColorStop(1, C.brassDark);
    line(ctx, hx, cy - 18, hx, cy + 18, hg, 6.4);
    line(ctx, hx - 1.6, cy - 14, hx - 1.6, cy + 12, rgba(C.bone, 0.4), 1.4);
    bolt(ctx, hx, cy - 18, 3.6);
    bolt(ctx, hx, cy + 18, 3.6);

    // Hinge straps bolted inside the left edge of the frame.
    for (const hy of [cy - 52, cy + 52]) {
      fillRR(ctx, safe.x + 5, hy - 6, 16, 12, 2, brass(ctx, safe.x + 5, hy - 6, safe.x + 21, hy + 6), rgba(C.ink, 0.8), 1.1);
      bolt(ctx, safe.x + 10, hy, 1.7);
      bolt(ctx, safe.x + 17, hy, 1.7);
    }
  } else {
    // Door swung open to the left, seen edge-on with a foreshortened dial.
    const dx = safe.x - 36;
    const dy = safe.y + 3;
    const dw = 34;
    const dh = safe.h - 6;
    ctx.beginPath();
    ctx.ellipse(dx - 4, dy + dh / 2 + 5, 16, dh * 0.5, 0, 0, TAU);
    ctx.fillStyle = rgba(C.ink, 0.35);
    ctx.fill();
    let g = ctx.createLinearGradient(dx, 0, dx + dw, 0);
    g.addColorStop(0, '#16262c');
    g.addColorStop(0.35, '#3b4f55');
    g.addColorStop(0.7, '#5d7275');
    g.addColorStop(1, '#263a40');
    ctx.beginPath();
    ctx.moveTo(dx + 5, dy);
    ctx.lineTo(dx + dw, dy + 4);
    ctx.lineTo(dx + dw, dy + dh - 4);
    ctx.lineTo(dx + 5, dy + dh);
    ctx.closePath();
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = rgba(C.ink, 0.9);
    ctx.lineWidth = 2;
    ctx.stroke();
    line(ctx, dx + dw - 2.5, dy + 7, dx + dw - 2.5, dy + dh - 7, rgba(C.amberGlow, 0.42), 2);
    // Foreshortened dial plate.
    const ocx = dx + 17;
    const ocy = cy - 2;
    ctx.beginPath();
    ctx.ellipse(ocx, ocy, 13, r * 0.94, 0, 0, TAU);
    ctx.fillStyle = brass(ctx, ocx - 13, ocy - r, ocx + 13, ocy + r);
    ctx.fill();
    ctx.strokeStyle = rgba(C.ink, 0.86);
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(ocx, ocy, 8, r * 0.58, 0, 0, TAU);
    ctx.fillStyle = '#2c2317';
    ctx.fill();
    ctx.strokeStyle = rgba(C.ink, 0.75);
    ctx.lineWidth = 1.1;
    ctx.stroke();
    for (let i = 0; i < 10; i += 1) {
      const a = (i / 10) * TAU;
      line(ctx, ocx + Math.cos(a) * 9.5, ocy + Math.sin(a) * r * 0.68, ocx + Math.cos(a) * 12, ocy + Math.sin(a) * r * 0.86, rgba(C.ink, 0.7), 0.9);
    }
    ctx.beginPath();
    ctx.ellipse(ocx + 1, ocy, 4.4, r * 0.3, 0, 0, TAU);
    ctx.fillStyle = C.brassBright;
    ctx.fill();
    ctx.strokeStyle = rgba(C.ink, 0.8);
    ctx.lineWidth = 1.1;
    ctx.stroke();
    line(ctx, ocx + 1, ocy, ocx + 8, ocy - 8, C.red, 1.8);
    // Handle projecting from the open leaf.
    fillRR(ctx, ocx - 4, ocy + 36, 8, 30, 3, brassV(ctx, ocy + 36, ocy + 66), rgba(C.ink, 0.85), 1.3);
    bolt(ctx, ocx, ocy + 42, 1.8);
    bolt(ctx, ocx, ocy + 60, 1.8);
    line(ctx, ocx, ocy + 44, ocx, ocy + 60, C.brassBright, 3.4);
  }
}

function drawWordLock(ctx, state, t) {
  const { x, y, w, h } = ROOM.wordLock;
  const unlocked = Boolean(state && state.doorUnlocked);
  const letters = state && state.word && Array.isArray(state.word.letters) ? state.word.letters : [0, 0, 0, 0];
  const word = unlocked ? letters.map((n) => String.fromCharCode(65 + (((n | 0) % 26) + 26) % 26)).join('') : '----';

  ctx.save();
  ctx.shadowColor = rgba(C.ink, 0.6);
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 4;
  let g = ctx.createLinearGradient(x, y, x + w, y + h);
  g.addColorStop(0, '#5c4a2d');
  g.addColorStop(0.28, '#3c2e1b');
  g.addColorStop(0.62, '#251c12');
  g.addColorStop(1, '#110d09');
  fillRR(ctx, x, y, w, h, 6, g);
  ctx.restore();
  fillRR(ctx, x, y, w, h, 6, null, rgba(C.ink, 0.95), 2.2);
  fillRR(ctx, x + 3.5, y + 3.5, w - 7, h - 7, 4, null, rgba(C.brass, 0.55), 1.2);
  line(ctx, x + 9, y + 2.2, x + w - 9, y + 2.2, rgba(C.bone, 0.3), 1.4);
  for (const [bx, by] of [[x + 9, y + 9], [x + w - 9, y + 9], [x + 9, y + h - 9], [x + w - 9, y + h - 9]]) {
    bolt(ctx, bx, by, 2.2);
  }

  // Engraved label plate.
  fillRR(ctx, x + w / 2 - 40, y + 6, 80, 12, 2, rgba(C.ink, 0.36), rgba(C.brass, 0.5), 1);
  ctx.font = '700 7px Georgia, serif';
  ctx.fillStyle = rgba(C.brassBright, 0.92);
  ctx.textBaseline = 'alphabetic';
  spacedText(ctx, 'WATCHWORD', x + w / 2, y + 15, 1.3);

  // Four letter wheels.
  const ww = 22;
  const wh = 28;
  const gap = 5;
  const total = 4 * ww + 3 * gap;
  const sx = x + (w - total) / 2;
  const sy = y + 24;
  for (let i = 0; i < 4; i += 1) {
    const wx = sx + i * (ww + gap);
    fillRR(ctx, wx - 1.5, sy - 1.5, ww + 3, wh + 3, 4, brassV(ctx, sy - 2, sy + wh + 2), rgba(C.ink, 0.9), 1.4);
    const wg = ctx.createLinearGradient(0, sy, 0, sy + wh);
    wg.addColorStop(0, '#111a1d');
    wg.addColorStop(0.28, '#263337');
    wg.addColorStop(0.5, '#324146');
    wg.addColorStop(0.72, '#263337');
    wg.addColorStop(1, '#0d1417');
    fillRR(ctx, wx, sy, ww, wh, 2.5, wg, rgba(C.ink, 0.9), 1.2);
    // Wheel curvature highlights.
    line(ctx, wx + 2, sy + 2, wx + ww - 2, sy + 2, rgba(C.fog, 0.26), 1);
    line(ctx, wx + 2, sy + wh - 2, wx + ww - 2, sy + wh - 2, rgba(C.ink, 0.6), 1.2);
    if (unlocked) {
      ctx.font = '800 19px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = rgba(C.ink, 0.65);
      ctx.fillText(word[i], wx + ww / 2 + 0.8, sy + wh / 2 + 1.4);
      ctx.fillStyle = C.brassBright;
      ctx.fillText(word[i], wx + ww / 2, sy + wh / 2 + 0.6);
    } else {
      // Dash and faint ghost letters above/below, like a locked wheel.
      ctx.font = '800 17px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = rgba(C.fogDim, 0.2);
      ctx.fillText(String.fromCharCode(65 + ((i * 5 + 2) % 26)), wx + ww / 2, sy + 4.5);
      ctx.fillText(String.fromCharCode(65 + ((i * 7 + 11) % 26)), wx + ww / 2, sy + wh - 4);
      ctx.fillStyle = rgba(C.brass, 0.7);
      ctx.fillText('-', wx + ww / 2, sy + wh / 2 + 0.5);
    }
    // Tiny up/down tick marks.
    ctx.beginPath();
    ctx.moveTo(wx + ww / 2 - 3, sy - 3.6);
    ctx.lineTo(wx + ww / 2, sy - 6);
    ctx.lineTo(wx + ww / 2 + 3, sy - 3.6);
    ctx.closePath();
    ctx.fillStyle = rgba(C.brassBright, 0.72);
    ctx.fill();
  }
  // Left/right arrow markers flanking the wheels.
  const aL = sx - 9;
  const aR = sx + total + 9;
  const ay = sy + wh / 2;
  for (const [ax, dir] of [[aL, -1], [aR, 1]]) {
    ctx.beginPath();
    ctx.moveTo(ax + dir * 4.5, ay);
    ctx.lineTo(ax - dir * 2.5, ay - 4.5);
    ctx.lineTo(ax - dir * 2.5, ay + 4.5);
    ctx.closePath();
    ctx.fillStyle = brass(ctx, ax - 5, ay - 5, ax + 5, ay + 5);
    ctx.fill();
    ctx.strokeStyle = rgba(C.ink, 0.8);
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  // Small status studs under the wheels.
  for (let i = 0; i < 4; i += 1) {
    const wx = sx + i * (ww + gap) + ww / 2;
    bolt(ctx, wx, y + h - 7.5, 1.7, unlocked ? '#4a7a5e' : C.brassDark, unlocked ? C.good : C.brassBright);
  }
  if (unlocked) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const ug = ctx.createRadialGradient(x + w / 2, y + h / 2, 4, x + w / 2, y + h / 2, 78);
    ug.addColorStop(0, rgba(C.amberGlow, 0.16 + 0.03 * Math.sin(t * 2.4)));
    ug.addColorStop(1, rgba(C.amberGlow, 0));
    ctx.fillStyle = ug;
    ctx.fillRect(x - 30, y - 26, w + 60, h + 52);
    ctx.restore();
  }
  ctx.restore();
}

export function drawProps(ctx, state, t, env) {
  const tt = Number.isFinite(t) ? t : 0;
  ctx.save();
  drawFlags(ctx, state, tt, env);
  drawChart(ctx);
  drawTides(ctx, tt);
  drawClock(ctx, state, tt);
  drawRadioFace(ctx, state, tt);
  drawKeypad(ctx, state, tt);
  drawDrawerFront(ctx, state);
  drawSafeDial(ctx, state, tt);
  drawWordLock(ctx, state, tt);
  ctx.restore();
}
