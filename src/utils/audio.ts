import { SoundChannelId, SoundConfig } from '../types';

interface ChannelController {
  stop: () => void;
  setVolume: (vol: number) => void;
}

/**
 * Procedural Web Audio API soundscape & notification chime synthesizer.
 * Requires zero external MP3 assets and cleans up every node & timer on teardown.
 */
class CozyAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private channels: Partial<Record<SoundChannelId, ChannelController>> = {};
  private pinkNoiseBuffer: AudioBuffer | null = null;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 1;
      this.masterGain.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private getPinkNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.pinkNoiseBuffer && this.pinkNoiseBuffer.sampleRate === ctx.sampleRate) {
      return this.pinkNoiseBuffer;
    }
    const bufferSize = ctx.sampleRate * 4;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = buffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.045;
      b6 = white * 0.115926;
    }
    this.pinkNoiseBuffer = buffer;
    return buffer;
  }

  private startRain(ctx: AudioContext, dest: AudioNode, initialVol: number): ChannelController {
    const gain = ctx.createGain();
    gain.gain.value = initialVol * 0.65;
    gain.connect(dest);

    const src = ctx.createBufferSource();
    src.buffer = this.getPinkNoiseBuffer(ctx);
    src.loop = true;

    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.value = 1150;

    const highpass = ctx.createBiquadFilter();
    highpass.type = 'highpass';
    highpass.frequency.value = 260;

    src.connect(highpass);
    highpass.connect(lowpass);
    lowpass.connect(gain);
    src.start();

    // Gentle window raindrop pings
    const dropTimer = window.setInterval(() => {
      if (!this.ctx || this.ctx.state !== 'running') return;
      if (Math.random() > 0.65) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const dropGain = ctx.createGain();
      osc.type = 'sine';
      const freq = 680 + Math.random() * 750;
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.18, now + 0.05);
      dropGain.gain.setValueAtTime(0.0001, now);
      dropGain.gain.linearRampToValueAtTime(0.035, now + 0.01);
      dropGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
      osc.connect(dropGain);
      dropGain.connect(gain);
      osc.start(now);
      osc.stop(now + 0.16);
    }, 340);

    return {
      setVolume: (vol: number) => {
        gain.gain.setTargetAtTime(vol * 0.65, ctx.currentTime, 0.08);
      },
      stop: () => {
        window.clearInterval(dropTimer);
        try { src.stop(); } catch { /* ignore */ }
        src.disconnect();
        highpass.disconnect();
        lowpass.disconnect();
        gain.disconnect();
      },
    };
  }

  private startCafe(ctx: AudioContext, dest: AudioNode, initialVol: number): ChannelController {
    const gain = ctx.createGain();
    gain.gain.value = initialVol * 0.55;
    gain.connect(dest);

    const src = ctx.createBufferSource();
    src.buffer = this.getPinkNoiseBuffer(ctx);
    src.loop = true;

    const warmth = ctx.createBiquadFilter();
    warmth.type = 'lowpass';
    warmth.frequency.value = 420;

    // Gentle room murmur modulation
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 0.22;
    lfoGain.gain.value = 95;
    lfo.connect(lfoGain);
    lfoGain.connect(warmth.frequency);

    src.connect(warmth);
    warmth.connect(gain);
    src.start();
    lfo.start();

    // Soft page turns & ceramic cup clink every few seconds
    const pageTimer = window.setInterval(() => {
      if (!this.ctx || this.ctx.state !== 'running') return;
      const roll = Math.random();
      const now = ctx.currentTime;
      if (roll < 0.38) {
        // Gentle page turn rustle
        const rustle = ctx.createBufferSource();
        rustle.buffer = this.getPinkNoiseBuffer(ctx);
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 2100;
        bp.Q.value = 1.6;
        const rGain = ctx.createGain();
        rGain.gain.setValueAtTime(0.0001, now);
        rGain.gain.linearRampToValueAtTime(0.055, now + 0.06);
        rGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
        rustle.connect(bp);
        bp.connect(rGain);
        rGain.connect(gain);
        rustle.start(now, Math.random() * 1.5, 0.32);
      } else if (roll > 0.88) {
        // Soft ceramic spoon clink
        const osc = ctx.createOscillator();
        const cGain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(1920 + Math.random() * 240, now);
        cGain.gain.setValueAtTime(0.0001, now);
        cGain.gain.linearRampToValueAtTime(0.025, now + 0.008);
        cGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
        osc.connect(cGain);
        cGain.connect(gain);
        osc.start(now);
        osc.stop(now + 0.25);
      }
    }, 2200);

    return {
      setVolume: (vol: number) => {
        gain.gain.setTargetAtTime(vol * 0.55, ctx.currentTime, 0.08);
      },
      stop: () => {
        window.clearInterval(pageTimer);
        try { src.stop(); lfo.stop(); } catch { /* ignore */ }
        src.disconnect();
        lfo.disconnect();
        lfoGain.disconnect();
        warmth.disconnect();
        gain.disconnect();
      },
    };
  }

  private startFireplace(ctx: AudioContext, dest: AudioNode, initialVol: number): ChannelController {
    const gain = ctx.createGain();
    gain.gain.value = initialVol * 0.65;
    gain.connect(dest);

    const src = ctx.createBufferSource();
    src.buffer = this.getPinkNoiseBuffer(ctx);
    src.loop = true;

    const rumble = ctx.createBiquadFilter();
    rumble.type = 'lowpass';
    rumble.frequency.value = 185;

    src.connect(rumble);
    rumble.connect(gain);
    src.start();

    // Soft fire crackles
    const crackleTimer = window.setInterval(() => {
      if (!this.ctx || this.ctx.state !== 'running') return;
      if (Math.random() > 0.52) return;
      const now = ctx.currentTime;
      const pop = ctx.createBufferSource();
      pop.buffer = this.getPinkNoiseBuffer(ctx);
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 1800 + Math.random() * 2200;
      bp.Q.value = 4.5;
      const pGain = ctx.createGain();
      pGain.gain.setValueAtTime(0.0001, now);
      pGain.gain.linearRampToValueAtTime(0.08 + Math.random() * 0.06, now + 0.004);
      pGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);
      pop.connect(bp);
      bp.connect(pGain);
      pGain.connect(gain);
      pop.start(now, Math.random() * 2, 0.06);
    }, 180);

    return {
      setVolume: (vol: number) => {
        gain.gain.setTargetAtTime(vol * 0.65, ctx.currentTime, 0.08);
      },
      stop: () => {
        window.clearInterval(crackleTimer);
        try { src.stop(); } catch { /* ignore */ }
        src.disconnect();
        rumble.disconnect();
        gain.disconnect();
      },
    };
  }

  private startMusicBox(ctx: AudioContext, dest: AudioNode, initialVol: number): ChannelController {
    const gain = ctx.createGain();
    gain.gain.value = initialVol * 0.42;
    gain.connect(dest);

    // Gentle C-major pentatonic lullaby motif
    const melody = [523.25, 659.25, 783.99, 659.25, 880.0, 783.99, 659.25, 587.33, 523.25, 659.25, 1046.5, 880.0];
    let step = 0;

    const playNote = () => {
      if (!this.ctx || this.ctx.state !== 'running') return;
      const freq = melody[step % melody.length];
      step++;
      const now = ctx.currentTime;

      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const noteGain = ctx.createGain();

      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(freq, now);
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(freq * 2, now);

      const overtoneGain = ctx.createGain();
      overtoneGain.gain.value = 0.14;

      noteGain.gain.setValueAtTime(0.0001, now);
      noteGain.gain.linearRampToValueAtTime(0.16, now + 0.015);
      noteGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.35);

      osc1.connect(noteGain);
      osc2.connect(overtoneGain);
      overtoneGain.connect(noteGain);
      noteGain.connect(gain);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 1.4);
      osc2.stop(now + 1.4);
    };

    playNote();
    const timer = window.setInterval(playNote, 820);

    return {
      setVolume: (vol: number) => {
        gain.gain.setTargetAtTime(vol * 0.42, ctx.currentTime, 0.08);
      },
      stop: () => {
        window.clearInterval(timer);
        gain.disconnect();
      },
    };
  }

  public syncSoundConfig(config: SoundConfig): void {
    const anyEnabled =
      !config.masterMuted &&
      (Object.keys(config.channels) as SoundChannelId[]).some(
        (id) => config.channels[id].enabled && config.channels[id].volume > 0
      );

    if (!anyEnabled && !this.ctx) {
      return;
    }

    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    this.masterGain.gain.setTargetAtTime(config.masterMuted ? 0 : 1, ctx.currentTime, 0.06);

    (Object.keys(config.channels) as SoundChannelId[]).forEach((id) => {
      const ch = config.channels[id];
      const shouldPlay = !config.masterMuted && ch.enabled && ch.volume > 0.01;
      const existing = this.channels[id];

      if (shouldPlay) {
        if (existing) {
          existing.setVolume(ch.volume);
        } else {
          if (id === 'rain') this.channels[id] = this.startRain(ctx, this.masterGain!, ch.volume);
          if (id === 'cafe') this.channels[id] = this.startCafe(ctx, this.masterGain!, ch.volume);
          if (id === 'fireplace') this.channels[id] = this.startFireplace(ctx, this.masterGain!, ch.volume);
          if (id === 'musicbox') this.channels[id] = this.startMusicBox(ctx, this.masterGain!, ch.volume);
        }
      } else if (existing) {
        existing.stop();
        delete this.channels[id];
      }
    });
  }

  private playMelody(notes: number[], spacingSec: number, wave: OscillatorType = 'sine', peak = 0.14): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const base = ctx.currentTime;
    notes.forEach((freq, idx) => {
      const start = base + idx * spacingSec;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = wave;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(peak, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.55);
      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(start);
      osc.stop(start + 0.6);
    });
  }

  public playFocusCompleteChime(muted: boolean): void {
    if (muted) return;
    // Cute music-box lullaby chime
    this.playMelody([523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5], 0.14, 'triangle', 0.16);
  }

  public playBreakCompleteChime(muted: boolean): void {
    if (muted) return;
    // Cheerful arpeggio
    this.playMelody([392.0, 493.88, 587.33, 783.99, 987.77], 0.11, 'sine', 0.15);
  }

  public playTaskCompleteChime(muted: boolean): void {
    if (muted) return;
    // Sparkly celebration chime
    this.playMelody([659.25, 830.61, 987.77, 1318.51], 0.09, 'triangle', 0.14);
  }

  public dispose(): void {
    (Object.keys(this.channels) as SoundChannelId[]).forEach((id) => {
      this.channels[id]?.stop();
      delete this.channels[id];
    });
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
      this.masterGain = null;
    }
  }
}

export const cozyAudio = new CozyAudioEngine();
