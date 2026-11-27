import type { TraceStep } from '../types/learning';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;

  setMuted(muted: boolean): void {
    this.muted = muted;
  }

  isMuted(): boolean {
    return this.muted;
  }

  private ensureContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    durationSec: number,
    type: OscillatorType = 'sine',
    gainPeak = 0.06,
    delaySec = 0,
    endFreq?: number
  ): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + durationSec);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  }

  playClick(): void {
    this.playTone(520, 0.028, 'triangle', 0.03, 0, 360);
  }

  playCompare(pitchRatio = 0.5): void {
    const clamped = Math.min(1, Math.max(0, pitchRatio));
    const freq = 280 + clamped * 440;
    this.playTone(freq, 0.065, 'sine', 0.045);
  }

  playSwap(): void {
    this.playTone(330, 0.065, 'triangle', 0.055, 0, 495);
    this.playTone(495, 0.075, 'triangle', 0.05, 0.045, 392);
  }

  playInsert(): void {
    this.playTone(440, 0.06, 'sine', 0.05, 0);
    this.playTone(587.33, 0.08, 'sine', 0.05, 0.045);
  }

  playRemove(): void {
    this.playTone(493.88, 0.065, 'sine', 0.05, 0, 329.63);
  }

  playSuccess(): void {
    this.playTone(523.25, 0.11, 'sine', 0.055, 0);
    this.playTone(659.25, 0.11, 'sine', 0.055, 0.06);
    this.playTone(783.99, 0.18, 'sine', 0.06, 0.12);
  }

  playComplete(): void {
    this.playTone(523.25, 0.12, 'triangle', 0.055, 0);
    this.playTone(659.25, 0.12, 'triangle', 0.055, 0.07);
    this.playTone(783.99, 0.14, 'triangle', 0.055, 0.14);
    this.playTone(1046.5, 0.24, 'sine', 0.06, 0.21);
  }

  playStepForTrace(step: TraceStep | undefined): void {
    if (!step || this.muted) return;
    const t = step.title.toLowerCase();

    if (
      t.includes('sorted') ||
      t.includes('found') ||
      t.includes('complete') ||
      t.includes('result ready') ||
      t.includes('early exit')
    ) {
      this.playSuccess();
      return;
    }

    if (step.arrayState) {
      const vals = step.arrayState.values;
      const max = Math.max(1, ...vals.map((v) => Math.abs(v)));
      if (step.arrayState.swapping && step.arrayState.swapping.length > 0) {
        this.playSwap();
        return;
      }
      if (step.arrayState.comparing && step.arrayState.comparing.length > 0) {
        const idx = step.arrayState.comparing[0];
        const ratio = vals[idx] !== undefined ? Math.abs(vals[idx]) / max : 0.5;
        this.playCompare(ratio);
        return;
      }
      if (step.arrayState.active && step.arrayState.active.length > 0) {
        const idx = step.arrayState.active[0];
        const ratio = vals[idx] !== undefined ? Math.abs(vals[idx]) / max : 0.5;
        this.playCompare(ratio);
        return;
      }
    }

    if (step.stackQueueState) {
      const act = step.stackQueueState.action;
      if (act === 'push' || act === 'enqueue') {
        this.playInsert();
        return;
      }
      if (act === 'pop' || act === 'dequeue' || act === 'error') {
        this.playRemove();
        return;
      }
    }

    if (t.includes('swap') || t.includes('sift') || t.includes('unlink') || t.includes('relax')) {
      this.playSwap();
      return;
    }
    if (t.includes('insert') || t.includes('append') || t.includes('prepend') || t.includes('attach') || t.includes('update')) {
      this.playInsert();
      return;
    }
    if (t.includes('delete') || t.includes('extract')) {
      this.playRemove();
      return;
    }

    this.playCompare(0.45);
  }
}

export const soundEngine = new SoundEngine();
