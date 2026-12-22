import { COLORS as C, ROOM, TEXT } from './config.js';

const TAU = Math.PI * 2;
const P = ROOM.panel;

function rgba(hex, alpha) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${alpha})`;
}

function clamp(v, a, b) {
  return Math.max(a, Math.min(b, v));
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
  ctx.arc(x + 0.6, y + 0.8, r * 1.1, 0, TAU);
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

function brass(ctx, x0, y0, x1, y1) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  g.addColorStop(0, '#f2d38c');
  g.addColorStop(0.28, C.brassBright);
  g.addColorStop(0.58, C.brass);
  g.addColorStop(0.85, C.brassDark);
  g.addColorStop(1, '#3a2914');
  return g;
}

function brassV(ctx, y0, y1) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, C.brassBright);
  g.addColorStop(0.3, C.brass);
  g.addColorStop(0.72, C.brassDark);
  g.addColorStop(1, '#3a2913');
  return g;
}

function text(ctx, str, x, y, font, color, align = 'left', baseline = 'alphabetic') {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  ctx.fillText(str, x, y);
}

function spacedText(ctx, str, cx, y, gap) {
  const chars = [...str];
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

function wrapLines(ctx, str, maxW) {
  const words = String(str || '').split(/\s+/).filter(Boolean);
  const lines = [];
  let cur = '';
  for (const w of words) {
    const test = cur ? cur + ' ' + w : w;
    if (ctx.measureText(test).width > maxW && cur) {
      lines.push(cur);
      cur = w;
    } else {
      cur = test;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

function drawWrapped(ctx, str, cx, y, maxW, lineH, font, color, align = 'center') {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  const lines = wrapLines(ctx, str, maxW);
  const x = align === 'center' ? cx : align === 'right' ? cx : cx;
  for (let i = 0; i < lines.length; i += 1) ctx.fillText(lines[i], x, y + i * lineH);
  return y + lines.length * lineH;
}

function pointerOf(env) {
  if (!env) return null;
  const p = env.mouse || env.pointer;
  return p && Number.isFinite(p.x) && Number.isFinite(p.y) ? p : null;
}

function inRect(rect, x, y) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

function hitButton(b, x, y) {
  if (b.kind === 'round' || b.action === 'close') {
    const dx = x - (b.x + b.w / 2);
    const dy = y - (b.y + b.h / 2);
    const r = b.w / 2 + (b.action === 'close' ? 1 : 0);
    return dx * dx + dy * dy <= r * r;
  }
  return inRect(b, x, y);
}

function drawFlagGlyph(ctx, kind, w, h, t = 0, phase = 0, detail = true) {
  const sway = detail ? Math.sin(t * 2.05 + phase) * 0.055 * w : 0;
  const wave = detail ? Math.sin(t * 2.65 + phase * 1.35) * 1.5 : 0;
  const shape = () => {
    ctx.beginPath();
    if (kind === 'pennant') {
      ctx.moveTo(0, 0);
      ctx.lineTo(w, 0);
      ctx.quadraticCurveTo(w + sway * 0.5, h * 0.42, w + sway, h);
      ctx.lineTo(w * 0.5 + wave, h * 0.64);
      ctx.lineTo(sway * 0.6, h);
      ctx.quadraticCurveTo(sway * 0.35, h * 0.46, 0, 0);
      ctx.closePath();
    } else {
      ctx.moveTo(0, 0);
      ctx.lineTo(w, 0);
      ctx.quadraticCurveTo(w + sway * 0.5, h * 0.45, w + sway, h);
      ctx.quadraticCurveTo(w * 0.5 + wave, h + 2 + wave * 0.4, sway * 0.6, h);
      ctx.quadraticCurveTo(sway * 0.35, h * 0.45, 0, 0);
      ctx.closePath();
    }
  };
  let g;
  if (kind === 'pennant') {
    g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#e26555');
    g.addColorStop(0.5, C.red);
    g.addColorStop(1, '#8a2621');
  } else if (kind === 'cross') {
    g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#5da0c6');
    g.addColorStop(0.5, C.blue);
    g.addColorStop(1, '#24506e');
  } else if (kind === 'stripe') {
    g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#f4d272');
    g.addColorStop(0.5, C.yellow);
    g.addColorStop(1, '#a47d28');
  } else {
    g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#6cc08f');
    g.addColorStop(0.5, C.green);
    g.addColorStop(1, '#245a40');
  }
  shape();
  ctx.fillStyle = g;
  ctx.fill();
  ctx.save();
  shape();
  ctx.clip();
  if (kind === 'pennant') {
    ctx.fillStyle = rgba(C.bone, 0.92);
    ctx.fillRect(0, 0, w, Math.max(2.5, h * 0.07));
    ctx.fillStyle = rgba(C.ink, 0.16);
    ctx.fillRect(0, Math.max(2.5, h * 0.07), w, Math.max(1.4, h * 0.022));
    if (detail) {
      const cx = w * 0.5;
      const cy = h * 0.38;
      ctx.beginPath();
      ctx.arc(cx, cy, w * 0.09, 0, TAU);
      ctx.fillStyle = rgba(C.bone, 0.9);
      ctx.fill();
      ctx.beginPath();
      for (let i = 0; i < 8; i += 1) {
        const a = (i / 8) * TAU;
        ctx.moveTo(cx + Math.cos(a) * w * 0.11, cy + Math.sin(a) * w * 0.11);
        ctx.lineTo(cx + Math.cos(a) * w * 0.2, cy + Math.sin(a) * w * 0.2);
      }
      ctx.strokeStyle = rgba(C.bone, 0.85);
      ctx.lineWidth = Math.max(1.2, w * 0.045);
      ctx.stroke();
    }
  } else if (kind === 'cross') {
    const cg = ctx.createLinearGradient(0, 0, w, 0);
    cg.addColorStop(0, '#f6efdc');
    cg.addColorStop(0.5, C.bone);
    cg.addColorStop(1, '#c7c2b0');
    ctx.fillStyle = cg;
    ctx.fillRect(w * 0.34, 0, w * 0.32, h);
    ctx.fillRect(0, h * 0.38, w, h * 0.24);
    ctx.fillStyle = rgba(C.ink, 0.13);
    ctx.fillRect(w * 0.34, 0, w * 0.04, h);
    ctx.fillRect(0, h * 0.38, w, h * 0.04);
    if (detail) {
      ctx.strokeStyle = rgba(C.bone, 0.35);
      ctx.lineWidth = Math.max(0.8, w * 0.02);
      ctx.beginPath();
      ctx.moveTo(w * 0.68, 0);
      ctx.lineTo(w * 0.68, h * 0.38);
      ctx.lineTo(w, h * 0.38);
      ctx.moveTo(w * 0.32, h);
      ctx.lineTo(w * 0.32, h * 0.62);
      ctx.lineTo(0, h * 0.62);
      ctx.stroke();
    }
  } else if (kind === 'stripe') {
    ctx.fillStyle = '#172a30';
    for (const s of [0.15, 0.44, 0.73]) ctx.fillRect(w * s, 0, w * 0.12, h);
    ctx.fillStyle = rgba(C.bone, 0.24);
    for (const s of [0.15, 0.44, 0.73]) ctx.fillRect(w * (s - 0.025), 0, Math.max(1, w * 0.025), h);
  } else {
    ctx.strokeStyle = C.bone;
    ctx.lineWidth = Math.max(1.6, w * 0.09);
    ctx.strokeRect(w * 0.05, h * 0.04, w * 0.9, h * 0.92);
    const dg = ctx.createLinearGradient(0, h * 0.17, 0, h * 0.83);
    dg.addColorStop(0, '#2f7358');
    dg.addColorStop(0.5, '#1d523d');
    dg.addColorStop(1, '#123d2d');
    ctx.fillStyle = dg;
    ctx.beginPath();
    ctx.moveTo(w * 0.5, h * 0.18);
    ctx.lineTo(w * 0.84, h * 0.5);
    ctx.lineTo(w * 0.5, h * 0.82);
    ctx.lineTo(w * 0.16, h * 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = C.bone;
    ctx.lineWidth = Math.max(1.4, w * 0.07);
    ctx.stroke();
  }
  if (detail) {
    const sh = ctx.createLinearGradient(0, 0, w, 0);
    sh.addColorStop(0, rgba(C.ink, 0.12));
    sh.addColorStop(0.35, rgba(C.bone, 0.06 * (0.7 + 0.3 * Math.sin(t * 1.6 + phase))));
    sh.addColorStop(0.65, rgba(C.ink, 0.06));
    sh.addColorStop(1, rgba(C.ink, 0.16));
    ctx.fillStyle = sh;
    ctx.fillRect(0, 0, w + 2, h + 2);
  }
  ctx.restore();
  shape();
  ctx.strokeStyle = rgba(C.ink, 0.62);
  ctx.lineWidth = detail ? 1.8 : Math.max(1, w * 0.045);
  ctx.stroke();
}

// ---------- Button geometry (single source of truth for drawing and hit tests) ----------

const CLOSE = { action: 'close', x: P.x + P.w - 48, y: P.y + 12, w: 32, h: 32, tip: 'Close' };
const AGAIN = { action: 'again', x: 540, y: 494, w: 200, h: 48, label: 'Play again', tip: 'Play again' };

function keypadButtons() {
  const cols = [568, 640, 712];
  const rows = [270, 344, 418, 492];
  const defs = [['1', 'digit:1'], ['2', 'digit:2'], ['3', 'digit:3'], ['4', 'digit:4'], ['5', 'digit:5'], ['6', 'digit:6'], ['7', 'digit:7'], ['8', 'digit:8'], ['9', 'digit:9'], ['C', 'clear'], ['0', 'digit:0'], ['ENTER', 'enter']];
  return defs.map(([label, action], i) => ({
    action, label, kind: 'round', x: cols[i % 3] - 32, y: rows[Math.floor(i / 3)] - 32, w: 64, h: 64,
    tip: action === 'clear' ? 'Clear entry' : action === 'enter' ? 'Enter code' : `Press ${label}`,
  }));
}

function safeButtons() {
  const centers = [502, 640, 778];
  const out = [];
  centers.forEach((cx, i) => {
    out.push({ action: `safeUp:${i}`, x: cx - 33, y: 154, w: 66, h: 38, kind: 'triUp', tip: 'Turn wheel up' });
    out.push({ action: `safeDown:${i}`, x: cx - 33, y: 320, w: 66, h: 38, kind: 'triDown', tip: 'Turn wheel down' });
  });
  out.push({ action: 'clear', x: 450, y: 406, w: 176, h: 56, label: 'clear', kind: 'ghost', tip: 'Clear wheels' });
  out.push({ action: 'enter', x: 634, y: 406, w: 176, h: 56, label: 'enter', kind: 'brass', tip: 'Pull the latch' });
  return out;
}

function wordButtons() {
  const centers = [466, 582, 698, 814];
  const out = [];
  centers.forEach((cx, i) => {
    out.push({ action: `wordUp:${i}`, x: cx - 29, y: 154, w: 58, h: 36, kind: 'triUp', tip: 'Turn letter back' });
    out.push({ action: `wordDown:${i}`, x: cx - 29, y: 318, w: 58, h: 36, kind: 'triDown', tip: 'Turn letter forward' });
  });
  out.push({ action: 'clear', x: 450, y: 372, w: 176, h: 52, label: 'clear', kind: 'ghost', tip: 'Reset letters' });
  out.push({ action: 'enter', x: 634, y: 372, w: 176, h: 52, label: 'enter', kind: 'brass', tip: 'Try the watchword' });
  return out;
}

function actionButtons(kind) {
  if (kind === 'keypad') return keypadButtons();
  if (kind === 'safe') return safeButtons();
  if (kind === 'word') return wordButtons();
  if (kind === 'victory') return [AGAIN];
  return [];
}

function allButtons(kind) {
  return [...actionButtons(kind), CLOSE];
}

export function overlayButtonAt(state, x, y) {
  if (!state || !state.overlay) return null;
  for (const b of allButtons(state.overlay.kind)) {
    if (hitButton(b, x, y)) return b.action;
  }
  return null;
}

function tipFor(kind, action) {
  if (action === 'close') return 'Close';
  const list = actionButtons(kind);
  const found = list.find((b) => b.action === action);
  if (found) return found.tip;
  if (action === 'again') return 'Play again';
  return null;
}

export function overlayHoverLabel(state, x, y) {
  if (!state || !state.overlay) return null;
  const action = overlayButtonAt(state, x, y);
  return action ? tipFor(state.overlay.kind, action) : null;
}

// ---------- Panel chrome ----------

function drawCloseButton(ctx, hovered, t) {
  const b = CLOSE;
  const cx = b.x + b.w / 2;
  const cy = b.y + b.h / 2;
  ctx.beginPath();
  ctx.arc(cx + 1.5, cy + 2, b.w / 2 + 1, 0, TAU);
  ctx.fillStyle = rgba(C.ink, 0.55);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx, cy, b.w / 2, 0, TAU);
  ctx.fillStyle = hovered ? brass(ctx, cx - 16, cy - 16, cx + 16, cy + 16) : brassV(ctx, cy - 16, cy + 16);
  ctx.fill();
  ctx.strokeStyle = rgba(C.ink, 0.88);
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, b.w / 2 - 4.5, 0, TAU);
  ctx.strokeStyle = rgba(C.bone, hovered ? 0.5 : 0.24);
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.lineCap = 'round';
  const q = 5.5;
  line(ctx, cx - q + 0.8, cy - q + 1.2, cx + q + 0.8, cy + q + 1.2, rgba(C.ink, 0.45), 3.4);
  line(ctx, cx + q + 0.8, cy - q + 1.2, cx - q + 0.8, cy + q + 1.2, rgba(C.ink, 0.45), 3.4);
  line(ctx, cx - q, cy - q, cx + q, cy + q, hovered ? '#fff4d0' : C.ink, 3.2);
  line(ctx, cx + q, cy - q, cx - q, cy + q, hovered ? '#fff4d0' : C.ink, 3.2);
  if (hovered) {
    ctx.beginPath();
    ctx.arc(cx, cy, b.w / 2 + 5, 0, TAU);
    ctx.strokeStyle = rgba(C.amberGlow, 0.35 + 0.15 * Math.sin(t * 5));
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }
}

function drawPanel(ctx, title, t, pointer) {
  const { x, y, w, h } = P;
  ctx.save();
  ctx.shadowColor = rgba(C.ink, 0.72);
  ctx.shadowBlur = 28;
  ctx.shadowOffsetY = 12;
  fillRR(ctx, x - 6, y - 6, w + 12, h + 12, 16, brass(ctx, x, y, x + w, y + h));
  ctx.restore();
  fillRR(ctx, x - 6, y - 6, w + 12, h + 12, 16, null, rgba(C.ink, 0.92), 2.4);
  fillRR(ctx, x - 2, y - 2, w + 4, h + 4, 12, null, rgba(C.bone, 0.28), 1);
  for (const [bx, by] of [[x, y], [x + w, y], [x, y + h], [x + w, y + h]]) bolt(ctx, bx, by, 3.4);

  // Dark teal leather body.
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, '#17343c');
  g.addColorStop(0.32, '#10262e');
  g.addColorStop(0.74, '#0c1c23');
  g.addColorStop(1, '#071217');
  fillRR(ctx, x + 4, y + 4, w - 8, h - 8, 9, g, rgba(C.ink, 0.9), 2.2);
  fillRR(ctx, x + 8, y + 8, w - 16, h - 16, 7, null, rgba(C.brass, 0.7), 1.8);
  fillRR(ctx, x + 13, y + 13, w - 26, h - 26, 5, null, rgba(C.brassBright, 0.28), 1);

  // Subtle tooled-leather diagonal stitches.
  ctx.save();
  rr(ctx, x + 14, y + 14, w - 28, h - 28, 5);
  ctx.clip();
  ctx.strokeStyle = rgba(C.bone, 0.028);
  ctx.lineWidth = 1;
  for (let i = -h; i < w + h; i += 26) {
    ctx.beginPath();
    ctx.moveTo(x + 14 + i, y + 14);
    ctx.lineTo(x + 14 + i + h, y + 14 + h);
    ctx.stroke();
  }
  // Header band.
  const hg = ctx.createLinearGradient(0, y + 14, 0, y + 64);
  hg.addColorStop(0, rgba(C.teal, 0.55));
  hg.addColorStop(0.55, rgba(C.tealDeep, 0.65));
  hg.addColorStop(1, rgba(C.ink, 0.5));
  ctx.fillStyle = hg;
  ctx.fillRect(x + 14, y + 14, w - 28, 48);
  ctx.restore();
  line(ctx, x + 16, y + 62, x + w - 16, y + 62, rgba(C.ink, 0.75), 2.4);
  line(ctx, x + 16, y + 64, x + w - 16, y + 64, rgba(C.brass, 0.75), 1.4);
  line(ctx, x + 60, y + 65.5, x + w - 60, y + 65.5, rgba(C.brassBright, 0.22), 1);
  for (const dx of [x + 34, x + w - 34]) {
    ctx.beginPath();
    ctx.arc(dx, y + 63.5, 2.4, 0, TAU);
    ctx.fillStyle = C.brass;
    ctx.fill();
  }

  // Title: shrink long titles so they clear the close button and panel edges.
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'center';
  const titleStr = String(title).toUpperCase();
  const maxTitleW = w - 132;
  let titleSize = 20;
  let titleGap = 1.4;
  for (; titleSize > 11; titleSize -= 0.5) {
    titleGap = Math.min(1.4, titleSize * 0.07);
    ctx.font = `700 ${titleSize}px Georgia, serif`;
    let tw = -titleGap;
    for (const ch of titleStr) tw += ctx.measureText(ch).width + titleGap;
    if (tw <= maxTitleW) break;
  }
  const titleY = 44 + (20 - titleSize) * 0.35;
  ctx.fillStyle = rgba(C.ink, 0.65);
  spacedText(ctx, titleStr, x + w / 2 + 1, y + titleY + 1.5, titleGap);
  ctx.fillStyle = C.bone;
  spacedText(ctx, titleStr, x + w / 2, y + titleY, titleGap);
  line(ctx, x + 40, y + 51, x + w - 40, y + 51, rgba(C.bone, 0.14), 1);

  drawCloseButton(ctx, Boolean(pointer && hitButton(CLOSE, pointer.x, pointer.y)), t);
}

// ---------- Action buttons ----------

function drawKeypadKey(ctx, b, hovered, pressed, t) {
  const cx = b.x + b.w / 2;
  const cy = b.y + b.h / 2;
  const r = b.w / 2;
  ctx.beginPath();
  ctx.arc(cx + 1.6, cy + 2.8, r, 0, TAU);
  ctx.fillStyle = rgba(C.ink, 0.55);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, TAU);
  const g = ctx.createRadialGradient(cx - r * 0.35, cy - r * 0.45, 2, cx, cy, r);
  if (b.action === 'clear') {
    g.addColorStop(0, '#e7a48e');
    g.addColorStop(0.35, '#b75c46');
    g.addColorStop(0.75, '#6f2f22');
    g.addColorStop(1, '#2c120d');
  } else if (b.action === 'enter') {
    g.addColorStop(0, '#f3dc9d');
    g.addColorStop(0.35, C.brassBright);
    g.addColorStop(0.72, C.brass);
    g.addColorStop(1, '#4a3618');
  } else {
    g.addColorStop(0, hovered ? '#f7e7ba' : '#e3d2a4');
    g.addColorStop(0.4, hovered ? C.brassBright : C.brass);
    g.addColorStop(0.8, C.brassDark);
    g.addColorStop(1, '#2b1e0d');
  }
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = rgba(C.ink, 0.9);
  ctx.lineWidth = 2.2;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, r - 4.5, 0, TAU);
  ctx.strokeStyle = rgba(C.ink, 0.34);
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, r - 7, Math.PI * 1.05, Math.PI * 1.48);
  ctx.strokeStyle = rgba(C.bone, hovered ? 0.65 : 0.42);
  ctx.lineWidth = 1.6;
  ctx.stroke();
  if (hovered) {
    ctx.beginPath();
    ctx.arc(cx, cy, r + 4, 0, TAU);
    ctx.strokeStyle = rgba(C.amberGlow, 0.36 + 0.16 * Math.sin(t * 6));
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  const big = b.label === 'ENTER' ? '700 11px Georgia, serif' : b.label === 'C' ? '700 21px Georgia, serif' : '700 25px Georgia, serif';
  ctx.font = big;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = rgba(C.bone, 0.36);
  ctx.fillText(b.label, cx + 1, cy + 2.2);
  ctx.fillStyle = b.action === 'clear' ? '#fff0df' : C.ink;
  ctx.fillText(b.label, cx, cy + 1.2);
}

function drawTriButton(ctx, b, hovered, t) {
  fillRR(ctx, b.x + 1.5, b.y + 2.5, b.w, b.h, 7, rgba(C.ink, 0.5));
  fillRR(ctx, b.x, b.y, b.w, b.h, 7, hovered ? brass(ctx, b.x, b.y, b.x + b.w, b.y + b.h) : brassV(ctx, b.y, b.y + b.h), rgba(C.ink, 0.9), 2);
  fillRR(ctx, b.x + 3, b.y + 3, b.w - 6, b.h - 6, 5, null, rgba(C.bone, hovered ? 0.42 : 0.22), 1);
  const cx = b.x + b.w / 2;
  const cy = b.y + b.h / 2;
  const dir = b.kind === 'triUp' ? -1 : 1;
  ctx.beginPath();
  ctx.moveTo(cx, cy + dir * 8.5);
  ctx.lineTo(cx - 11, cy - dir * 6);
  ctx.lineTo(cx + 11, cy - dir * 6);
  ctx.closePath();
  ctx.fillStyle = rgba(C.ink, 0.36);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx - 0.6, cy + dir * 7.5);
  ctx.lineTo(cx - 10, cy - dir * 5.4);
  ctx.lineTo(cx + 11, cy - dir * 5.4);
  ctx.closePath();
  ctx.fillStyle = hovered ? '#fff1c8' : C.ink;
  ctx.fill();
}

function drawActionButton(ctx, b, hovered, t) {
  const primary = b.kind === 'brass';
  fillRR(ctx, b.x + 2, b.y + 3.5, b.w, b.h, 9, rgba(C.ink, 0.55));
  let g;
  if (primary) {
    g = hovered ? brass(ctx, b.x, b.y, b.x + b.w, b.y + b.h) : brassV(ctx, b.y, b.y + b.h);
  } else {
    g = ctx.createLinearGradient(0, b.y, 0, b.y + b.h);
    g.addColorStop(0, hovered ? '#29515b' : '#1c3b43');
    g.addColorStop(1, hovered ? '#112a31' : '#0a1b21');
  }
  fillRR(ctx, b.x, b.y, b.w, b.h, 9, g, primary ? rgba(C.ink, 0.9) : rgba(C.brass, 0.8), primary ? 2.2 : 1.8);
  fillRR(ctx, b.x + 4, b.y + 4, b.w - 8, b.h - 8, 6, null, primary ? rgba(C.bone, 0.38) : rgba(C.fog, 0.14), 1);
  if (hovered) {
    fillRR(ctx, b.x - 3, b.y - 3, b.w + 6, b.h + 6, 11, null, rgba(C.amberGlow, 0.4 + 0.16 * Math.sin(t * 6)), 2);
  }
  const label = String(b.label || '').toUpperCase();
  ctx.font = primary ? '700 16px Georgia, serif' : '700 14px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const ly = b.y + b.h / 2 + 1;
  if (primary) {
    ctx.fillStyle = rgba(C.bone, 0.4);
    ctx.fillText(label, b.x + b.w / 2 + 1, ly + 1.6);
    ctx.fillStyle = C.ink;
    ctx.fillText(label, b.x + b.w / 2, ly);
  } else {
    ctx.fillStyle = rgba(C.ink, 0.6);
    ctx.fillText(label, b.x + b.w / 2 + 1, ly + 1.4);
    ctx.fillStyle = hovered ? C.bone : C.fog;
    ctx.fillText(label, b.x + b.w / 2, ly);
  }
}

// ---------- Keypad ----------

function drawKeypadOverlay(ctx, state, t, pointer, btns) {
  const entry = state.keypad && typeof state.keypad.entry === 'string' ? state.keypad.entry : '';
  const lx = 470;
  const ly = 160;
  const lw = 340;
  const lh = 56;
  fillRR(ctx, lx + 2, ly + 4, lw, lh, 8, rgba(C.ink, 0.55));
  fillRR(ctx, lx - 5, ly - 5, lw + 10, lh + 10, 9, brass(ctx, lx, ly, lx + lw, ly + lh), rgba(C.ink, 0.9), 2);
  fillRR(ctx, lx, ly, lw, lh, 5, '#0c1a10', rgba(C.ink, 0.9), 2);
  const lg = ctx.createLinearGradient(0, ly, 0, ly + lh);
  lg.addColorStop(0, '#1c3321');
  lg.addColorStop(0.35, '#2a482e');
  lg.addColorStop(1, '#14271a');
  fillRR(ctx, lx + 3, ly + 3, lw - 6, lh - 6, 3, lg);
  // Faint LCD scan lines and glass sheen.
  ctx.save();
  rr(ctx, lx + 3, ly + 3, lw - 6, lh - 6, 3);
  ctx.clip();
  for (let yy = ly + 7; yy < ly + lh - 3; yy += 4) line(ctx, lx + 3, yy, lx + lw - 3, yy, rgba(C.ink, 0.1), 1);
  const sheen = ctx.createLinearGradient(lx, ly, lx + lw, ly + lh);
  sheen.addColorStop(0, rgba(C.bone, 0.16));
  sheen.addColorStop(0.32, rgba(C.bone, 0.02));
  sheen.addColorStop(0.7, rgba(C.bone, 0));
  sheen.addColorStop(1, rgba(C.bone, 0.08));
  ctx.fillStyle = sheen;
  ctx.fillRect(lx, ly, lw, lh);
  ctx.restore();

  ctx.font = '700 34px "Courier New", Courier, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let i = 0; i < 4; i += 1) {
    const ch = entry[i] || null;
    const cx = lx + 72 + i * 65.5;
    const cy = ly + lh / 2 + 1;
    if (ch !== null) {
      ctx.fillStyle = 'rgba(2,10,4,0.55)';
      ctx.fillText(ch, cx + 1.6, cy + 2);
      ctx.fillStyle = '#ffe9a8';
      ctx.fillText(ch, cx, cy);
    } else {
      ctx.fillStyle = rgba(C.amberGlow, 0.26);
      ctx.fillText('\u00b7', cx, cy - 2);
    }
  }
  // Blinking cursor after the last entered digit.
  if (entry.length < 4 && Math.sin(t * 5) > -0.2) {
    const cx = lx + 72 + entry.length * 65.5 + 20;
    ctx.fillStyle = rgba(C.amberGlow, 0.72);
    ctx.fillRect(cx, ly + 15, 3, lh - 28);
  }
  text(ctx, 'LATCH CODE', lx + lw / 2, ly + lh + 18, '600 10px Georgia, serif', rgba(C.brassBright, 0.62), 'center');

  for (const b of btns) drawKeypadKey(ctx, b, Boolean(pointer && hitButton(b, pointer.x, pointer.y)), false, t);
  text(ctx, 'Enter the four digits from the signal chart, then press ENTER.', P.x + P.w / 2, 547, 'italic 12px Georgia, serif', rgba(C.fog, 0.62), 'center');
}

// ---------- Wall safe ----------

function drawSafeOverlay(ctx, state, t, pointer, btns) {
  const digits = state.safe && Array.isArray(state.safe.digits) ? state.safe.digits : [0, 0, 0];
  const filled = state.safe && Number.isFinite(state.safe.filled) ? state.safe.filled : 0;
  const active = filled < 3 ? clamp(filled, 0, 2) : -1;
  const centers = [502, 640, 778];
  const byAction = new Map(btns.map((b) => [b.action, b]));

  for (let i = 0; i < 3; i += 1) {
    const cx = centers[i];
    const d = ((digits[i] | 0) % 10 + 10) % 10;
    const isActive = i === active;
    // Backplate and window frame.
    fillRR(ctx, cx - 59, 194, 118, 124, 10, brassV(ctx, 194, 318), rgba(C.ink, 0.92), 2.2);
    fillRR(ctx, cx - 55, 198, 110, 116, 7, null, rgba(C.bone, 0.24), 1.2);
    fillRR(ctx, cx - 51, 202, 102, 108, 6, '#071014', rgba(C.ink, 0.9), 2);
    // Drum shading.
    const dg = ctx.createLinearGradient(0, 202, 0, 310);
    dg.addColorStop(0, '#0a1418');
    dg.addColorStop(0.22, '#2b3a3d');
    dg.addColorStop(0.48, '#3b4c4e');
    dg.addColorStop(0.62, '#2b3a3d');
    dg.addColorStop(1, '#070f13');
    fillRR(ctx, cx - 47, 206, 94, 100, 4, dg);
    ctx.save();
    rr(ctx, cx - 47, 206, 94, 100, 4);
    ctx.clip();
    ctx.font = '700 56px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = rgba(C.fog, 0.2);
    ctx.fillText(String((d + 9) % 10), cx, 218);
    ctx.fillText(String((d + 1) % 10), cx, 296);
    ctx.fillStyle = 'rgba(2,6,8,0.65)';
    ctx.fillText(String(d), cx + 2, 259);
    ctx.fillStyle = isActive ? '#ffe9a8' : C.bone;
    ctx.fillText(String(d), cx, 257);
    // Glass reflection.
    const gl = ctx.createLinearGradient(cx - 47, 206, cx + 47, 306);
    gl.addColorStop(0, rgba(C.bone, 0.16));
    gl.addColorStop(0.3, rgba(C.bone, 0.02));
    gl.addColorStop(0.72, rgba(C.fog, 0));
    gl.addColorStop(1, rgba(C.fog, 0.13));
    ctx.fillStyle = gl;
    ctx.fillRect(cx - 47, 206, 94, 100);
    const fg = ctx.createLinearGradient(0, 206, 0, 224);
    fg.addColorStop(0, rgba(C.ink, 0.65));
    fg.addColorStop(1, rgba(C.ink, 0));
    ctx.fillStyle = fg;
    ctx.fillRect(cx - 47, 206, 94, 20);
    ctx.restore();
    // Little wheel index ticks.
    for (const sy of [238, 276]) line(ctx, cx - 43, sy, cx - 38, sy, rgba(C.amber, 0.55), 1.6);
    line(ctx, cx + 38, 256, cx + 43, 256, rgba(C.amber, 0.55), 1.6);

    const glow = 0.55 + 0.25 * Math.sin(t * 4.2 + i);
    if (isActive) {
      fillRR(ctx, cx - 62, 191, 124, 130, 12, null, rgba(C.amberGlow, glow), 3.2);
      fillRR(ctx, cx - 68, 185, 136, 142, 16, null, rgba(C.amber, 0.18), 5);
      text(ctx, 'SET', cx, 187, '700 8px Georgia, serif', rgba(C.amberGlow, 0.85), 'center');
    }
    drawTriButton(ctx, byAction.get(`safeUp:${i}`), Boolean(pointer && hitButton(byAction.get(`safeUp:${i}`), pointer.x, pointer.y)), t);
    drawTriButton(ctx, byAction.get(`safeDown:${i}`), Boolean(pointer && hitButton(byAction.get(`safeDown:${i}`), pointer.x, pointer.y)), t);
  }
  for (const action of ['clear', 'enter']) {
    const b = byAction.get(action);
    drawActionButton(ctx, b, Boolean(pointer && hitButton(b, pointer.x, pointer.y)), t);
  }
  text(ctx, 'Turn each wheel, then pull.', P.x + P.w / 2, 502, 'italic 14px Georgia, serif', rgba(C.bone, 0.72), 'center');
  // Small decorative latch groove.
  line(ctx, 476, 516, 596, 516, rgba(C.brass, 0.3), 1);
  line(ctx, 684, 516, 804, 516, rgba(C.brass, 0.3), 1);
  ctx.beginPath();
  ctx.arc(640, 516, 3, 0, TAU);
  ctx.fillStyle = rgba(C.brass, 0.65);
  ctx.fill();
}

// ---------- Word lock ----------

function drawWordOverlay(ctx, state, t, pointer, btns) {
  const letters = state.word && Array.isArray(state.word.letters) ? state.word.letters : [0, 0, 0, 0];
  const focus = state.word && Number.isFinite(state.word.focus) ? state.word.focus : 0;
  const centers = [466, 582, 698, 814];
  const byAction = new Map(btns.map((b) => [b.action, b]));

  for (let i = 0; i < 4; i += 1) {
    const cx = centers[i];
    const v = (((letters[i] | 0) % 26) + 26) % 26;
    const ch = String.fromCharCode(65 + v);
    const prev = String.fromCharCode(65 + ((v + 25) % 26));
    const next = String.fromCharCode(65 + ((v + 1) % 26));
    const isFocus = i === focus;
    fillRR(ctx, cx - 53, 194, 106, 120, 10, brassV(ctx, 194, 314), rgba(C.ink, 0.92), 2.2);
    fillRR(ctx, cx - 49, 198, 98, 112, 7, null, rgba(C.bone, 0.24), 1.2);
    fillRR(ctx, cx - 45, 202, 90, 104, 6, '#071014', rgba(C.ink, 0.9), 2);
    const dg = ctx.createLinearGradient(0, 202, 0, 306);
    dg.addColorStop(0, '#081115');
    dg.addColorStop(0.22, '#2a3538');
    dg.addColorStop(0.5, '#3d494a');
    dg.addColorStop(0.66, '#2b3638');
    dg.addColorStop(1, '#070e12');
    fillRR(ctx, cx - 41, 206, 82, 96, 4, dg);
    ctx.save();
    rr(ctx, cx - 41, 206, 82, 96, 4);
    ctx.clip();
    ctx.font = '700 58px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = rgba(C.fog, 0.18);
    ctx.fillText(prev, cx, 219);
    ctx.fillText(next, cx, 295);
    ctx.fillStyle = 'rgba(2,6,8,0.65)';
    ctx.fillText(ch, cx + 2, 261);
    ctx.fillStyle = isFocus ? '#ffe9a8' : C.brassBright;
    ctx.fillText(ch, cx, 259);
    const gl = ctx.createLinearGradient(cx - 41, 206, cx + 41, 302);
    gl.addColorStop(0, rgba(C.bone, 0.16));
    gl.addColorStop(0.3, rgba(C.bone, 0.02));
    gl.addColorStop(0.7, rgba(C.fog, 0));
    gl.addColorStop(1, rgba(C.fog, 0.12));
    ctx.fillStyle = gl;
    ctx.fillRect(cx - 41, 206, 82, 96);
    const fg = ctx.createLinearGradient(0, 206, 0, 224);
    fg.addColorStop(0, rgba(C.ink, 0.65));
    fg.addColorStop(1, rgba(C.ink, 0));
    ctx.fillStyle = fg;
    ctx.fillRect(cx - 41, 206, 82, 20);
    ctx.restore();
    if (isFocus) {
      const glow = 0.6 + 0.25 * Math.sin(t * 4.4);
      fillRR(ctx, cx - 56, 191, 112, 126, 12, null, rgba(C.amberGlow, glow), 3.2);
      fillRR(ctx, cx - 62, 185, 124, 138, 16, null, rgba(C.amber, 0.18), 5);
      text(ctx, 'FOCUS', cx, 186, '700 8px Georgia, serif', rgba(C.amberGlow, 0.85), 'center');
    }
    const up = byAction.get(`wordUp:${i}`);
    const down = byAction.get(`wordDown:${i}`);
    drawTriButton(ctx, up, Boolean(pointer && hitButton(up, pointer.x, pointer.y)), t);
    drawTriButton(ctx, down, Boolean(pointer && hitButton(down, pointer.x, pointer.y)), t);
  }
  for (const action of ['clear', 'enter']) {
    const b = byAction.get(action);
    drawActionButton(ctx, b, Boolean(pointer && hitButton(b, pointer.x, pointer.y)), t);
  }

  if (state.radioHeard) {
    const sx = 394;
    const sy = 436;
    const sw = 492;
    const sh = 106;
    fillRR(ctx, sx, sy, sw, sh, 7, rgba(C.ink, 0.55), rgba(C.brass, 0.75), 1.6);
    fillRR(ctx, sx + 4, sy + 4, sw - 8, sh - 8, 5, null, rgba(C.brassBright, 0.18), 1);
    ctx.font = '700 10px Georgia, serif';
    ctx.fillStyle = rgba(C.amber, 0.86);
    spacedText(ctx, 'RADIO TRANSCRIPT', P.x + P.w / 2, sy + 22, 2);
    line(ctx, sx + 80, sy + 28, sx + sw - 80, sy + 28, rgba(C.amber, 0.32), 1);
    drawWrapped(ctx, TEXT.RADIO_BROADCAST, P.x + P.w / 2, sy + 52, sw - 48, 22, 'italic 16px Georgia, serif', C.amberGlow);
  } else {
    text(ctx, 'Line up the watchword, then press ENTER.', P.x + P.w / 2, 478, 'italic 14px Georgia, serif', rgba(C.bone, 0.68), 'center');
  }
}

// ---------- Info cards ----------

function drawFlagsOverlay(ctx, state, t) {
  const sx = 408;
  const ex = 872;
  const sy = 176;
  const ey = 176;
  const cy = 266;
  const sagAt = (x) => {
    const u = clamp((x - sx) / (ex - sx), 0, 1);
    const a = (1 - u) * (1 - u);
    const b = 2 * (1 - u) * u;
    const c = u * u;
    return a * sy + b * cy + c * ey;
  };
  // Rope shadow and rope.
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(sx + 2, sy + 5);
  ctx.quadraticCurveTo(642, cy + 6, ex + 2, ey + 5);
  ctx.strokeStyle = rgba(C.ink, 0.5);
  ctx.lineWidth = 6.5;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(sx, sy);
  ctx.quadraticCurveTo(640, cy, ex, ey);
  ctx.strokeStyle = '#3b2d1b';
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.strokeStyle = '#ad8e5d';
  ctx.lineWidth = 3.4;
  ctx.stroke();
  ctx.setLineDash([5, 5]);
  ctx.strokeStyle = rgba(C.bone, 0.38);
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.setLineDash([]);
  bolt(ctx, sx, sy, 4);
  bolt(ctx, ex, ey, 4);

  const flags = [
    { kind: 'pennant', caption: 'red pennant', cx: 470 },
    { kind: 'cross', caption: 'blue cross', cx: 583 },
    { kind: 'stripe', caption: 'yellow stripe', cx: 696 },
    { kind: 'diamond', caption: 'green diamond', cx: 809 },
  ];
  flags.forEach((f, i) => {
    const w = 94;
    const h = 118;
    const top = sagAt(f.cx) + 9;
    const left = f.cx - w / 2;
    // Hanger cords.
    ctx.strokeStyle = '#9b8054';
    ctx.lineWidth = 2;
    for (const hx of [left + 10, left + w - 10]) {
      ctx.beginPath();
      ctx.moveTo(hx, sagAt(hx));
      ctx.lineTo(hx, top + 3);
      ctx.stroke();
    }
    ctx.save();
    ctx.translate(3, 5);
    drawFlagGlyph(ctx, f.kind, w, h, t, i * 1.35, false);
    ctx.fillStyle = rgba(C.ink, 0.36);
    ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.translate(left, top);
    drawFlagGlyph(ctx, f.kind, w, h, t, i * 1.35, true);
    ctx.restore();
    for (const hx of [left + 10, left + w - 10]) {
      ctx.beginPath();
      ctx.arc(hx, top + 3, 2.8, 0, TAU);
      ctx.fillStyle = rgba(C.ink, 0.7);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(hx, top + 3, 2.5, 0, TAU);
      ctx.strokeStyle = C.brassBright;
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
    text(ctx, f.caption, f.cx, 382, '700 15px Georgia, serif', C.bone, 'center');
    line(ctx, f.cx - 30, 391, f.cx + 30, 391, rgba(C.brass, 0.65), 1.4);
  });

  text(ctx, 'HOIST ORDER  -  LEFT TO RIGHT', 640, 430, '700 10px Georgia, serif', rgba(C.brassBright, 0.8), 'center');
  line(ctx, 486, 440, 794, 440, rgba(C.brass, 0.32), 1);
  drawWrapped(ctx, 'Each flag stands for one digit. The signal chart in the watchroom spells out the code.', 640, 472, 430, 22, 'italic 14px Georgia, serif', rgba(C.fog, 0.82));
}

function drawChartOverlay(ctx) {
  const x = 424;
  const y = 154;
  const w = 432;
  const h = 384;
  ctx.save();
  ctx.shadowColor = rgba(C.ink, 0.6);
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 6;
  const pg = ctx.createLinearGradient(x, y, x + w * 0.35, y + h);
  pg.addColorStop(0, '#f4e8c8');
  pg.addColorStop(0.42, '#e4d4ae');
  pg.addColorStop(1, '#bda67a');
  fillRR(ctx, x, y, w, h, 4, pg);
  ctx.restore();
  fillRR(ctx, x, y, w, h, 4, null, rgba(C.ink, 0.85), 2.2);
  ctx.strokeStyle = rgba(C.brassDark, 0.6);
  ctx.lineWidth = 1.2;
  ctx.strokeRect(x + 10, y + 9, w - 20, h - 18);
  // Creases and foxing.
  line(ctx, x + w * 0.5, y + 6, x + w * 0.5 + 1, y + h - 6, rgba(C.ink, 0.1), 1.4);
  line(ctx, x + 8, y + 118, x + w - 8, y + 117, rgba(C.ink, 0.08), 1.2);
  const fox = ctx.createRadialGradient(x + w - 44, y + 34, 3, x + w - 44, y + 34, 34);
  fox.addColorStop(0, rgba(C.ember, 0.16));
  fox.addColorStop(1, rgba(C.ember, 0));
  ctx.fillStyle = fox;
  ctx.fillRect(x + w - 90, y, 90, 80);
  ctx.fillStyle = rgba(C.brassDark, 0.16);
  ctx.fillRect(x + 6, y + h - 14, w - 12, 9);

  // Tacks.
  for (const [bx, by] of [[x + 16, y + 16], [x + w - 16, y + 16], [x + 16, y + h - 16], [x + w - 16, y + h - 16]]) bolt(ctx, bx, by, 3.6);

  ctx.font = '700 26px Georgia, serif';
  ctx.fillStyle = rgba(C.ink, 0.86);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  spacedText(ctx, 'SIGNAL CHART', x + w / 2, y + 42, 2.4);
  line(ctx, x + 42, y + 51, x + w - 42, y + 51, rgba(C.ink, 0.66), 2);
  line(ctx, x + 72, y + 55, x + w - 72, y + 55, rgba(C.ink, 0.3), 1);

  text(ctx, 'FLAG', x + 62, y + 74, '700 9px Georgia, serif', rgba(C.ink, 0.62), 'left');
  text(ctx, 'DIGIT', x + w - 62, y + 74, '700 9px Georgia, serif', rgba(C.ink, 0.62), 'right');

  const kinds = ['pennant', 'cross', 'stripe', 'diamond'];
  const digits = ['4', '1', '9', '2'];
  const rowY = [y + 104, y + 174, y + 244, y + 314];
  for (let i = 0; i < 4; i += 1) {
    const cy = rowY[i];
    if (i % 2 === 0) {
      ctx.fillStyle = rgba(C.brassDark, 0.075);
      ctx.fillRect(x + 26, cy - 31, w - 52, 62);
    }
    const fw = 76;
    const fh = 54;
    ctx.save();
    ctx.translate(x + 42, cy - fh / 2);
    drawFlagGlyph(ctx, kinds[i], fw, fh, 0, 0, false);
    ctx.restore();
    ctx.save();
    ctx.setLineDash([2, 5]);
    line(ctx, x + 138, cy + 1, x + w - 104, cy + 1, rgba(C.ink, 0.42), 1.6);
    ctx.restore();
    // Worn stencil digit with two bridge breaks.
    ctx.font = '800 42px "Courier New", Courier, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const dx = x + w - 64;
    ctx.fillStyle = rgba(C.bone, 0.55);
    ctx.fillText(digits[i], dx + 2, cy + 3);
    ctx.fillStyle = rgba(C.ink, 0.9);
    ctx.fillText(digits[i], dx, cy + 1);
    ctx.fillStyle = 'rgba(222,206,168,0.9)';
    ctx.fillRect(dx - 17, cy - 9, 34, 2.2);
    ctx.fillRect(dx - 12, cy + 11, 24, 2.2);
    if (i < 3) line(ctx, x + 36, cy + 33, x + w - 36, cy + 33, rgba(C.ink, 0.15), 1);
  }
  text(ctx, 'Hoist order: read the flags from left to right.', x + w / 2, y + h - 24, 'italic 12px Georgia, serif', rgba(C.ink, 0.62), 'center');
}

function drawTidesOverlay(ctx) {
  const x = 440;
  const y = 156;
  const w = 400;
  const h = 380;
  ctx.save();
  ctx.shadowColor = rgba(C.ink, 0.6);
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 6;
  const pg = ctx.createLinearGradient(x, y, x + w * 0.3, y + h);
  pg.addColorStop(0, '#f7eed8');
  pg.addColorStop(0.5, '#e8dabd');
  pg.addColorStop(1, '#c6b188');
  fillRR(ctx, x, y, w, h, 4, pg);
  ctx.restore();
  fillRR(ctx, x, y, w, h, 4, null, rgba(C.ink, 0.85), 2.2);
  ctx.strokeStyle = rgba(C.tealDeep, 0.55);
  ctx.lineWidth = 1.3;
  ctx.strokeRect(x + 11, y + 10, w - 22, h - 20);
  // Fold crease and edge shading.
  line(ctx, x + w * 0.52, y + 8, x + w * 0.52 - 2, y + h - 8, rgba(C.ink, 0.08), 1.6);
  const dg = ctx.createLinearGradient(0, y + h - 40, 0, y + h - 4);
  dg.addColorStop(0, rgba(C.brassDark, 0));
  dg.addColorStop(1, rgba(C.brassDark, 0.22));
  ctx.fillStyle = dg;
  ctx.fillRect(x + 4, y + h - 40, w - 8, 36);
  // Tape at the top corners.
  for (const [tx, rot] of [[x + 46, -0.32], [x + w - 46, 0.28]]) {
    ctx.save();
    ctx.translate(tx, y + 5);
    ctx.rotate(rot);
    ctx.fillStyle = rgba(C.fog, 0.42);
    ctx.fillRect(-24, -7, 48, 14);
    line(ctx, -21, -5, 21, -5, rgba(C.bone, 0.42), 1);
    line(ctx, -21, 5, 21, 5, rgba(C.ink, 0.16), 1);
    ctx.restore();
  }

  ctx.font = '700 20px Georgia, serif';
  ctx.fillStyle = rgba(C.tealDeep, 0.95);
  spacedText(ctx, 'SABLE POINT TIDES', x + w / 2, y + 48, 1.8);
  line(ctx, x + 36, y + 59, x + w - 36, y + 59, rgba(C.tealDeep, 0.68), 2);
  line(ctx, x + 64, y + 64, x + w - 64, y + 64, rgba(C.tealDeep, 0.28), 1);

  const rows = [['MON', '03:17'], ['TUE', '04:15'], ['WED', '05:26'], ['THU', '06:08']];
  const baseY = [y + 108, y + 166, y + 224, y + 282];
  for (let i = 0; i < 4; i += 1) {
    const by = baseY[i];
    const hot = i === 1;
    text(ctx, rows[i][0], x + 58, by, '700 22px "Courier New", Courier, monospace', hot ? C.red : rgba(C.ink, 0.9), 'left');
    ctx.save();
    ctx.setLineDash([2, 6]);
    line(ctx, x + 118, by - 7, x + w - 118, by - 7, rgba(C.ink, 0.3), 1.6);
    ctx.restore();
    text(ctx, rows[i][1], x + w - 58, by, '700 24px "Courier New", Courier, monospace', hot ? C.red : rgba(C.ink, 0.92), 'right');
  }
  // Red wax-pencil double ring around Tuesday.
  const rcx = x + w / 2;
  const rcy = y + 158;
  ctx.save();
  ctx.translate(rcx, rcy);
  ctx.rotate(-0.022);
  ctx.beginPath();
  ctx.ellipse(0, 0, w / 2 - 35, 28, 0, 0, TAU);
  ctx.fillStyle = rgba(C.red, 0.06);
  ctx.fill();
  ctx.strokeStyle = rgba(C.red, 0.9);
  ctx.lineWidth = 3.2;
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(1.5, -1, w / 2 - 29, 31, 0.012, Math.PI * 0.94, Math.PI * 2.03);
  ctx.strokeStyle = rgba(C.red, 0.52);
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.restore();

  // Handwritten note and arrow pointing back to the ring.
  ctx.save();
  ctx.translate(x + w - 86, y + 326);
  ctx.rotate(-0.04);
  text(ctx, 'the tide stopped here', 0, 0, 'italic 700 18px Georgia, serif', rgba(C.red, 0.94), 'right');
  ctx.beginPath();
  ctx.moveTo(-196, 9);
  ctx.quadraticCurveTo(-140, 13, -92, 10);
  ctx.strokeStyle = rgba(C.red, 0.62);
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.restore();
  ctx.beginPath();
  ctx.moveTo(rcx + 143, rcy + 28);
  ctx.quadraticCurveTo(rcx + 172, rcy + 64, x + w - 186, y + 312);
  ctx.strokeStyle = rgba(C.red, 0.68);
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + w - 186, y + 312);
  ctx.lineTo(x + w - 196, y + 300);
  ctx.moveTo(x + w - 186, y + 312);
  ctx.lineTo(x + w - 172, y + 302);
  ctx.strokeStyle = rgba(C.red, 0.75);
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, 'HIGH WATER TABLE  -  SABLE POINT', x + w / 2, y + h - 24, '600 9px Georgia, serif', rgba(C.ink, 0.55), 'center');
}

function drawClockOverlay(ctx, state, t) {
  const cx = 640;
  const cy = 300;
  const R = 108;
  const unlocked = Boolean(state && state.clockUnlocked);

  ctx.beginPath();
  ctx.arc(cx + 4, cy + 7, R + 7, 0, TAU);
  ctx.fillStyle = rgba(C.ink, 0.5);
  ctx.fill();
  // Brass bezel.
  ctx.beginPath();
  ctx.arc(cx, cy, R + 7, 0, TAU);
  ctx.fillStyle = brass(ctx, cx - R - 7, cy - R - 7, cx + R + 7, cy + R + 7);
  ctx.fill();
  ctx.strokeStyle = rgba(C.ink, 0.92);
  ctx.lineWidth = 2.6;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, R + 2, 0, TAU);
  ctx.strokeStyle = rgba(C.bone, 0.3);
  ctx.lineWidth = 1.4;
  ctx.stroke();
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * TAU + 0.26;
    bolt(ctx, cx + Math.cos(a) * (R + 4), cy + Math.sin(a) * (R + 4), 2.8);
  }
  // Face.
  const fr = R - 6;
  const fg = ctx.createRadialGradient(cx - 26, cy - 30, 8, cx, cy, fr);
  fg.addColorStop(0, '#f8f0dc');
  fg.addColorStop(0.55, '#e6dabd');
  fg.addColorStop(0.88, '#c2b089');
  fg.addColorStop(1, '#8e7b58');
  ctx.beginPath();
  ctx.arc(cx, cy, fr, 0, TAU);
  ctx.fillStyle = fg;
  ctx.fill();
  ctx.strokeStyle = rgba(C.ink, 0.8);
  ctx.lineWidth = 2.4;
  ctx.stroke();

  // Minute and hour ticks.
  for (let i = 0; i < 60; i += 1) {
    const a = (i / 60) * TAU - Math.PI / 2;
    const big = i % 5 === 0;
    const r1 = fr - (big ? 13 : 6);
    const r2 = fr - 3;
    line(ctx, cx + Math.cos(a) * r1, cy + Math.sin(a) * r1, cx + Math.cos(a) * r2, cy + Math.sin(a) * r2, big ? rgba(C.ink, 0.86) : rgba(C.ink, 0.36), big ? 2.2 : 1);
  }
  ctx.font = '700 22px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let n = 1; n <= 12; n += 1) {
    const a = (n / 12) * TAU - Math.PI / 2;
    const nr = fr - 28;
    ctx.fillStyle = rgba(C.ink, 0.9);
    ctx.fillText(String(n), cx + Math.cos(a) * nr, cy + Math.sin(a) * nr + 0.5);
  }
  // Small inner ring.
  ctx.beginPath();
  ctx.arc(cx, cy, fr - 44, 0, TAU);
  ctx.strokeStyle = rgba(C.ink, 0.25);
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // Hands at 4:15: hour just past 4, minute at 3.
  const hourA = ((4 + 15 / 60) / 12) * TAU - Math.PI / 2;
  const minA = (15 / 60) * TAU - Math.PI / 2;
  const hand = (a, len, w, color, tail, offX = 0, offY = 0) => {
    ctx.beginPath();
    ctx.moveTo(cx + offX + Math.cos(a) * -tail, cy + offY + Math.sin(a) * -tail);
    ctx.lineTo(cx + offX + Math.cos(a + Math.PI / 2) * w, cy + offY + Math.sin(a + Math.PI / 2) * w);
    ctx.lineTo(cx + offX + Math.cos(a) * len, cy + offY + Math.sin(a) * len);
    ctx.lineTo(cx + offX + Math.cos(a - Math.PI / 2) * w, cy + offY + Math.sin(a - Math.PI / 2) * w);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    if (offX === 0) {
      ctx.strokeStyle = rgba(C.ink, 0.72);
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
  };
  hand(hourA, 48, 6.2, rgba(C.ink, 0.22), 8, 2.5, 3.5);
  hand(minA, 72, 4.4, rgba(C.ink, 0.22), 12, 2.5, 3.5);
  hand(hourA, 48, 6.2, '#1a252b', 8);
  hand(minA, 72, 4.4, '#1a252b', 12);
  ctx.beginPath();
  ctx.arc(cx, cy, 8, 0, TAU);
  ctx.fillStyle = brass(ctx, cx - 8, cy - 8, cx + 8, cy + 8);
  ctx.fill();
  ctx.strokeStyle = rgba(C.ink, 0.88);
  ctx.lineWidth = 1.8;
  ctx.stroke();
  bolt(ctx, cx, cy, 3.6);

  // Keyhole plate at the bottom of the dial.
  fillRR(ctx, cx - 11, cy + 60, 22, 24, 5, brassV(ctx, cy + 60, cy + 84), rgba(C.ink, 0.85), 1.4);
  ctx.beginPath();
  ctx.arc(cx, cy + 69, 4, 0, TAU);
  ctx.fillStyle = C.ink;
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx - 2.3, cy + 70);
  ctx.lineTo(cx + 2.3, cy + 70);
  ctx.lineTo(cx + 3.4, cy + 80);
  ctx.lineTo(cx - 3.4, cy + 80);
  ctx.closePath();
  ctx.fillStyle = C.ink;
  ctx.fill();
  bolt(ctx, cx - 8, cy + 63.5, 1.1);
  bolt(ctx, cx + 8, cy + 63.5, 1.1);

  // Glass glints over the face.
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, fr, 0, TAU);
  ctx.clip();
  ctx.beginPath();
  ctx.moveTo(cx - 72, cy - 28);
  ctx.lineTo(cx - 28, cy - 78);
  ctx.lineTo(cx - 8, cy - 78);
  ctx.lineTo(cx - 72, cy - 6);
  ctx.closePath();
  ctx.fillStyle = rgba(C.bone, 0.3);
  ctx.fill();
  const gl = ctx.createLinearGradient(cx - fr, cy - fr, cx + fr, cy + fr);
  gl.addColorStop(0, rgba(C.bone, 0.16));
  gl.addColorStop(0.35, rgba(C.bone, 0.02));
  gl.addColorStop(1, rgba(C.fog, 0.1));
  ctx.fillStyle = gl;
  ctx.fillRect(cx - fr, cy - fr, fr * 2, fr * 2);
  ctx.restore();

  if (unlocked) {
    // String and pinned paper tag below the clock.
    const pinX = cx;
    const pinY = cy + R + 32;
    line(ctx, cx, cy + R + 6, pinX, pinY, '#bda77d', 1.8);
    ctx.save();
    ctx.translate(pinX, pinY);
    ctx.rotate(-0.018 + Math.sin(t * 1.3) * 0.01);
    ctx.shadowColor = rgba(C.ink, 0.6);
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 4;
    const tg = ctx.createLinearGradient(0, 0, 0, 88);
    tg.addColorStop(0, '#f7edd4');
    tg.addColorStop(1, '#cfbc94');
    ctx.beginPath();
    ctx.moveTo(-116, 0);
    ctx.lineTo(116, 0);
    ctx.lineTo(130, 44);
    ctx.lineTo(116, 88);
    ctx.lineTo(-116, 88);
    ctx.lineTo(-130, 44);
    ctx.closePath();
    ctx.fillStyle = tg;
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = rgba(C.ink, 0.82);
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.strokeStyle = rgba(C.brassDark, 0.45);
    ctx.lineWidth = 1.2;
    ctx.strokeRect(-108, 8, 216, 72);
    text(ctx, 'When the tide stops,', 0, 39, 'italic 700 19px Georgia, serif', rgba(C.ink, 0.9), 'center');
    text(ctx, 'the safe keeps the hour.', 0, 66, 'italic 700 19px Georgia, serif', rgba(C.ink, 0.9), 'center');
    ctx.restore();
    ctx.beginPath();
    ctx.arc(pinX, pinY, 6.5, 0, TAU);
    ctx.fillStyle = rgba(C.ink, 0.5);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(pinX, pinY - 1, 5.6, 0, TAU);
    const rg = ctx.createRadialGradient(pinX - 2, pinY - 3, 1, pinX, pinY - 1, 6);
    rg.addColorStop(0, '#f08d7f');
    rg.addColorStop(0.5, C.red);
    rg.addColorStop(1, '#7a211d');
    ctx.fillStyle = rg;
    ctx.fill();
    ctx.strokeStyle = rgba(C.ink, 0.8);
    ctx.lineWidth = 1.2;
    ctx.stroke();
  } else {
    text(ctx, 'The tide clock is stopped at 4:15.', P.x + P.w / 2, 474, 'italic 700 18px Georgia, serif', rgba(C.bone, 0.86), 'center');
    text(ctx, 'A small keyhole waits beneath the bezel.', P.x + P.w / 2, 502, 'italic 15px Georgia, serif', rgba(C.fog, 0.72), 'center');
  }
}

function drawHintOverlay(ctx, state, t) {
  const cx = 640;
  const cy = 266;
  const fl = 0.9 + 0.06 * Math.sin(t * 11.3) + 0.035 * Math.sin(t * 17.9 + 1.1);

  // Warm halo.
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const halo = ctx.createRadialGradient(cx, cy, 12, cx, cy, 168);
  halo.addColorStop(0, rgba(C.amberGlow, 0.42 * fl));
  halo.addColorStop(0.34, rgba(C.amber, 0.2 * fl));
  halo.addColorStop(0.68, rgba(C.ember, 0.06 * fl));
  halo.addColorStop(1, rgba(C.amber, 0));
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(cx, cy, 168, 0, TAU);
  ctx.fill();
  ctx.restore();

  // Hanging ring and cap.
  ctx.beginPath();
  ctx.arc(cx, cy - 66, 11, 0, TAU);
  ctx.strokeStyle = C.brassDark;
  ctx.lineWidth = 4.4;
  ctx.stroke();
  ctx.strokeStyle = C.brassBright;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy - 78, 4.6, 0, TAU);
  ctx.fillStyle = brass(ctx, cx - 5, cy - 83, cx + 5, cy - 73);
  ctx.fill();
  ctx.strokeStyle = rgba(C.ink, 0.85);
  ctx.lineWidth = 1.4;
  ctx.stroke();
  // Cap.
  ctx.beginPath();
  ctx.moveTo(cx - 30, cy - 34);
  ctx.lineTo(cx + 30, cy - 34);
  ctx.lineTo(cx + 19, cy - 52);
  ctx.lineTo(cx - 19, cy - 52);
  ctx.closePath();
  ctx.fillStyle = brass(ctx, cx - 30, cy - 52, cx + 30, cy - 34);
  ctx.fill();
  ctx.strokeStyle = rgba(C.ink, 0.88);
  ctx.lineWidth = 2;
  ctx.stroke();
  fillRR(ctx, cx - 23, cy - 38, 46, 7, 3, brassV(ctx, cy - 38, cy - 31), rgba(C.ink, 0.82), 1.2);

  // Glass chimney with flame.
  ctx.beginPath();
  ctx.moveTo(cx - 22, cy - 30);
  ctx.lineTo(cx + 22, cy - 30);
  ctx.lineTo(cx + 36, cy + 46);
  ctx.lineTo(cx - 36, cy + 46);
  ctx.closePath();
  const glass = ctx.createLinearGradient(cx - 36, 0, cx + 36, 0);
  glass.addColorStop(0, rgba(C.amberGlow, 0.16));
  glass.addColorStop(0.25, rgba(C.amber, 0.28 * fl));
  glass.addColorStop(0.5, rgba(C.amberGlow, 0.46 * fl));
  glass.addColorStop(0.78, rgba(C.amber, 0.24 * fl));
  glass.addColorStop(1, rgba(C.amberGlow, 0.12));
  ctx.fillStyle = glass;
  ctx.fill();
  ctx.strokeStyle = rgba(C.fog, 0.62);
  ctx.lineWidth = 2;
  ctx.stroke();
  // Flame.
  ctx.save();
  ctx.translate(cx, cy + 24);
  ctx.scale(fl, fl);
  const fg = ctx.createRadialGradient(0, -14, 2, 0, -12, 28);
  fg.addColorStop(0, '#fffbe8');
  fg.addColorStop(0.3, C.amberGlow);
  fg.addColorStop(0.65, C.amber);
  fg.addColorStop(1, rgba(C.ember, 0.1));
  ctx.fillStyle = fg;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(-14, -9, -11, -24, 1, -38);
  ctx.bezierCurveTo(12, -23, 14, -8, 0, 0);
  ctx.fill();
  ctx.restore();
  line(ctx, cx, cy + 38, cx, cy + 26, '#24170d', 3);
  // Guard wires.
  for (const dx of [-16, 0, 16]) {
    line(ctx, cx + dx, cy - 30, cx + dx * 1.45, cy + 46, rgba(C.ink, 0.62), 2.4);
  }
  line(ctx, cx - 29, cy + 8, cx + 29, cy + 8, rgba(C.ink, 0.5), 2);
  ctx.beginPath();
  ctx.moveTo(cx - 20, cy - 28);
  ctx.lineTo(cx - 27, cy + 10);
  ctx.strokeStyle = rgba(C.bone, 0.36);
  ctx.lineWidth = 2;
  ctx.stroke();
  // Base.
  fillRR(ctx, cx - 37, cy + 44, 74, 15, 5, brassV(ctx, cy + 44, cy + 59), rgba(C.ink, 0.9), 2);
  fillRR(ctx, cx - 44, cy + 57, 88, 11, 4, brassV(ctx, cy + 57, cy + 68), rgba(C.ink, 0.9), 2);
  bolt(ctx, cx - 32, cy + 51, 2.2);
  bolt(ctx, cx + 32, cy + 51, 2.2);

  // Message.
  ctx.font = '700 10px Georgia, serif';
  ctx.fillStyle = rgba(C.brassBright, 0.8);
  spacedText(ctx, 'THE LAMP SAYS', cx, 374, 2.2);
  line(ctx, cx - 130, 383, cx - 64, 383, rgba(C.brass, 0.42), 1);
  line(ctx, cx + 64, 383, cx + 130, 383, rgba(C.brass, 0.42), 1);
  ctx.beginPath();
  ctx.arc(cx, 383, 2.4, 0, TAU);
  ctx.fillStyle = C.brass;
  ctx.fill();
  const msg = state.overlay && state.overlay.text ? state.overlay.text : 'Keep looking. The station keeps its secrets close.';
  drawWrapped(ctx, msg, cx, 414, 440, 27, 'italic 18px Georgia, serif', C.amberGlow);
}

function formatTime(sec) {
  const total = Math.max(0, Math.floor(Number(sec) || 0));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function drawVictoryOverlay(ctx, state, t, pointer) {
  const cx = P.x + P.w / 2;
  ctx.font = '700 32px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = rgba(C.ink, 0.7);
  ctx.fillText(TEXT.VICTORY_TITLE, cx + 2, 198);
  ctx.fillStyle = C.brassBright;
  ctx.fillText(TEXT.VICTORY_TITLE, cx, 196);

  line(ctx, cx - 168, 214, cx - 22, 214, rgba(C.brass, 0.7), 1.6);
  line(ctx, cx + 22, 214, cx + 168, 214, rgba(C.brass, 0.7), 1.6);
  ctx.save();
  ctx.translate(cx, 214);
  ctx.rotate(Math.PI / 4);
  ctx.fillStyle = C.brassBright;
  ctx.fillRect(-4, -4, 8, 8);
  ctx.strokeStyle = rgba(C.ink, 0.8);
  ctx.lineWidth = 1.2;
  ctx.strokeRect(-4, -4, 8, 8);
  ctx.restore();

  drawWrapped(ctx, TEXT.VICTORY_BODY, cx, 250, 456, 25, '16px Georgia, serif', C.bone);

  // Stats plaques.
  const stats = [
    { x: 452, w: 172, label: 'TIME', value: formatTime(state.elapsed) },
    { x: 656, w: 172, label: 'WRONG TRIES', value: String(Math.max(0, state.wrong | 0)) },
  ];
  for (const s of stats) {
    fillRR(ctx, s.x, 378, s.w, 64, 7, rgba(C.ink, 0.55), rgba(C.brass, 0.62), 1.6);
    fillRR(ctx, s.x + 4, 382, s.w - 8, 56, 5, null, rgba(C.brassBright, 0.16), 1);
    ctx.font = '700 9px Georgia, serif';
    ctx.fillStyle = rgba(C.brassBright, 0.85);
    spacedText(ctx, s.label, s.x + s.w / 2, 398, 1.5);
    ctx.font = '700 24px "Courier New", Courier, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = C.bone;
    ctx.fillText(s.value, s.x + s.w / 2, 424);
  }

  const btn = { ...AGAIN, kind: 'brass', label: 'Play again' };
  drawActionButton(ctx, btn, Boolean(pointer && hitButton(btn, pointer.x, pointer.y)), t);
  text(ctx, 'The light is yours now.', cx, 474, 'italic 13px Georgia, serif', rgba(C.fog, 0.7), 'center');
}

// ---------- Entry point ----------

const TITLES = {
  keypad: 'DESK DRAWER - FOUR-DIGIT LATCH',
  safe: 'WALL SAFE - THREE-NUMBER DIAL',
  word: 'WATCHROOM DOOR - FOUR-LETTER WATCHWORD',
  flags: 'SIGNAL FLAGS',
  chart: 'SIGNAL CHART',
  tides: 'SABLE POINT TIDES',
  clock: 'TIDE CLOCK',
  hint: 'A WORD FROM THE LAMP',
  victory: 'THE WATCH IS KEPT',
};

export function drawOverlay(ctx, state, t, env) {
  if (!state || !state.overlay) return;
  const tt = Number.isFinite(t) ? t : 0;
  const kind = state.overlay.kind;
  const pointer = pointerOf(env);
  const btns = actionButtons(kind);
  const byAction = new Map(btns.map((b) => [b.action, b]));

  ctx.save();
  // Dim only the room; the inventory tray below y=640 stays visible.
  ctx.fillStyle = 'rgba(4,9,10,0.72)';
  ctx.fillRect(0, 0, 1280, 640);
  // Subtle warm pool behind the panel to lift it off the room.
  const lift = ctx.createRadialGradient(640, 330, 80, 640, 330, 520);
  lift.addColorStop(0, rgba(C.teal, 0.22));
  lift.addColorStop(0.6, rgba(C.tealDeep, 0.1));
  lift.addColorStop(1, rgba(C.ink, 0));
  ctx.fillStyle = lift;
  ctx.fillRect(0, 0, 1280, 640);

  drawPanel(ctx, TITLES[kind] || 'THE TIDE KEEPER', tt, pointer);

  if (kind === 'keypad') drawKeypadOverlay(ctx, state, tt, pointer, btns);
  else if (kind === 'safe') drawSafeOverlay(ctx, state, tt, pointer, btns);
  else if (kind === 'word') drawWordOverlay(ctx, state, tt, pointer, btns);
  else if (kind === 'flags') drawFlagsOverlay(ctx, state, tt);
  else if (kind === 'chart') drawChartOverlay(ctx);
  else if (kind === 'tides') drawTidesOverlay(ctx);
  else if (kind === 'clock') drawClockOverlay(ctx, state, tt);
  else if (kind === 'hint') drawHintOverlay(ctx, state, tt);
  else if (kind === 'victory') drawVictoryOverlay(ctx, state, tt, pointer);

  // Redraw close (and victory's Play again) glow above content edge cases.
  if (kind === 'victory') {
    const btn = byAction.get('again');
    if (btn && pointer && hitButton(btn, pointer.x, pointer.y)) {
      fillRR(ctx, btn.x - 3, btn.y - 3, btn.w + 6, btn.h + 6, 11, null, rgba(C.amberGlow, 0.36 + 0.16 * Math.sin(tt * 6)), 2);
    }
  }
  ctx.restore();
}
