/**
 * AmbientAudio — simple HTMLAudioElement wrapper.
 * Loops the first LOOP_END seconds of an MP3 at low volume.
 * Much more reliable than Web Audio API for basic playback.
 */

const AUDIO_SRC = '/nastelbom-background-music-463062.mp3';
const LOOP_END = 10;    // seconds
const BASE_VOLUME = 0.05;

class AmbientAudioManager {
  private audio: HTMLAudioElement | null = null;
  private fadeRaf: number = 0;
  private muted = false;
  private playing = false;
  private initialized = false;

  private create() {
    if (this.audio) return;
    const a = new Audio(AUDIO_SRC);
    a.volume = 0;
    a.preload = 'auto';

    // Loop within 0–LOOP_END seconds
    a.addEventListener('timeupdate', () => {
      if (a.currentTime >= LOOP_END) {
        a.currentTime = 0;
      }
    });

    this.audio = a;
    this.initialized = true;
  }

  /** Call inside a user gesture handler (mousemove / pointerdown). */
  play() {
    if (this.playing) return;
    this.create();
    if (!this.audio) return;

    this.audio.currentTime = 0;
    const promise = this.audio.play();
    if (promise) {
      promise.catch((e) => console.warn('[AmbientAudio] play() blocked:', e));
    }
    this.playing = true;
    if (!this.muted) this.fadeIn();
  }

  stop() {
    if (!this.audio || !this.playing) return;
    cancelAnimationFrame(this.fadeRaf);
    this.audio.pause();
    this.audio.currentTime = 0;
    this.audio.volume = 0;
    this.playing = false;
  }

  fadeIn(duration = 1800) {
    if (!this.audio || this.muted) return;
    cancelAnimationFrame(this.fadeRaf);
    const start = performance.now();
    const from = this.audio.volume;
    const to = BASE_VOLUME;

    const tick = () => {
      if (!this.audio) return;
      const elapsed = performance.now() - start;
      const t = Math.min(elapsed / duration, 1);
      this.audio.volume = from + (to - from) * t;
      if (t < 1) this.fadeRaf = requestAnimationFrame(tick);
    };
    this.fadeRaf = requestAnimationFrame(tick);
  }

  fadeOut(duration = 1200) {
    if (!this.audio) return;
    cancelAnimationFrame(this.fadeRaf);
    const start = performance.now();
    const from = this.audio.volume;

    const tick = () => {
      if (!this.audio) return;
      const elapsed = performance.now() - start;
      const t = Math.min(elapsed / duration, 1);
      this.audio.volume = from * (1 - t);
      if (t < 1) {
        this.fadeRaf = requestAnimationFrame(tick);
      }
    };
    this.fadeRaf = requestAnimationFrame(tick);
  }

  setMuted(muted: boolean) {
    this.muted = muted;
    if (muted) {
      this.fadeOut(400);
    } else if (this.playing) {
      this.fadeIn(400);
    }
  }

  isPlaying() { return this.playing; }
  isInitialized() { return this.initialized; }
  isMuted() { return this.muted; }
}

export const ambientAudio = new AmbientAudioManager();
