export function createAudio() {
  let ctx = null;
  let master = null;
  let noiseBuffer = null;
  let muted = false;

  const Host = typeof globalThis !== 'undefined' ? globalThis : null;
  const AudioCtor = Host ? Host.AudioContext || Host.webkitAudioContext : null;

  function ensure() {
    if (ctx) return ctx;
    if (typeof AudioCtor !== 'function') return null;

    ctx = new AudioCtor();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.5;
    master.connect(ctx.destination);

    const length = Math.max(1, Math.floor(ctx.sampleRate * 1.0));
    noiseBuffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1;
    return ctx;
  }

  function unlock() {
    try {
      const c = ensure();
      if (!c) return;
      if (c.state === 'suspended') {
        const p = c.resume();
        if (p && typeof p.catch === 'function') p.catch(() => {});
      }
    } catch (_) {
      // Audio is optional; stay silent if the browser refuses it.
    }
  }

  function setMuted(value) {
    muted = Boolean(value);
    try {
      if (ctx && master) {
        master.gain.setTargetAtTime(muted ? 0 : 0.5, ctx.currentTime, 0.015);
      }
    } catch (_) {
      // Ignore gain automation failures.
    }
  }

  function isMuted() {
    return muted;
  }

  function tone(type, from, to, duration, volume, delay = 0, detune = 0) {
    const c = ctx;
    if (!c || !master) return;
    try {
      const when = c.currentTime + delay;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(Math.max(20, from), when);
      if (to !== from) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, to), when + duration);
      }
      if (detune) osc.detune.setValueAtTime(detune, when);
      gain.gain.setValueAtTime(0.0001, when);
      gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, volume), when + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, when + duration);
      osc.connect(gain);
      gain.connect(master);
      osc.start(when);
      osc.stop(when + duration + 0.03);
    } catch (_) {
      // Ignore a failed voice.
    }
  }

  function noise(duration, volume, delay = 0, type = 'bandpass', freq = 1200, q = 0.8, sweepTo = 0) {
    const c = ctx;
    if (!c || !master || !noiseBuffer) return;
    try {
      const when = c.currentTime + delay;
      const src = c.createBufferSource();
      src.buffer = noiseBuffer;
      src.loop = true;
      const filter = c.createBiquadFilter();
      filter.type = type;
      filter.frequency.setValueAtTime(Math.max(40, freq), when);
      filter.Q.value = q;
      if (sweepTo) {
        filter.frequency.exponentialRampToValueAtTime(Math.max(40, sweepTo), when + duration);
      }
      const gain = c.createGain();
      gain.gain.setValueAtTime(0.0001, when);
      gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, volume), when + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, when + duration);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(master);
      src.start(when);
      src.stop(when + duration + 0.03);
    } catch (_) {
      // Ignore a failed noise burst.
    }
  }

  function play(event) {
    if (muted) return;
    try {
      const c = ensure();
      if (!c) return;
      if (c.state === 'suspended' && typeof c.resume === 'function') {
        const p = c.resume();
        if (p && typeof p.catch === 'function') p.catch(() => {});
      }

      switch (event) {
        case 'click':
          noise(0.035, 0.16, 0, 'bandpass', 2200, 1.4);
          tone('triangle', 640, 420, 0.045, 0.12);
          break;

        case 'select':
          tone('sine', 580, 760, 0.07, 0.13);
          tone('triangle', 760, 900, 0.06, 0.07, 0.045);
          break;

        case 'pickup':
          tone('sine', 880, 880, 0.11, 0.15);
          tone('sine', 1320, 1318, 0.2, 0.13, 0.085);
          tone('triangle', 1760, 1760, 0.16, 0.05, 0.13);
          break;

        case 'key':
          noise(0.028, 0.14, 0, 'highpass', 1800, 0.8);
          tone('square', 330, 240, 0.035, 0.06);
          break;

        case 'wrong':
          tone('sawtooth', 128, 92, 0.24, 0.12);
          tone('square', 96, 78, 0.28, 0.08, 0.03);
          noise(0.18, 0.05, 0, 'lowpass', 380, 0.7);
          break;

        case 'drawer':
          noise(0.36, 0.15, 0, 'lowpass', 700, 0.7, 190);
          tone('triangle', 150, 82, 0.12, 0.14, 0.27);
          tone('sine', 520, 430, 0.06, 0.05, 0.31);
          break;

        case 'clock':
          noise(0.025, 0.12, 0, 'bandpass', 2600, 2);
          tone('sine', 1250, 1080, 0.045, 0.1);
          noise(0.025, 0.1, 0.17, 'bandpass', 2200, 2);
          tone('sine', 980, 860, 0.055, 0.09, 0.17);
          tone('sine', 660, 660, 0.36, 0.06, 0.24);
          break;

        case 'safe':
          tone('sine', 92, 48, 0.24, 0.26);
          noise(0.12, 0.2, 0, 'lowpass', 460, 0.8);
          tone('triangle', 1180, 1040, 0.18, 0.06, 0.06);
          noise(0.05, 0.11, 0.2, 'bandpass', 1900, 1.6);
          break;

        case 'fuse':
          tone('sawtooth', 60, 90, 0.34, 0.06);
          tone('sine', 120, 180, 0.32, 0.09);
          tone('sine', 240, 360, 0.24, 0.05, 0.04);
          noise(0.06, 0.09, 0, 'bandpass', 1500, 1.5);
          break;

        case 'radioOn':
          noise(0.45, 0.2, 0, 'bandpass', 1700, 0.6, 650);
          tone('sine', 82, 82, 0.38, 0.07);
          noise(0.12, 0.1, 0.48, 'bandpass', 900, 0.9);
          break;

        case 'tape':
          tone('sine', 440, 520, 0.22, 0.09);
          tone('sine', 520, 370, 0.26, 0.08, 0.2);
          tone('triangle', 660, 590, 0.2, 0.05, 0.42);
          noise(0.55, 0.045, 0, 'bandpass', 1150, 0.7);
          break;

        case 'bolt':
          tone('sine', 88, 44, 0.2, 0.27);
          noise(0.09, 0.2, 0, 'lowpass', 500, 0.8);
          tone('sine', 82, 42, 0.22, 0.25, 0.17);
          noise(0.1, 0.18, 0.17, 'lowpass', 420, 0.8);
          tone('triangle', 780, 650, 0.12, 0.05, 0.04);
          break;

        case 'door':
          tone('sawtooth', 168, 236, 0.32, 0.055, 0, 12);
          tone('sawtooth', 236, 128, 0.4, 0.05, 0.3, -8);
          noise(0.72, 0.085, 0, 'bandpass', 430, 0.6, 840);
          break;

        case 'win': {
          const chord = [392, 493.88, 587.33, 783.99, 987.77];
          chord.forEach((freq, i) => {
            tone('triangle', freq, freq, 0.85 - i * 0.08, 0.085, i * 0.1);
            tone('sine', freq * 2, freq * 2, 0.55, 0.035, i * 0.1 + 0.02);
          });
          tone('sine', 196, 196, 1.25, 0.09, 0);
          break;
        }

        case 'hint':
          tone('sine', 659.25, 659.25, 0.26, 0.1);
          tone('sine', 987.77, 987.77, 0.42, 0.08, 0.11);
          tone('triangle', 1318.5, 1318.5, 0.34, 0.035, 0.2);
          break;

        default:
          break;
      }
    } catch (_) {
      // Audio must never interrupt play.
    }
  }

  return { unlock, play, setMuted, isMuted };
}
