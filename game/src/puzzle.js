import { ITEMS, PUZZLE, TEXT } from './config.js';

const TOAST_SHORT = 3.2;
const TOAST_LONG = 8.5;
const IDLE_HINT_SECONDS = 45;

export function createPuzzle() {
  return {
    items: { cassette: false, key: false, fuse: false },
    selected: null,
    drawerOpen: false,
    clockUnlocked: false,
    safeOpen: false,
    fuseInstalled: false,
    tapeInserted: false,
    radioHeard: false,
    doorUnlocked: false,
    won: false,
    overlay: null,
    keypad: { entry: '' },
    safe: { digits: [0, 0, 0], filled: 0 },
    word: { letters: [0, 0, 0, 0], focus: 0 },
    hint: { idle: 0, wrong: 0, ready: false },
    elapsed: 0,
    wrong: 0,
    toast: { text: '', until: 0 },
    events: [],
  };
}

export function resetPuzzle(state) {
  const fresh = createPuzzle();
  for (const key of Object.keys(state)) delete state[key];
  return Object.assign(state, fresh);
}

function emit(state, ...events) {
  state.events.push(...events);
}

function toast(state, text, seconds = TOAST_SHORT) {
  state.toast.text = text;
  state.toast.until = state.elapsed + seconds;
}

function own(state, id) {
  return Object.prototype.hasOwnProperty.call(state.items, id) && state.items[id] === true;
}

function noteProgress(state) {
  state.hint.idle = 0;
  state.hint.wrong = 0;
  state.hint.ready = false;
}

export function currentHint(state) {
  const h = TEXT.HINTS;
  if (!state.drawerOpen) return h[0];
  if (!state.clockUnlocked) return h[1];
  if (!state.safeOpen) return h[2];
  if (!state.fuseInstalled) return h[3];
  if (!state.radioHeard) return h[4];
  if (!state.doorUnlocked) return h[5];
  return h[6];
}

export function selectItem(state, id) {
  if (!id || !Object.prototype.hasOwnProperty.call(state.items, id) || !state.items[id]) {
    return false;
  }
  state.selected = state.selected === id ? null : id;
  emit(state, 'select');
  return true;
}

export function clearSelection(state) {
  state.selected = null;
  return state;
}

export function closeOverlay(state) {
  state.overlay = null;
  return state;
}

function useRadio(state) {
  const sel = state.selected;

  if (sel) {
    if (sel === 'fuse' && own(state, 'fuse') && !state.fuseInstalled) {
      state.items.fuse = false;
      state.selected = null;
      state.fuseInstalled = true;
      noteProgress(state);
      emit(state, 'fuse');
      toast(state, TEXT.RADIO_READY);
      return true;
    }

    if (
      sel === 'cassette' &&
      own(state, 'cassette') &&
      state.fuseInstalled &&
      !state.tapeInserted
    ) {
      state.items.cassette = false;
      state.selected = null;
      state.tapeInserted = true;
      state.radioHeard = true;
      noteProgress(state);
      emit(state, 'tape', 'radioOn');
      toast(state, TEXT.RADIO_BROADCAST, TOAST_LONG);
      return true;
    }

    // Helpful refusal: never consume the wrong item.
    let message = 'That does not belong in the radio.';
    if (sel === 'cassette' && !state.fuseInstalled) {
      message = 'The radio is dead. It needs a fuse before a tape can play.';
    } else if (sel === 'fuse' && state.fuseInstalled) {
      message = 'The fuse socket is already glowing.';
    } else if (sel === 'cassette' && state.tapeInserted) {
      message = 'A cassette is already turning in the deck.';
    } else if (sel === 'key') {
      message = 'The brass key is too small for the radio.';
    } else if (state.fuseInstalled && !state.tapeInserted) {
      message = 'Only a cassette tape will fit that slot.';
    }
    toast(state, message);
    return false;
  }

  if (!state.fuseInstalled) {
    toast(state, TEXT.RADIO_DEAD);
    return false;
  }
  if (!state.tapeInserted) {
    toast(state, TEXT.RADIO_NO_TAPE);
    return false;
  }

  emit(state, 'radioOn');
  toast(state, TEXT.RADIO_BROADCAST, TOAST_LONG);
  return true;
}

export function openHotspot(state, hotspot) {
  switch (hotspot) {
    case 'flags':
    case 'chart':
    case 'tides':
      state.overlay = { kind: hotspot };
      emit(state, 'click');
      return true;

    case 'clock': {
      if (state.selected && state.selected !== 'key') {
        toast(state, 'That will not fit the clock\'s tiny keyhole.');
        return false;
      }
      if (state.selected === 'key' && own(state, 'key')) {
        state.items.key = false;
        state.selected = null;
        state.clockUnlocked = true;
        state.overlay = { kind: 'clock' };
        noteProgress(state);
        emit(state, 'clock');
        toast(state, TEXT.CLOCK_OPEN);
        return true;
      }
      state.overlay = { kind: 'clock' };
      emit(state, 'click');
      toast(state, state.clockUnlocked ? TEXT.CLOCK_LOOK : TEXT.CLOCK_LOCKED);
      return true;
    }

    case 'safe':
      state.safe = { digits: [0, 0, 0], filled: 0 };
      state.overlay = { kind: 'safe' };
      emit(state, 'click');
      return true;

    case 'drawer':
      state.keypad = { entry: '' };
      state.overlay = { kind: 'keypad' };
      emit(state, 'click');
      return true;

    case 'door':
      if (!state.doorUnlocked) {
        state.word = { letters: [0, 0, 0, 0], focus: 0 };
        state.overlay = { kind: 'word' };
      } else {
        state.overlay = { kind: 'victory' };
      }
      emit(state, 'click');
      return true;

    case 'radio':
      return useRadio(state);

    case 'lamp':
      if (state.hint.ready) {
        state.overlay = { kind: 'hint', text: currentHint(state) };
        emit(state, 'hint');
        return true;
      }
      toast(state, TEXT.LAMP_DARK);
      return false;

    case 'mug':
    case 'porthole':
    case 'chest':
    case 'logbook':
      toast(state, TEXT.FLAVOR[hotspot]);
      emit(state, 'click');
      return true;

    default:
      return false;
  }
}

function keypadAction(state, action) {
  const kp = state.keypad;
  const digit = /^digit:([0-9])$/.exec(action);

  if (digit) {
    if (kp.entry.length >= 4) return false;
    kp.entry += digit[1];
    emit(state, 'key');
    return true;
  }

  if (action === 'clear') {
    kp.entry = '';
    emit(state, 'click');
    return true;
  }

  if (action === 'enter') {
    if (kp.entry === PUZZLE.KEYPAD) {
      kp.entry = '';
      state.drawerOpen = true;
      state.items.cassette = true;
      state.items.key = true;
      state.overlay = null;
      noteProgress(state);
      emit(state, 'drawer', 'pickup');
      toast(state, TEXT.DRAWER_OPEN);
    } else {
      kp.entry = '';
      state.wrong += 1;
      state.hint.wrong += 1;
      emit(state, 'wrong');
      toast(state, TEXT.KEYPAD_WRONG);
    }
    return true;
  }

  return false;
}

function safeAction(state, action) {
  const safe = state.safe;
  const wheel = /^safe(Up|Down):([0-2])$/.exec(action);

  if (wheel) {
    const index = Number(wheel[2]);
    const delta = wheel[1] === 'Up' ? 1 : -1;
    safe.digits[index] = (safe.digits[index] + delta + 10) % 10;
    safe.filled = Math.max(safe.filled, index + 1);
    emit(state, 'key');
    return true;
  }

  if (action === 'clear') {
    safe.digits = [0, 0, 0];
    safe.filled = 0;
    emit(state, 'click');
    return true;
  }

  if (action === 'enter') {
    if (safe.digits.join('') === PUZZLE.SAFE) {
      state.safeOpen = true;
      state.items.fuse = true;
      state.overlay = null;
      safe.filled = 3;
      noteProgress(state);
      emit(state, 'safe', 'pickup');
      toast(state, TEXT.SAFE_OPEN);
    } else {
      safe.digits = [0, 0, 0];
      safe.filled = 0;
      state.wrong += 1;
      state.hint.wrong += 1;
      emit(state, 'wrong');
      toast(state, TEXT.SAFE_WRONG);
    }
    return true;
  }

  return false;
}

function wordAction(state, action) {
  const word = state.word;
  const wheel = /^word(Up|Down):([0-3])$/.exec(action);

  if (wheel) {
    const index = Number(wheel[2]);
    const delta = wheel[1] === 'Up' ? 1 : -1;
    word.letters[index] = (word.letters[index] + delta + 26) % 26;
    word.focus = Math.max(word.focus, index + 1);
    emit(state, 'key');
    return true;
  }

  if (action === 'clear') {
    word.letters = [0, 0, 0, 0];
    word.focus = 0;
    emit(state, 'click');
    return true;
  }

  if (action === 'enter') {
    const guess = word.letters.map((n) => String.fromCharCode(65 + n)).join('');
    if (guess === PUZZLE.WORD) {
      state.doorUnlocked = true;
      state.won = true;
      state.overlay = { kind: 'victory' };
      noteProgress(state);
      emit(state, 'bolt', 'door', 'win');
      toast(state, TEXT.DOOR_OPEN);
    } else {
      word.focus = 0;
      state.wrong += 1;
      state.hint.wrong += 1;
      emit(state, 'wrong');
      toast(state, TEXT.DOOR_WRONG);
    }
    return true;
  }

  return false;
}

export function overlayAction(state, action) {
  if (typeof action !== 'string') return false;

  if (action === 'again') {
    resetPuzzle(state);
    return true;
  }

  if (action === 'close') {
    state.overlay = null;
    emit(state, 'click');
    return true;
  }

  const overlay = state.overlay;
  if (!overlay) return false;

  if (overlay.kind === 'keypad') return keypadAction(state, action);
  if (overlay.kind === 'safe') return safeAction(state, action);
  if (overlay.kind === 'word') return wordAction(state, action);
  return false;
}

export function keyDown(state, key) {
  if (typeof key !== 'string') return false;

  if (key === 'Escape' || key === 'Esc') {
    closeOverlay(state);
    return true;
  }

  const overlay = state.overlay;
  if (!overlay) return false;

  if (overlay.kind === 'keypad') {
    if (/^[0-9]$/.test(key)) return overlayAction(state, `digit:${key}`);
    if (key === 'Enter') return overlayAction(state, 'enter');
    if (key === 'Backspace' || key === 'Delete' || key === 'clear' || key === 'Clear') {
      return overlayAction(state, 'clear');
    }
    return false;
  }

  if (overlay.kind === 'word') {
    if (/^[a-zA-Z]$/.test(key)) {
      const index = Math.min(Math.max(state.word.focus, 0), 3);
      state.word.letters[index] = key.toUpperCase().charCodeAt(0) - 65;
      state.word.focus = Math.min(index + 1, 3);
      emit(state, 'key');
      return true;
    }
    if (key === 'Enter') return overlayAction(state, 'enter');
    if (key === 'Backspace' || key === 'Delete' || key === 'clear' || key === 'Clear') {
      return overlayAction(state, 'clear');
    }
    if (key === 'ArrowUp' || key === 'ArrowDown') {
      const index = Math.min(Math.max(state.word.focus, 0), 3);
      const dir = key === 'ArrowUp' ? 'Up' : 'Down';
      return overlayAction(state, `word${dir}:${index}`);
    }
    return false;
  }

  if (overlay.kind === 'safe') {
    if (key === 'Enter') return overlayAction(state, 'enter');
    if (key === 'Backspace' || key === 'Delete' || key === 'clear' || key === 'Clear') {
      return overlayAction(state, 'clear');
    }
    if (key === 'ArrowUp' || key === 'ArrowDown') {
      const index = Math.min(Math.max(state.safe.filled - 1, 0), 2);
      const dir = key === 'ArrowUp' ? 'Up' : 'Down';
      return overlayAction(state, `safe${dir}:${index}`);
    }
    return false;
  }

  return false;
}

export function tick(state, dt) {
  const step = Number.isFinite(dt) && dt > 0 ? dt : 0;
  state.elapsed += step;

  if (!state.won) state.hint.idle += step;
  state.hint.ready = !state.won && (state.hint.idle >= IDLE_HINT_SECONDS || state.hint.wrong >= 6);

  if (state.toast.text && state.elapsed > state.toast.until) {
    state.toast.text = '';
    state.toast.until = 0;
  }

  if (state.overlay && state.overlay.kind === 'hint') {
    state.overlay.text = currentHint(state);
  }

  return state;
}

export function drainEvents(state) {
  const events = state.events.slice();
  state.events.length = 0;
  return events;
}
