class SoundManager {
  private ctx: AudioContext | null = null;
  public enabled: boolean = true;

  constructor() {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('NNN_AUDIO_ENABLED');
      this.enabled = saved !== null ? saved === 'true' : true;
    }
  }

  private init() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  public toggle(): boolean {
    this.enabled = !this.enabled;
    if (typeof window !== 'undefined') {
      localStorage.setItem('NNN_AUDIO_ENABLED', String(this.enabled));
    }
    if (this.enabled) {
      this.playConfirmBeep();
    }
    return this.enabled;
  }

  private playTone(freq: number, type: OscillatorType, startTime: number, duration: number, gainLevel: number) {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime + startTime);

      gain.gain.setValueAtTime(gainLevel, this.ctx.currentTime + startTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + startTime + duration);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(this.ctx.currentTime + startTime);
      osc.stop(this.ctx.currentTime + startTime + duration);
    } catch (e) {
      // Audio safe fallback
    }
  }

  // Bugle military fanfare (Enlistment / Victory medals)
  public playFanfare() {
    const notes = [
      { f: 261.63, d: 0.14, t: 0 },    // C4
      { f: 329.63, d: 0.14, t: 0.14 }, // E4
      { f: 392.00, d: 0.18, t: 0.28 }, // G4
      { f: 523.25, d: 0.45, t: 0.46 }  // C5
    ];
    notes.forEach(n => this.playTone(n.f, 'triangle', n.t, n.d, 0.38));
  }

  // Taps solemn 4-note cadence (Casualty report / salute)
  public playTaps() {
    const notes = [
      { f: 392.00, d: 0.35, t: 0 },    // G4
      { f: 392.00, d: 0.35, t: 0.38 }, // G4
      { f: 523.25, d: 0.6,  t: 0.78 }, // C5
      { f: 392.00, d: 0.8,  t: 1.4 }   // G4
    ];
    notes.forEach(n => this.playTone(n.f, 'sine', n.t, n.d, 0.34));
  }

  // Clear radio confirmation beep when toggling audio ON
  public playConfirmBeep() {
    this.playTone(880, 'triangle', 0, 0.09, 0.32);
    this.playTone(1174.66, 'triangle', 0.1, 0.16, 0.35);
  }

  // Dog tag metal clink
  public playClink() {
    this.playTone(1800, 'square', 0, 0.04, 0.16);
    this.playTone(3200, 'sine', 0.02, 0.08, 0.22);
  }

  // Quick salute chirp [F]
  public playSalute() {
    this.playTone(523.25, 'triangle', 0, 0.1, 0.32);
    this.playTone(659.25, 'triangle', 0.08, 0.18, 0.36);
  }
}

export const soundFX = new SoundManager();

