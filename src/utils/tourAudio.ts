/**
 * Zero-asset procedural Web Audio ambient soundscape for the Lighthouse Tour.
 * Muted by default; AudioContext is only initialized on explicit user toggle.
 * Every room maps to an authentic indoor or outdoor atmosphere.
 */

export type SoundscapeKind =
  | 'outdoor-day'
  | 'cafe-hearth'
  | 'studio'
  | 'indoor-day'
  | 'club-night'
  | 'greenhouse'
  | 'outdoor-night'
  | 'fire-circle'
  | 'network';

export function getRoomSoundscape(roomId: string, isNight: boolean): SoundscapeKind {
  if (roomId === 'network') return 'network';
  if (roomId === 'fire') return 'fire-circle';
  if (roomId === 'grounds') return 'cafe-hearth';
  if (roomId === 'creations') return 'studio';
  if (roomId === 'corridor') return 'greenhouse';
  if (roomId === 'club') return isNight ? 'club-night' : 'indoor-day';
  if (roomId === 'garden') return isNight ? 'outdoor-night' : 'outdoor-day';
  return 'outdoor-day'; // yard (Front Yard)
}

export class TourAmbientAudio {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private stopActiveScene: (() => void) | null = null;
  private currentKind: SoundscapeKind | null = null;
  private enabled = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private createPinkNoiseBuffer(ctx: AudioContext, seconds = 3): AudioBuffer {
    const length = ctx.sampleRate * seconds;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.04;
      b6 = white * 0.115926;
    }
    return buffer;
  }

  public setEnabled(enabled: boolean, kind: SoundscapeKind): void {
    this.enabled = enabled;
    if (!enabled) {
      if (this.ctx && this.masterGain) {
        const now = this.ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setTargetAtTime(0, now, 0.25);
      }
      window.setTimeout(() => {
        if (!this.enabled) {
          this.stopActiveScene?.();
          this.stopActiveScene = null;
          this.currentKind = null;
        }
      }, 900);
      return;
    }

    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(0.32, now, 0.45);
    this.setScene(kind);
  }

  public setScene(kind: SoundscapeKind): void {
    if (!this.enabled) return;
    if (this.currentKind === kind) return;

    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    this.stopActiveScene?.();
    this.currentKind = kind;

    const sceneGain = ctx.createGain();
    sceneGain.gain.value = 0.0001;
    sceneGain.connect(this.masterGain);
    sceneGain.gain.setTargetAtTime(1, ctx.currentTime, 0.55);

    const nodes: AudioNode[] = [sceneGain];
    const timers: number[] = [];

    const noiseBuffer = this.createPinkNoiseBuffer(ctx, 3);
    const makeNoiseLoop = (
      filterType: BiquadFilterType,
      freq: number,
      q: number,
      vol: number,
    ) => {
      const src = ctx.createBufferSource();
      src.buffer = noiseBuffer;
      src.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = filterType;
      filter.frequency.value = freq;
      filter.Q.value = q;

      const gain = ctx.createGain();
      gain.gain.value = vol;

      src.connect(filter);
      filter.connect(gain);
      gain.connect(sceneGain);
      src.start();
      nodes.push(src, filter, gain);
      return { src, filter, gain };
    };

    const scheduleCrackle = (rateMs: number, volume = 0.055) => {
      const pop = () => {
        if (!this.enabled || this.currentKind !== kind) return;
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(1400 + Math.random() * 2400, now);
        osc.frequency.exponentialRampToValueAtTime(220, now + 0.025);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(volume * (0.6 + Math.random() * 0.8), now + 0.004);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.032);
        osc.connect(g);
        g.connect(sceneGain);
        osc.start(now);
        osc.stop(now + 0.04);

        timers.push(window.setTimeout(pop, rateMs * (0.4 + Math.random() * 1.4)));
      };
      timers.push(window.setTimeout(pop, 400 + Math.random() * 600));
    };

    const scheduleBird = () => {
      const chirp = () => {
        if (!this.enabled || this.currentKind !== kind) return;
        const now = ctx.currentTime;
        const base = 2300 + Math.random() * 900;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(base, now);
        osc.frequency.exponentialRampToValueAtTime(base * 1.28, now + 0.09);
        osc.frequency.exponentialRampToValueAtTime(base * 0.94, now + 0.2);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.022, now + 0.04);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
        osc.connect(g);
        g.connect(sceneGain);
        osc.start(now);
        osc.stop(now + 0.24);

        timers.push(window.setTimeout(chirp, 3500 + Math.random() * 5500));
      };
      timers.push(window.setTimeout(chirp, 1200 + Math.random() * 2200));
    };

    const scheduleCrickets = () => {
      const pulse = () => {
        if (!this.enabled || this.currentKind !== kind) return;
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = 3850 + Math.random() * 180;
        g.gain.setValueAtTime(0.0001, now);
        for (let k = 0; k < 3; k++) {
          const t = now + k * 0.07;
          g.gain.linearRampToValueAtTime(0.012, t + 0.02);
          g.gain.linearRampToValueAtTime(0.0001, t + 0.055);
        }
        osc.connect(g);
        g.connect(sceneGain);
        osc.start(now);
        osc.stop(now + 0.25);

        timers.push(window.setTimeout(pulse, 1400 + Math.random() * 2200));
      };
      timers.push(window.setTimeout(pulse, 600 + Math.random() * 1000));
    };

    const scheduleWaterDrop = () => {
      const drop = () => {
        if (!this.enabled || this.currentKind !== kind) return;
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        const startFreq = 720 + Math.random() * 320;
        osc.type = 'sine';
        osc.frequency.setValueAtTime(startFreq, now);
        osc.frequency.exponentialRampToValueAtTime(startFreq * 1.65, now + 0.08);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.016, now + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
        osc.connect(g);
        g.connect(sceneGain);
        osc.start(now);
        osc.stop(now + 0.16);

        timers.push(window.setTimeout(drop, 2600 + Math.random() * 4400));
      };
      timers.push(window.setTimeout(drop, 900 + Math.random() * 1800));
    };

    const scheduleWarmPluck = (notes: number[], rateMs: number, volume = 0.026) => {
      const pluck = () => {
        if (!this.enabled || this.currentKind !== kind) return;
        const now = ctx.currentTime;
        const freq = notes[Math.floor(Math.random() * notes.length)];
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.value = freq;
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(volume, now + 0.035);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 1.6);
        osc.connect(g);
        g.connect(sceneGain);
        osc.start(now);
        osc.stop(now + 1.7);

        timers.push(window.setTimeout(pluck, rateMs * (0.7 + Math.random() * 0.9)));
      };
      timers.push(window.setTimeout(pluck, 500 + Math.random() * 900));
    };

    if (kind === 'outdoor-day') {
      // Front Yard & Back Garden (Day): soft outdoor breeze + sparse birdsong
      makeNoiseLoop('bandpass', 420, 0.7, 0.32);
      scheduleBird();
    } else if (kind === 'cafe-hearth') {
      // Common Grounds (Indoors): cozy crackling hearth + warm low indoor room tone
      makeNoiseLoop('lowpass', 210, 0.8, 0.46);
      scheduleCrackle(480, 0.055);
    } else if (kind === 'studio') {
      // Common Creations (Indoors): quiet, warm sunlit atelier acoustics
      makeNoiseLoop('lowpass', 180, 0.6, 0.16);
      scheduleWarmPluck([293.66, 329.63, 440.0, 523.25], 4200, 0.014);
    } else if (kind === 'indoor-day') {
      // Commons Club (Day, Indoors): peaceful sunlit gathering hall, soft acoustic warmth
      makeNoiseLoop('lowpass', 190, 0.6, 0.18);
      scheduleWarmPluck([261.63, 329.63, 392.0, 493.88], 3600, 0.016);
    } else if (kind === 'club-night') {
      // Commons Club (Night, Indoors): intimate evening acoustic music warmth (zero crickets)
      makeNoiseLoop('lowpass', 180, 0.7, 0.2);
      [196.0, 293.66].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        g.gain.value = idx === 0 ? 0.022 : 0.014;
        osc.connect(g);
        g.connect(sceneGain);
        osc.start();
        nodes.push(osc, g);
      });
      scheduleWarmPluck([293.66, 329.63, 392.0, 440.0, 587.33], 1900, 0.026);
    } else if (kind === 'greenhouse') {
      // The Living Corridor (Glass Greenhouse): hushed humid air + gentle water droplets
      makeNoiseLoop('bandpass', 300, 0.9, 0.18);
      scheduleWaterDrop();
    } else if (kind === 'outdoor-night') {
      // Back Garden (Night, Outdoors): calm night air + gentle evening crickets
      makeNoiseLoop('lowpass', 260, 0.7, 0.24);
      scheduleCrickets();
    } else if (kind === 'fire-circle') {
      // The Fire Circle (Outdoors at Dusk): crackling campfire + soft dusk crickets
      makeNoiseLoop('lowpass', 210, 0.8, 0.54);
      scheduleCrackle(360, 0.06);
      scheduleCrickets();
    } else if (kind === 'network') {
      // The Mycelial Network: soft meditative fifth drone (D3 + A3)
      [146.83, 220.0].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        g.gain.value = idx === 0 ? 0.045 : 0.028;
        osc.connect(g);
        g.connect(sceneGain);
        osc.start();
        nodes.push(osc, g);
      });
    }

    this.stopActiveScene = () => {
      timers.forEach((id) => window.clearTimeout(id));
      const now = ctx.currentTime;
      sceneGain.gain.cancelScheduledValues(now);
      sceneGain.gain.setTargetAtTime(0.0001, now, 0.25);
      window.setTimeout(() => {
        nodes.forEach((n) => {
          try {
            if ('stop' in n && typeof (n as OscillatorNode).stop === 'function') {
              (n as OscillatorNode).stop();
            }
            n.disconnect();
          } catch {
            // Already stopped
          }
        });
      }, 750);
    };
  }

  public dispose(): void {
    this.enabled = false;
    this.stopActiveScene?.();
    this.stopActiveScene = null;
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
      this.masterGain = null;
    }
  }
}
