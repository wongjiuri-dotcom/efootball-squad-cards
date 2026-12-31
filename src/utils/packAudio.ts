import { RarityTheme } from '../types';

export interface SfxHandle {
  stop: () => void;
}

function getAudioCtx(): AudioContext | null {
  try {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return null;
    const ctx = new Ctx();
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
    return ctx;
  } catch {
    return null;
  }
}

function createNoiseBuffer(ctx: AudioContext, durationSec: number): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const length = Math.max(1, Math.floor(sampleRate * durationSec));
  const buffer = ctx.createBuffer(1, length, sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  return buffer;
}

export function playChargeSfx(rarity: RarityTheme): SfxHandle {
  const ctx = getAudioCtx();
  if (!ctx) return { stop: () => {} };

  const activeNodes: Array<{ stop?: () => void; disconnect?: () => void }> = [];
  let closed = false;

  const stop = () => {
    if (closed) return;
    closed = true;
    for (const node of activeNodes) {
      try {
        node.stop?.();
      } catch {
        // ignore already stopped
      }
      try {
        node.disconnect?.();
      } catch {
        // ignore
      }
    }
    try {
      void ctx.close();
    } catch {
      // ignore
    }
  };

  try {
    const now = ctx.currentTime;
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.24, now);
    master.gain.exponentialRampToValueAtTime(0.36, now + 2.0);
    master.gain.exponentialRampToValueAtTime(0.001, now + 2.28);
    master.connect(ctx.destination);
    activeNodes.push(master);

    // 1. Rising filtered sawtooth stadium tension sweep
    const sweepOsc = ctx.createOscillator();
    const sweepFilter = ctx.createBiquadFilter();
    const sweepGain = ctx.createGain();
    sweepOsc.type = rarity === 'showtime-blue' ? 'triangle' : 'sawtooth';
    const baseFreq =
      rarity === 'legend-fire' ? 62 :
      rarity === 'bigtime-purple' || rarity === 'bigtime-gold' ? 74 :
      rarity === 'showtime-blue' ? 98 : 82;
    sweepOsc.frequency.setValueAtTime(baseFreq, now);
    sweepOsc.frequency.exponentialRampToValueAtTime(baseFreq * 4.8, now + 2.18);

    sweepFilter.type = 'lowpass';
    sweepFilter.frequency.setValueAtTime(180, now);
    sweepFilter.frequency.exponentialRampToValueAtTime(2600, now + 2.1);
    sweepFilter.Q.value = 3.2;

    sweepGain.gain.setValueAtTime(0.02, now);
    sweepGain.gain.linearRampToValueAtTime(0.22, now + 1.45);
    sweepGain.gain.linearRampToValueAtTime(0.35, now + 2.15);

    sweepOsc.connect(sweepFilter);
    sweepFilter.connect(sweepGain);
    sweepGain.connect(master);
    sweepOsc.start(now);
    sweepOsc.stop(now + 2.25);
    activeNodes.push(sweepOsc, sweepFilter, sweepGain);

    // 2. Rhythmic sub-bass stadium heartbeat (accelerating)
    const beatTimes = [0.06, 0.56, 0.98, 1.32, 1.58, 1.8, 1.98];
    for (const offset of beatTimes) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(105, now + offset);
      osc.frequency.exponentialRampToValueAtTime(34, now + offset + 0.19);
      gain.gain.setValueAtTime(0.001, now + offset);
      gain.gain.linearRampToValueAtTime(0.45, now + offset + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.24);
      osc.connect(gain);
      gain.connect(master);
      osc.start(now + offset);
      osc.stop(now + offset + 0.25);
      activeNodes.push(osc, gain);
    }

    // 3. Firework / stadium crowd noise shimmer
    const noise = ctx.createBufferSource();
    noise.buffer = createNoiseBuffer(ctx, 2.25);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(700, now);
    bp.frequency.exponentialRampToValueAtTime(4200, now + 2.15);
    bp.Q.value = 1.4;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.005, now);
    ng.gain.linearRampToValueAtTime(0.14, now + 0.6);
    ng.gain.linearRampToValueAtTime(0.28, now + 2.12);
    noise.connect(bp);
    bp.connect(ng);
    ng.connect(master);
    noise.start(now);
    noise.stop(now + 2.25);
    activeNodes.push(noise, bp, ng);

    // Trigger burst tick at signature color reveal (~0.45s)
    const sigOsc = ctx.createOscillator();
    const sigGain = ctx.createGain();
    sigOsc.type = 'sine';
    sigOsc.frequency.setValueAtTime(440, now + 0.45);
    sigOsc.frequency.exponentialRampToValueAtTime(880, now + 0.62);
    sigGain.gain.setValueAtTime(0.001, now + 0.45);
    sigGain.gain.linearRampToValueAtTime(0.2, now + 0.47);
    sigGain.gain.exponentialRampToValueAtTime(0.001, now + 0.72);
    sigOsc.connect(sigGain);
    sigGain.connect(master);
    sigOsc.start(now + 0.45);
    sigOsc.stop(now + 0.74);
    activeNodes.push(sigOsc, sigGain);
  } catch {
    stop();
  }

  return { stop };
}

export function playRevealSfx(rarity: RarityTheme): SfxHandle {
  const ctx = getAudioCtx();
  if (!ctx) return { stop: () => {} };

  const activeNodes: Array<{ stop?: () => void; disconnect?: () => void }> = [];
  let closed = false;

  const stop = () => {
    if (closed) return;
    closed = true;
    for (const node of activeNodes) {
      try {
        node.stop?.();
      } catch {
        // ignore
      }
      try {
        node.disconnect?.();
      } catch {
        // ignore
      }
    }
    try {
      void ctx.close();
    } catch {
      // ignore
    }
  };

  try {
    const now = ctx.currentTime;
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.28, now);
    master.gain.exponentialRampToValueAtTime(0.001, now + 1.9);
    master.connect(ctx.destination);
    activeNodes.push(master);

    // Sub-bass impact drop
    const boom = ctx.createOscillator();
    const boomGain = ctx.createGain();
    boom.type = 'sine';
    boom.frequency.setValueAtTime(140, now);
    boom.frequency.exponentialRampToValueAtTime(32, now + 0.55);
    boomGain.gain.setValueAtTime(0.75, now);
    boomGain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
    boom.connect(boomGain);
    boomGain.connect(master);
    boom.start(now);
    boom.stop(now + 0.7);
    activeNodes.push(boom, boomGain);

    // Firework burst noise tail
    const noise = ctx.createBufferSource();
    noise.buffer = createNoiseBuffer(ctx, 0.9);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(4800, now);
    lp.frequency.exponentialRampToValueAtTime(360, now + 0.85);
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.28, now);
    ng.gain.exponentialRampToValueAtTime(0.001, now + 0.85);
    noise.connect(lp);
    lp.connect(ng);
    ng.connect(master);
    noise.start(now);
    noise.stop(now + 0.9);
    activeNodes.push(noise, lp, ng);

    if (rarity === 'epic-green') {
      // Bright major 9th chime
      const notes = [523.25, 659.25, 783.99, 987.77, 1174.66];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        const t = now + idx * 0.045;
        osc.frequency.setValueAtTime(freq, t);
        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(0.16, t + 0.025);
        g.gain.exponentialRampToValueAtTime(0.001, t + 1.35);
        osc.connect(g);
        g.connect(master);
        osc.start(t);
        osc.stop(t + 1.4);
        activeNodes.push(osc, g);
      });
    } else if (rarity === 'bigtime-purple' || rarity === 'bigtime-gold') {
      // Regal brass-like fifth/octave swell
      const notes = rarity === 'bigtime-gold' ? [220, 329.63, 440, 659.25] : [196, 293.66, 392, 587.33];
      notes.forEach((freq) => {
        const osc = ctx.createOscillator();
        const flt = ctx.createBiquadFilter();
        const g = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, now);
        flt.type = 'lowpass';
        flt.frequency.setValueAtTime(320, now);
        flt.frequency.exponentialRampToValueAtTime(2200, now + 0.35);
        flt.frequency.exponentialRampToValueAtTime(750, now + 1.45);
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.12, now + 0.08);
        g.gain.exponentialRampToValueAtTime(0.001, now + 1.5);
        osc.connect(flt);
        flt.connect(g);
        g.connect(master);
        osc.start(now);
        osc.stop(now + 1.55);
        activeNodes.push(osc, flt, g);
      });
    } else if (rarity === 'showtime-blue') {
      // Sparkling cyber arpeggio
      const arp = [587.33, 739.99, 880, 1174.66, 1479.98, 1760];
      arp.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        const t = now + idx * 0.055;
        osc.frequency.setValueAtTime(freq, t);
        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(0.19, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.65);
        osc.connect(g);
        g.connect(master);
        osc.start(t);
        osc.stop(t + 0.7);
        activeNodes.push(osc, g);
      });
    } else {
      // legend-fire: dramatic double-impact chord
      [0, 0.24].forEach((offset, wave) => {
        const boom2 = ctx.createOscillator();
        const bg2 = ctx.createGain();
        boom2.type = 'sine';
        boom2.frequency.setValueAtTime(wave === 0 ? 150 : 120, now + offset);
        boom2.frequency.exponentialRampToValueAtTime(28, now + offset + 0.45);
        bg2.gain.setValueAtTime(wave === 0 ? 0.55 : 0.45, now + offset);
        bg2.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.5);
        boom2.connect(bg2);
        bg2.connect(master);
        boom2.start(now + offset);
        boom2.stop(now + offset + 0.55);
        activeNodes.push(boom2, bg2);

        const chord = wave === 0 ? [293.66, 440, 587.33] : [329.63, 493.88, 659.25, 987.77];
        chord.forEach((freq) => {
          const osc = ctx.createOscillator();
          const flt = ctx.createBiquadFilter();
          const g = ctx.createGain();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(freq, now + offset);
          flt.type = 'lowpass';
          flt.frequency.setValueAtTime(2400, now + offset);
          flt.frequency.exponentialRampToValueAtTime(520, now + offset + 0.9);
          g.gain.setValueAtTime(0.001, now + offset);
          g.gain.linearRampToValueAtTime(0.11, now + offset + 0.03);
          g.gain.exponentialRampToValueAtTime(0.001, now + offset + 1.15);
          osc.connect(flt);
          flt.connect(g);
          g.connect(master);
          osc.start(now + offset);
          osc.stop(now + offset + 1.2);
          activeNodes.push(osc, flt, g);
        });
      });
    }
  } catch {
    stop();
  }

  return { stop };
}
