import { COLORS as C, ROOM, TEXT } from './config.js';
import { drawItemIcon } from './art-props.js';

const INV = ROOM.inventory;
const TAU = Math.PI * 2;
const ITEM_ORDER = ['cassette', 'key', 'fuse'];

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

function brassV(ctx, y0, y1) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, '#f0d28e');
  g.addColorStop(0.26, C.brassBright);
  g.addColorStop(0.55, C.brass);
  g.addColorStop(0.84, C.brassDark);
  g.addColorStop(1, '#352511');
  return g;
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

function inRect(r, x, y) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

function ptrOf(pointer, env) {
  if (pointer && Number.isFinite(pointer.x) && Number.isFinite(pointer.y)) return pointer;
  if (env && env.mouse && Number.isFinite(env.mouse.x) && Number.isFinite(env.mouse.y)) return env.mouse;
  return null;
}

function slotRect(i) {
  return { x: INV.slotX + i * (INV.slotW + INV.slotGap), y: INV.slotY, w: INV.slotW, h: INV.slotH };
}

function hintRect() {
  return { x: INV.hintX, y: INV.hintY, w: INV.hintW, h: INV.hintH };
}

function drawTrayBase(ctx) {
  const y = INV.y;
  // Oxblood leather band.
  let g = ctx.createLinearGradient(0, y, 0, 720);
  g.addColorStop(0, '#341519');
  g.addColorStop(0.18, '#421a1c');
  g.addColorStop(0.55, '#2c1013');
  g.addColorStop(0.86, '#1b090c');
  g.addColorStop(1, '#0f0507');
  ctx.fillStyle = g;
  ctx.fillRect(0, y, 1280, 720 - y);

  // Leather grain and soft vertical sheen.
  for (let x = 0; x < 1280; x += 46) {
    line(ctx, x + 7, y + 9, x + 4, 716, rgba(C.ink, 0.16), 1);
    line(ctx, x + 8.2, y + 9, x + 5.2, 716, rgba(C.bone, 0.022), 1);
  }
  const sheen = ctx.createLinearGradient(0, y, 0, 720);
  sheen.addColorStop(0, rgba(C.bone, 0.07));
  sheen.addColorStop(0.3, rgba(C.bone, 0));
  sheen.addColorStop(0.8, rgba(C.ink, 0.08));
  sheen.addColorStop(1, rgba(C.ink, 0.4));
  ctx.fillStyle = sheen;
  ctx.fillRect(0, y, 1280, 720 - y);
  // Tooled stitching near the lower edge.
  ctx.save();
  ctx.setLineDash([5, 5]);
  line(ctx, 14, 713, 1266, 713, rgba(C.brass, 0.24), 1.4);
  ctx.restore();

  // Brass top rail.
  g = ctx.createLinearGradient(0, y, 0, y + 8);
  g.addColorStop(0, '#f2d996');
  g.addColorStop(0.28, C.brassBright);
  g.addColorStop(0.62, C.brass);
  g.addColorStop(1, '#3a2914');
  ctx.fillStyle = g;
  ctx.fillRect(0, y, 1280, 8);
  line(ctx, 0, y + 1.2, 1280, y + 1.2, rgba(C.bone, 0.55), 1.2);
  line(ctx, 0, y + 8.4, 1280, y + 8.4, rgba(C.ink, 0.85), 2.2);
  line(ctx, 0, y + 10.6, 1280, y + 10.6, rgba(C.brass, 0.28), 1);
  for (let x = 32; x < 1280; x += 64) bolt(ctx, x, y + 4.4, 2.2);
}

function drawFoundPlaque(ctx) {
  const x = 28;
  const y = 663;
  const w = 98;
  const h = 32;
  fillRR(ctx, x + 1.5, y + 2.5, w, h, 5, rgba(C.ink, 0.55));
  fillRR(ctx, x - 2, y - 2, w + 4, h + 4, 6, brassV(ctx, y - 2, y + h + 2), rgba(C.ink, 0.9), 1.8);
  fillRR(ctx, x + 1, y + 1, w - 2, h - 2, 4, rgba(C.ink, 0.78), rgba(C.brassBright, 0.42), 1);
  fillRR(ctx, x + 4, y + 4, w - 8, h - 8, 3, null, rgba(C.brass, 0.36), 1);
  bolt(ctx, x + 7, y + h / 2, 2);
  bolt(ctx, x + w - 7, y + h / 2, 2);
  ctx.font = '700 12px Georgia, serif';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = rgba(C.ink, 0.6);
  spacedText(ctx, 'FOUND', x + w / 2 + 0.8, y + 21, 2.4);
  ctx.fillStyle = C.bone;
  spacedText(ctx, 'FOUND', x + w / 2, y + 20, 2.4);
}

function drawSlots(ctx, state, t, pointer) {
  const owned = ITEM_ORDER.filter((id) => state && state.items && state.items[id]);
  const selected = state ? state.selected : null;
  const pulse = 0.65 + 0.35 * Math.sin(t * 4.2);

  for (let i = 0; i < INV.slots; i += 1) {
    const s = slotRect(i);
    const cx = s.x + s.w / 2;
    const cy = s.y + s.h / 2;
    const item = owned[i] || null;
    const hovered = Boolean(pointer && inRect(s, pointer.x, pointer.y));
    const isSel = Boolean(item && selected === item);

    // Recessed well.
    fillRR(ctx, s.x + 1.5, s.y + 2.5, s.w, s.h, 6, rgba(C.ink, 0.55));
    const wg = ctx.createLinearGradient(0, s.y, 0, s.y + s.h);
    wg.addColorStop(0, '#0d0607');
    wg.addColorStop(0.35, '#1b0b0d');
    wg.addColorStop(0.7, '#2b1215');
    wg.addColorStop(1, '#190a0c');
    fillRR(ctx, s.x, s.y, s.w, s.h, 6, wg, rgba(C.ink, 0.94), 1.8);
    fillRR(ctx, s.x + 3, s.y + 3, s.w - 6, s.h - 6, 4, null, rgba(C.brass, 0.34), 1.2);
    line(ctx, s.x + 8, s.y + 4.4, s.x + s.w - 8, s.y + 4.4, rgba(C.ink, 0.65), 1.2);

    if (item) {
      if (isSel) {
        const gg = ctx.createRadialGradient(cx, cy, 2, cx, cy, 36);
        gg.addColorStop(0, rgba(C.amberGlow, 0.42));
        gg.addColorStop(0.5, rgba(C.amber, 0.2));
        gg.addColorStop(1, rgba(C.amber, 0));
        fillRR(ctx, s.x + 2, s.y + 2, s.w - 4, s.h - 4, 5, gg);
        fillRR(ctx, s.x + 1.2, s.y + 1.2, s.w - 2.4, s.h - 2.4, 6, null, rgba(C.amberGlow, 0.72 + 0.22 * pulse), 2.4);
        fillRR(ctx, s.x - 3, s.y - 3, s.w + 6, s.h + 6, 9, null, rgba(C.amber, 0.2 + 0.16 * pulse), 4);
      }
      ctx.save();
      ctx.shadowColor = rgba(C.ink, 0.6);
      ctx.shadowBlur = 5;
      ctx.shadowOffsetY = 2;
      drawItemIcon(ctx, item, cx, cy + 1.5, 42);
      ctx.restore();
    } else {
      // Empty well: faint center stud.
      ctx.beginPath();
      ctx.arc(cx, cy, 2.2, 0, TAU);
      ctx.fillStyle = rgba(C.brass, 0.14);
      ctx.fill();
    }

    // Hover veil and brass highlight.
    if (hovered) {
      fillRR(ctx, s.x, s.y, s.w, s.h, 6, rgba(C.amberGlow, 0.09));
      fillRR(ctx, s.x, s.y, s.w, s.h, 6, null, rgba(C.bone, 0.72), 2);
      fillRR(ctx, s.x - 2, s.y - 2, s.w + 4, s.h + 4, 8, null, rgba(C.amberGlow, 0.26 + 0.14 * pulse), 2);
    }

    // Slot index number.
    ctx.font = '700 9px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = rgba(C.ink, 0.7);
    ctx.fillText(String(i + 1), s.x + 7.8, s.y + 14.2);
    ctx.fillStyle = rgba(C.brassBright, isSel ? 0.95 : 0.5);
    ctx.fillText(String(i + 1), s.x + 7, s.y + 13.4);
  }
}

function drawHintButton(ctx, state, t, pointer) {
  const h = hintRect();
  const ready = Boolean(state && state.hint && state.hint.ready);
  const hovered = Boolean(pointer && inRect(h, pointer.x, pointer.y));
  const pulse = 0.72 + 0.28 * Math.sin(t * 3.6);

  if (ready) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const gg = ctx.createRadialGradient(h.x + h.w / 2, h.y + h.h / 2, 8, h.x + h.w / 2, h.y + h.h / 2, 106);
    gg.addColorStop(0, rgba(C.amberGlow, 0.42 * pulse));
    gg.addColorStop(0.42, rgba(C.amber, 0.2 * pulse));
    gg.addColorStop(1, rgba(C.amber, 0));
    ctx.fillStyle = gg;
    ctx.beginPath();
    ctx.ellipse(h.x + h.w / 2, h.y + h.h / 2, 106, 64, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  fillRR(ctx, h.x + 1.5, h.y + 2.5, h.w, h.h, 8, rgba(C.ink, 0.55));
  let g;
  if (ready) {
    g = brassV(ctx, h.y, h.y + h.h);
  } else {
    g = ctx.createLinearGradient(0, h.y, 0, h.y + h.h);
    g.addColorStop(0, '#22353b');
    g.addColorStop(0.5, '#15262c');
    g.addColorStop(1, '#0a171c');
  }
  fillRR(ctx, h.x, h.y, h.w, h.h, 8, g, ready ? rgba(C.ink, 0.92) : rgba(C.brass, 0.48), ready ? 2.2 : 1.6);
  fillRR(ctx, h.x + 3.5, h.y + 3.5, h.w - 7, h.h - 7, 6, null, ready ? rgba(C.bone, 0.36) : rgba(C.fog, 0.12), 1.1);

  // Small brass lantern icon.
  const lx = h.x + 27;
  const ly = h.y + 22;
  const fl = 0.9 + 0.07 * Math.sin(t * 11.1) + 0.04 * Math.sin(t * 17.3 + 0.8);
  if (ready) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const lg = ctx.createRadialGradient(lx, ly + 1, 1, lx, ly + 1, 24);
    lg.addColorStop(0, rgba(C.amberGlow, 0.62 * fl));
    lg.addColorStop(0.5, rgba(C.amber, 0.22 * fl));
    lg.addColorStop(1, rgba(C.amber, 0));
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.arc(lx, ly + 1, 24, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
  // Handle.
  ctx.beginPath();
  ctx.arc(lx, ly - 13, 4.4, Math.PI, 0);
  ctx.strokeStyle = ready ? C.brassDark : rgba(C.fogDim, 0.7);
  ctx.lineWidth = 2;
  ctx.stroke();
  // Cap.
  ctx.beginPath();
  ctx.moveTo(lx - 8.5, ly - 9);
  ctx.lineTo(lx + 8.5, ly - 9);
  ctx.lineTo(lx + 5.5, ly - 14);
  ctx.lineTo(lx - 5.5, ly - 14);
  ctx.closePath();
  ctx.fillStyle = ready ? C.brassDark : '#44565b';
  ctx.fill();
  ctx.strokeStyle = rgba(C.ink, 0.85);
  ctx.lineWidth = 1.2;
  ctx.stroke();
  // Glass body.
  const bg = ctx.createLinearGradient(0, ly - 8, 0, ly + 11);
  if (ready) {
    bg.addColorStop(0, '#fff2c2');
    bg.addColorStop(0.45, C.amberGlow);
    bg.addColorStop(1, C.ember);
  } else {
    bg.addColorStop(0, '#3d5055');
    bg.addColorStop(0.5, '#22343a');
    bg.addColorStop(1, '#101d21');
  }
  ctx.beginPath();
  ctx.moveTo(lx - 6.5, ly - 8);
  ctx.lineTo(lx + 6.5, ly - 8);
  ctx.lineTo(lx + 8.5, ly + 11);
  ctx.lineTo(lx - 8.5, ly + 11);
  ctx.closePath();
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.strokeStyle = ready ? rgba(C.ink, 0.7) : rgba(C.fogDim, 0.6);
  ctx.lineWidth = 1.3;
  ctx.stroke();
  if (ready) {
    ctx.beginPath();
    ctx.ellipse(lx, ly + 3, 2.5, 4.8 * fl, 0, 0, TAU);
    ctx.fillStyle = '#fffbe8';
    ctx.fill();
  }
  line(ctx, lx, ly - 8, lx, ly + 11, ready ? rgba(C.brassDark, 0.8) : rgba(C.ink, 0.55), 1.4);
  // Base.
  fillRR(ctx, lx - 9, ly + 10, 18, 4, 1.5, ready ? C.brassDark : '#3a4a4f', rgba(C.ink, 0.85), 1);

  // Label.
  ctx.font = '700 14px Georgia, serif';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = ready ? rgba(C.ink, 0.42) : rgba(C.ink, 0.6);
  spacedText(ctx, 'HINT', h.x + 78 + 0.8, h.y + 29.2, 2.6);
  ctx.fillStyle = ready ? C.ink : rgba(C.fogDim, 0.86);
  spacedText(ctx, 'HINT', h.x + 78, h.y + 28, 2.6);

  if (ready) {
    fillRR(ctx, h.x - 3, h.y - 3, h.w + 6, h.h + 6, 10, null, rgba(C.amberGlow, 0.2 + 0.2 * pulse), 2.4);
  }
  if (hovered) {
    fillRR(ctx, h.x, h.y, h.w, h.h, 8, rgba(C.bone, 0.08));
    fillRR(ctx, h.x - 2, h.y - 2, h.w + 4, h.h + 4, 10, null, rgba(C.amberGlow, 0.62 + 0.18 * pulse), 2);
  }
}

function drawObjective(ctx) {
  const str = TEXT.OBJECTIVE || '';
  ctx.font = '600 12.5px Georgia, serif';
  const tw = ctx.measureText(str).width;
  ctx.font = '700 9.5px Georgia, serif';
  const lw = ctx.measureText('OBJECTIVE').width + 10 * 1.8;
  const total = Math.min(940, Math.max(520, lw + tw + 68));
  const x = 640 - total / 2;
  const y = 6;
  const h = 25;

  fillRR(ctx, x, y, total, h, 6, rgba(C.ink, 0.58), rgba(C.brass, 0.5), 1.3);
  fillRR(ctx, x + 3, y + 3, total - 6, h - 6, 4, null, rgba(C.brassBright, 0.14), 1);
  // Tiny lamp dot at the left.
  ctx.beginPath();
  ctx.arc(x + 16, y + h / 2, 5.5, 0, TAU);
  ctx.fillStyle = rgba(C.amber, 0.18);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x + 16, y + h / 2, 2.6, 0, TAU);
  ctx.fillStyle = C.amberGlow;
  ctx.fill();
  const ty = y + 16.5;
  const lx = x + 28;
  ctx.font = '700 9.5px Georgia, serif';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = rgba(C.brassBright, 0.88);
  spacedTextAt(ctx, 'OBJECTIVE', lx, ty, 1.8);
  line(ctx, lx + lw + 6, y + 7, lx + lw + 6, y + h - 7, rgba(C.brass, 0.4), 1);
  ctx.font = '600 12.5px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = rgba(C.fog, 0.94);
  ctx.fillText(str, lx + lw + 18, ty, total - (lx - x) - lw - 34);
}

function spacedTextAt(ctx, str, x, y, gap) {
  ctx.textAlign = 'left';
  for (const ch of str) {
    ctx.fillText(ch, x, y);
    x += ctx.measureText(ch).width + gap;
  }
}

function drawToast(ctx, state) {
  const toast = state && state.toast;
  if (!toast || !toast.text) return;
  const elapsed = Number(state.elapsed) || 0;
  const until = Number(toast.until);
  if (!Number.isFinite(until)) return;
  const rem = until - elapsed;
  if (rem <= 0) return;
  const alpha = clamp(rem / 0.5, 0, 1);
  const R = ROOM.toast;
  ctx.save();
  ctx.globalAlpha = alpha;
  fillRR(ctx, R.x + 3, R.y + 4, R.w, R.h, 8, rgba(C.ink, 0.55));
  const g = ctx.createLinearGradient(0, R.y, 0, R.y + R.h);
  g.addColorStop(0, 'rgba(20,42,49,0.96)');
  g.addColorStop(0.55, 'rgba(12,28,34,0.96)');
  g.addColorStop(1, 'rgba(6,16,20,0.96)');
  fillRR(ctx, R.x, R.y, R.w, R.h, 8, g, rgba(C.brass, 0.82), 1.8);
  fillRR(ctx, R.x + 3.5, R.y + 3.5, R.w - 7, R.h - 7, 5, null, rgba(C.brassBright, 0.2), 1);
  // Accent bar and end diamonds.
  ctx.fillStyle = C.amberGlow;
  ctx.fillRect(R.x + 15, R.y + 9, 3, R.h - 18);
  ctx.beginPath();
  ctx.arc(R.x + R.w - 17, R.y + R.h / 2, 2.6, 0, TAU);
  ctx.fillStyle = rgba(C.brassBright, 0.7);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(R.x + 25, R.y + R.h / 2, 2.2, 0, TAU);
  ctx.fillStyle = rgba(C.amber, 0.7);
  ctx.fill();
  ctx.font = '600 13.5px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = rgba(C.ink, 0.65);
  ctx.fillText(toast.text, R.x + R.w / 2 + 3, R.y + R.h / 2 + 2, R.w - 64);
  ctx.fillStyle = C.bone;
  ctx.fillText(toast.text, R.x + R.w / 2 + 2, R.y + R.h / 2 + 1, R.w - 64);
  ctx.restore();
}

function drawTooltip(ctx, env, pointer) {
  const label = env && env.hoverLabel;
  if (!label) return;
  const p = ptrOf(pointer, env);
  if (!p) return;
  ctx.save();
  ctx.font = '600 12.5px Georgia, serif';
  const tw = ctx.measureText(String(label)).width;
  const w = tw + 24;
  const h = 26;
  let x = p.x + 16;
  let y = p.y - h - 14;
  if (x + w > 1272) x = p.x - w - 14;
  x = clamp(x, 8, 1280 - w - 8);
  if (y < 38) y = p.y + 24;
  y = clamp(y, 38, 716 - h);
  fillRR(ctx, x + 2, y + 3, w, h, 5, rgba(C.ink, 0.55));
  fillRR(ctx, x, y, w, h, 5, 'rgba(8,19,24,0.95)', rgba(C.brass, 0.85), 1.4);
  fillRR(ctx, x + 2.5, y + 2.5, w - 5, h - 5, 3.5, null, rgba(C.brassBright, 0.18), 1);
  ctx.beginPath();
  ctx.arc(x + 11, y + h / 2, 2.2, 0, TAU);
  ctx.fillStyle = C.amberGlow;
  ctx.fill();
  ctx.font = '600 12.5px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = C.bone;
  ctx.fillText(String(label), x + 16, y + h / 2 + 0.5);
  ctx.restore();
}

export function drawUi(ctx, state, t, env, pointer) {
  const tt = Number.isFinite(t) ? t : 0;
  const p = ptrOf(pointer, env);
  ctx.save();
  drawTrayBase(ctx);
  drawFoundPlaque(ctx);
  drawSlots(ctx, state, tt, p);
  // Tiny controls hint in the open leather area.
  ctx.font = '600 11px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = rgba(C.ink, 0.55);
  ctx.fillText('Click to look  -  Esc to close', 814.6, 689.4);
  ctx.fillStyle = rgba(C.fog, 0.55);
  ctx.fillText('Click to look  -  Esc to close', 814, 688);
  drawHintButton(ctx, state, tt, p);
  drawObjective(ctx);
  drawToast(ctx, state);
  drawTooltip(ctx, env, p);
  ctx.restore();
}
