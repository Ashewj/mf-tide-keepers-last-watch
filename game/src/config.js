export const ENTRY_TITLE = "The Tide Keeper's Last Watch";
export const STATION = 'Sable Point Signal Station';
export const FIELD = { width: 1280, height: 720 };
export const STEP = 1 / 60;

export const COLORS = {
  ink: '#050a0f',
  night: '#08131c',
  tealDeep: '#0c2630',
  teal: '#123b44',
  sea: '#1b5560',
  fog: '#b8c7c9',
  fogDim: '#788d92',
  bone: '#e8dfc8',
  brass: '#b68b45',
  brassBright: '#e6c176',
  brassDark: '#6f5227',
  rust: '#8c3b2a',
  ember: '#c45a2c',
  amber: '#f0a63a',
  amberGlow: '#ffd98a',
  red: '#c9413b',
  blue: '#3f7fa6',
  yellow: '#e3b84b',
  green: '#4f9a72',
  good: '#7fc79b',
  danger: '#e05a4f',
  panel: '#102028',
  panelEdge: '#3c5a60',
  shadow: '#020508',
};

export const ROOM = {
  inventory: {
    x: 0, y: 646, w: 1280, h: 74,
    slotX: 150, slotY: 656, slotW: 62, slotH: 54, slotGap: 10, slots: 5,
    hintX: 1128, hintY: 658, hintW: 124, hintH: 46,
  },
  wallY: 36,
  floorY: 584,
  porthole: { cx: 104, cy: 214, r: 56 },
  clock: { cx: 248, cy: 176, r: 62 },
  lamp: { x: 86, y: 346, w: 44, h: 46 },
  shelf: { x: 56, y: 392, w: 290, h: 14 },
  chest: { x: 68, y: 470, w: 180, h: 120 },
  chart: { x: 386, y: 150, w: 196, h: 160 },
  tides: { x: 602, y: 160, w: 164, h: 144 },
  flagLine: { x1: 378, y1: 62, x2: 946, y2: 74 },
  flags: [
    { cx: 448, cy: 90, w: 60, h: 76, kind: 'pennant' },
    { cx: 562, cy: 90, w: 60, h: 76, kind: 'cross' },
    { cx: 676, cy: 90, w: 60, h: 76, kind: 'stripe' },
    { cx: 790, cy: 90, w: 60, h: 76, kind: 'diamond' },
  ],
  safe: { x: 818, y: 166, w: 122, h: 168 },
  dial: { cx: 879, cy: 250, r: 30 },
  deskTop: { x: 344, y: 436, w: 548, h: 26 },
  deskFront: { x: 356, y: 462, w: 524, h: 126 },
  radio: { x: 382, y: 342, w: 204, h: 96 },
  keypadBox: { x: 628, y: 376, w: 124, h: 62 },
  drawer: { x: 600, y: 492, w: 206, h: 78 },
  logbook: { x: 798, y: 402, w: 90, h: 34 },
  door: { x: 1004, y: 118, w: 222, h: 522 },
  wordLock: { x: 1058, y: 318, w: 128, h: 66 },
  plaque: { x: 54, y: 52, w: 268, h: 46 },
  toast: { x: 340, y: 598, w: 640, h: 36 },
  panel: { x: 350, y: 88, w: 580, h: 480 },
};

export const ITEMS = {
  cassette: {
    id: 'cassette',
    name: 'Cassette tape',
    look: 'A hand-labelled storm-report cassette.',
  },
  key: {
    id: 'key',
    name: 'Brass key',
    look: 'Small, cold, made for a glass door.',
  },
  fuse: {
    id: 'fuse',
    name: 'Radio fuse',
    look: 'A glass fuse in a paper sleeve.',
  },
};

export const PUZZLE = { KEYPAD: '4192', SAFE: '415', WORD: 'GALE' };

export const TEXT = {
  OBJECTIVE: 'Escape the signal station before the tide takes the light.',
  DRAWER_OPEN: 'The keypad lockbox clicks open. Inside: a storm-report cassette and a small brass key.',
  DRAWER_EMPTY: 'The drawer is empty now, but the brass keypad still hums.',
  KEYPAD_WRONG: 'Four brass keys sink under your thumb. The lock stays shut.',
  SAFE_OPEN: 'The safe door swings wide. A glass radio fuse rolls into your palm.',
  SAFE_EMPTY: 'The safe is empty now, its heavy door hanging open.',
  SAFE_WRONG: 'The dials slip back with a dull clunk. Wrong hour.',
  CLOCK_LOOK: 'The tide clock is unlocked, its hands frozen at 4:15.',
  CLOCK_LOCKED: 'The clock is held fast. A small brass keyhole waits beneath the bezel.',
  CLOCK_OPEN: 'The key turns with a dry click. The clock is unlocked, stopped at 4:15.',
  RADIO_DEAD: 'The radio is dead. Its fuse socket sits empty and cold.',
  RADIO_NO_TAPE: 'The pilot lamp glows amber, but the cassette slot is empty.',
  RADIO_READY: 'The fuse clicks home. The radio hums, waiting for a tape.',
  RADIO_BROADCAST: '...gale warning. All boats return to harbor. The watchword is GALE.',
  DOOR_WRONG: 'The letter wheels clack back into place. That is not the watchword.',
  DOOR_OPEN: 'The bolts draw back. Dawn breaks through the salt-streaked glass.',
  LAMP_DARK: 'The hint lamp is dark for now. Keep searching.',
  VICTORY_TITLE: 'Last Watch Relieved',
  VICTORY_BODY: 'The storm breaks as the door swings wide. Beyond the rain, a distant lighthouse answers your beam. You step out onto the rocks before the tide takes the station.',
  FLAVOR: {
    mug: 'A cold tin mug, long abandoned. Salt rims the tea inside.',
    porthole: 'Rain lashes the glass. Far off, a lighthouse sweeps its beam across the black water.',
    chest: 'An old sea chest bound in iron. Its lock is rusted solid.',
    logbook: 'The last entry is smudged by seawater: "When the tide stops, trust the hour."',
    flags: 'Four signal flags hang dripping from the line. The chart on the wall might explain them.',
    chart: 'The SIGNAL CHART pairs each flag with a digit. Red pennant, blue cross, yellow stripe, green diamond.',
    tides: "The tide table lists four high tides. Tuesday's 04:15 is ringed in red pencil.",
  },
  HINTS: [
    'Four signal flags hang above the desk. Read the chart, then set the keypad to 4192.',
    'The lockbox drawer holds a small brass key. Use it on the tide clock.',
    'The tide clock stopped at 4:15. Set the safe dials to 415.',
    'A radio fuse sits inside the safe. Fit it into the radio socket on the desk.',
    'There is a cassette in the drawer. Slide it into the powered radio.',
    'The radio broadcast gave the watchword: GALE. Set it on the door lock.',
    'The door is open. Step out into the dawn.',
  ],
};

export const SHOTS = [
  { name: '1-cover.jpg', query: '?shot=cover' },
  { name: '2-keypad.jpg', query: '?shot=keypad' },
  { name: '3-safe.jpg', query: '?shot=safe' },
  { name: '4-exit.jpg', query: '?shot=exit' },
];
