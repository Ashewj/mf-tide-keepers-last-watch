import { FIELD, STEP, ROOM, TEXT, ITEMS } from './config.js';
import {
  createPuzzle,
  tick,
  drainEvents,
  openHotspot,
  overlayAction,
  keyDown,
  selectItem,
  clearSelection,
} from './puzzle.js';
import { hitTestHotspot, HOTSPOTS } from './hotspots.js';
import { createAudio } from './audio.js';
import { drawRoom } from './art-room.js';
import { drawProps } from './art-props.js';
import { drawOverlay, overlayButtonAt, overlayHoverLabel } from './overlays.js';
import { drawUi } from './ui.js';
import { SHOT_NAMES, stageShot } from './shots.js';

const W = FIELD.width;
const H = FIELD.height;
const ITEM_ORDER = ['cassette', 'key', 'fuse'];

function setError(message) {
  try {
    document.body.dataset.error = String(message || 'Unknown error');
  } catch {
    /* body may not exist yet */
  }
}

window.addEventListener('error', (event) => {
  setError((event && event.message) || 'Script error');
});
window.addEventListener('unhandledrejection', (event) => {
  const reason = event && event.reason;
  setError((reason && reason.message) || String(reason || 'Unhandled rejection'));
});

function boot() {
  const canvas = document.getElementById('game');
  if (!canvas) throw new Error('Canvas #game not found');
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');
  canvas.width = W;
  canvas.height = H;

  const statusEl = document.getElementById('status');
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  const seedRaw = params.get('seed');
  const seed = seedRaw !== null && seedRaw !== '' && Number.isFinite(Number(seedRaw)) ? Number(seedRaw) : null;

  const state = createPuzzle();
  if (shot && SHOT_NAMES.includes(shot)) stageShot(shot, state);

  const audio = createAudio();
  let audioUnlocked = false;
  function unlockAudio() {
    if (audioUnlocked) return;
    audioUnlocked = true;
    try {
      audio.unlock();
    } catch {
      /* audio is optional */
    }
  }

  function flushEvents() {
    const events = drainEvents(state);
    for (const ev of events) {
      try {
        audio.play(ev);
      } catch {
        /* audio is optional */
      }
    }
  }

  // ----- Canvas scaling (letterboxed 16:9) -----
  function fitCanvas() {
    const sw = Math.max(1, window.innerWidth || W);
    const sh = Math.max(1, window.innerHeight || H);
    const scale = Math.min(sw / W, sh / H);
    canvas.style.width = `${W * scale}px`;
    canvas.style.height = `${H * scale}px`;
  }
  fitCanvas();
  window.addEventListener('resize', fitCanvas);

  // ----- Pointer & hover -----
  const pointer = { x: -1, y: -1, inside: false };
  const hover = { x: -1, y: -1, hotspot: null, label: null };
  const env = { mouse: null, hoverLabel: null, hotspot: null, pointer: null };

  function toLogical(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const rw = rect.width || W;
    const rh = rect.height || H;
    const x = ((clientX - rect.left) * W) / rw;
    const y = ((clientY - rect.top) * H) / rh;
    return {
      x: Math.max(0, Math.min(W, x)),
      y: Math.max(0, Math.min(H, y)),
    };
  }

  function inRect(r, x, y) {
    return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
  }

  function slotIndexAt(x, y) {
    const inv = ROOM.inventory;
    for (let i = 0; i < inv.slots; i += 1) {
      const sx = inv.slotX + i * (inv.slotW + inv.slotGap);
      if (x >= sx && x <= sx + inv.slotW && y >= inv.slotY && y <= inv.slotY + inv.slotH) return i;
    }
    return -1;
  }

  function hintRect() {
    const inv = ROOM.inventory;
    return { x: inv.hintX, y: inv.hintY, w: inv.hintW, h: inv.hintH };
  }

  function ownedItems() {
    return ITEM_ORDER.filter((id) => state.items && state.items[id] === true);
  }

  function hotspotLabel(id) {
    const found = HOTSPOTS.find((h) => h.id === id);
    return found ? found.label : null;
  }

  function updateHover() {
    hover.hotspot = null;
    hover.label = null;
    hover.x = pointer.x;
    hover.y = pointer.y;
    let cursor = 'default';

    if (pointer.inside) {
      const x = pointer.x;
      const y = pointer.y;
      if (state.overlay) {
        const action = overlayButtonAt(state, x, y);
        if (action) {
          hover.label = overlayHoverLabel(state, x, y);
          cursor = 'pointer';
        }
      } else {
        const si = slotIndexAt(x, y);
        if (si >= 0) {
          const item = ownedItems()[si];
          if (item) hover.label = ITEMS[item].name;
          cursor = 'pointer';
        } else if (inRect(hintRect(), x, y)) {
          hover.label = state.hint && state.hint.ready ? 'Ask the lamp for a hint' : 'The hint lamp is dark';
          cursor = 'pointer';
        } else {
          const id = hitTestHotspot(x, y);
          if (id) {
            hover.hotspot = id;
            hover.label = hotspotLabel(id);
            cursor = 'pointer';
          }
        }
      }
    }

    env.mouse = pointer.inside ? { x: pointer.x, y: pointer.y } : null;
    env.pointer = env.mouse;
    env.hoverLabel = hover.label;
    env.hotspot = hover.hotspot;
    if (canvas.style.cursor !== cursor) canvas.style.cursor = cursor;
  }

  function handleClick(x, y) {
    if (state.overlay) {
      const btn = overlayButtonAt(state, x, y);
      if (btn) {
        overlayAction(state, btn);
      } else if (!inRect(ROOM.panel, x, y)) {
        overlayAction(state, 'close');
      }
      return;
    }

    if (inRect(hintRect(), x, y)) {
      openHotspot(state, 'lamp');
      return;
    }

    const si = slotIndexAt(x, y);
    if (si >= 0) {
      const item = ownedItems()[si];
      if (item) selectItem(state, item);
      else clearSelection(state);
      return;
    }

    const id = hitTestHotspot(x, y);
    if (id) openHotspot(state, id);
  }

  canvas.addEventListener('pointerdown', (event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    event.preventDefault();
    unlockAudio();
    const p = toLogical(event.clientX, event.clientY);
    pointer.x = p.x;
    pointer.y = p.y;
    pointer.inside = true;
    if (canvas.setPointerCapture && event.pointerId !== undefined) {
      try {
        canvas.setPointerCapture(event.pointerId);
      } catch {
        /* ignore */
      }
    }
    handleClick(p.x, p.y);
    flushEvents();
    updateHover();
  });

  canvas.addEventListener('pointermove', (event) => {
    const p = toLogical(event.clientX, event.clientY);
    pointer.x = p.x;
    pointer.y = p.y;
    pointer.inside = true;
  });

  canvas.addEventListener('pointerleave', () => {
    pointer.inside = false;
  });
  canvas.addEventListener('pointercancel', () => {
    pointer.inside = false;
  });
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());

  const PREVENT_KEYS = new Set(['Backspace', 'Delete', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' ', 'Tab']);

  window.addEventListener('keydown', (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    unlockAudio();
    const key = event.key;
    if (typeof key !== 'string' || key.length === 0) return;
    const handled = keyDown(state, key);
    if (handled) {
      flushEvents();
      if (
        key === 'Escape' ||
        key === 'Esc' ||
        key === 'Enter' ||
        PREVENT_KEYS.has(key) ||
        /^[0-9]$/.test(key) ||
        /^[a-zA-Z]$/.test(key)
      ) {
        event.preventDefault();
      }
    } else if (PREVENT_KEYS.has(key)) {
      event.preventDefault();
    }
    updateHover();
  });

  // ----- ARIA live status -----
  let lastStatus = '';
  function updateStatus() {
    let msg = TEXT.OBJECTIVE;
    const toast = state.toast;
    if (toast && toast.text && state.elapsed <= toast.until) {
      msg = toast.text;
    } else if (state.overlay && state.overlay.kind === 'victory') {
      msg = `${TEXT.VICTORY_TITLE}. ${TEXT.VICTORY_BODY}`;
    }
    if (msg !== lastStatus) {
      lastStatus = msg;
      if (statusEl) statusEl.textContent = msg;
    }
  }

  // ----- Rendering -----
  let visualT = 0;
  function draw() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, W, H);
    drawRoom(ctx, state, visualT, env);
    drawProps(ctx, state, visualT, env);
    if (state.overlay) drawOverlay(ctx, state, visualT, env);
    drawUi(ctx, state, visualT, env, env.mouse);
  }

  // Immediate synchronous first frame (no blank frame before the loop starts).
  updateHover();
  updateStatus();
  draw();

  window.__tideDebug = { state, openHotspot, overlayAction, stageShot };

  // ----- Fixed-step loop -----
  let last = performance.now();
  let acc = 0;
  function frame(now) {
    let dt = (now - last) / 1000;
    last = now;
    if (!Number.isFinite(dt) || dt < 0) dt = 0;
    if (dt > 0.05) dt = 0.05;
    visualT += dt;
    acc += dt;
    let steps = 0;
    while (acc >= STEP && steps < 5) {
      tick(state, STEP);
      acc -= STEP;
      steps += 1;
    }
    if (acc > STEP) acc = 0;

    flushEvents();
    updateStatus();
    updateHover();
    draw();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  document.body.dataset.ready = '1';
  return { seed };
}

try {
  boot();
} catch (err) {
  setError((err && err.message) || String(err));
  if (typeof console !== 'undefined' && console.error) console.error(err);
}
