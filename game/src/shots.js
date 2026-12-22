import { TEXT } from './config.js';
import { resetPuzzle } from './puzzle.js';

export const SHOT_NAMES = ['cover', 'keypad', 'safe', 'exit'];

function stageCover(state) {
  state.drawerOpen = true;
  state.items.cassette = true;
  state.items.key = true;
  state.overlay = null;
  state.toast = { text: 'The storm is closing in. Find a way out.', until: 999999 };
}

export function stageShot(name, state) {
  if (!state || !SHOT_NAMES.includes(name)) return false;
  resetPuzzle(state);

  if (name === 'cover') {
    stageCover(state);
  } else if (name === 'keypad') {
    stageCover(state);
    state.overlay = { kind: 'keypad' };
    state.keypad = { entry: '4192' };
  } else if (name === 'safe') {
    state.items.cassette = true;
    state.clockUnlocked = true;
    state.overlay = { kind: 'safe' };
    state.safe = { digits: [4, 1, 5], filled: 3 };
    state.toast = { text: 'The clock stopped at 4:15.', until: 999999 };
  } else if (name === 'exit') {
    state.drawerOpen = true;
    state.clockUnlocked = true;
    state.safeOpen = true;
    state.fuseInstalled = true;
    state.tapeInserted = true;
    state.radioHeard = true;
    state.items = { cassette: false, key: false, fuse: false };
    state.selected = null;
    state.overlay = { kind: 'word' };
    state.word = { letters: [6, 0, 11, 4], focus: 3 };
    state.toast = { text: TEXT.RADIO_BROADCAST, until: 999999 };
  }

  state.events.length = 0;
  return true;
}
