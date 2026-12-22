import { ROOM } from './config.js';

const rect = (x, y, w, h) => ({ type: 'rect', x, y, w, h });
const box = (b) => rect(b.x, b.y, b.w, b.h);
const circle = (cx, cy, r) => ({ type: 'circle', cx, cy, r });

const flagRegions = ROOM.flags.map((f) =>
  rect(f.cx - f.w / 2, f.cy - f.h / 2, f.w, f.h)
);

// The open drawer front slides out past the fixed drawer rectangle.
const drawerOpenExtension = rect(
  ROOM.drawer.x - 12,
  ROOM.drawer.y,
  ROOM.drawer.w + 24,
  ROOM.drawer.h + 32
);

export const HOTSPOTS = [
  {
    id: 'mug',
    label: 'Cold tin mug',
    regions: [rect(196, 352, 40, 40)],
  },
  {
    id: 'lamp',
    label: 'Oil lamp',
    regions: [box(ROOM.lamp)],
  },
  {
    id: 'porthole',
    label: 'Storm-beaten porthole',
    regions: [circle(ROOM.porthole.cx, ROOM.porthole.cy, ROOM.porthole.r)],
  },
  {
    id: 'chest',
    label: 'Iron-bound sea chest',
    regions: [box(ROOM.chest)],
  },
  {
    id: 'flags',
    label: 'Signal flags',
    regions: flagRegions,
  },
  {
    id: 'clock',
    label: 'Brass tide clock',
    regions: [circle(ROOM.clock.cx, ROOM.clock.cy, ROOM.clock.r)],
  },
  {
    id: 'chart',
    label: 'Signal chart',
    regions: [box(ROOM.chart)],
  },
  {
    id: 'tides',
    label: 'Tide table',
    regions: [box(ROOM.tides)],
  },
  {
    id: 'safe',
    label: 'Wall safe',
    regions: [box(ROOM.safe)],
  },
  {
    id: 'logbook',
    label: 'Keeper\'s logbook',
    regions: [box(ROOM.logbook)],
  },
  {
    id: 'radio',
    label: 'Storm radio',
    regions: [box(ROOM.radio)],
  },
  {
    id: 'drawer',
    label: 'Keypad lockbox and drawer',
    regions: [box(ROOM.keypadBox), box(ROOM.drawer), drawerOpenExtension],
  },
  {
    id: 'door',
    label: 'Station exit door',
    regions: [box(ROOM.door)],
  },
];

export function hitTestHotspot(x, y) {
  if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
  for (const hotspot of HOTSPOTS) {
    for (const region of hotspot.regions) {
      if (region.type === 'circle') {
        const dx = x - region.cx;
        const dy = y - region.cy;
        if (dx * dx + dy * dy <= region.r * region.r) return hotspot.id;
      } else if (region.type === 'rect') {
        if (
          x >= region.x &&
          x <= region.x + region.w &&
          y >= region.y &&
          y <= region.y + region.h
        ) {
          return hotspot.id;
        }
      }
    }
  }
  return null;
}
