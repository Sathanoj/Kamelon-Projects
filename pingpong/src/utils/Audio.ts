// src/utils/Audio.ts — Web Audio API sintetizada (zero assets)
/** Singleton para áudio do jogo */
export class Audio {
  private static instance: Audio;
  private ctx: AudioContext | null = null;
  private initialized: boolean = false;

  private constructor() {}

  static getInstance(): Audio {
    if (!Audio.instance) Audio.instance = new Audio();
    return Audio.instance;
  }

  /** Inicializa AudioContext (precisa de user gesture) */
  init(): void {
    if (this.initialized) return;

    try {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      this.initialized = true;
    } catch (e) {
      console.warn('[Audio] Web Audio API não suportada:', e);
    }
  }

  /** Resume context se suspenso (call no primeiro click/keydown) */
  resume(): void {
    if (this.ctx?.state === 'suspended') {
      this.ctx.resume();
    }
  }

  /** Toca beep sintetizado */
  playBeep(frequency: number, duration: number, type: OscillatorType = 'sine'): void {
    if (!this.ctx) return;

    const now = this.ctx.currentTime;

    // Oscilador
    const osc = this.ctx.createOscillator();
    osc.type = type;
    osc.frequency.value = frequency;

    // Envelope de ganho (attack rápido, release suave)
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.15, now + 0.005); // Attack
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration); // Release

    // Conecta: osc -> gain -> destination
    osc.connect(gain);
    gain.connect(this.ctx.destination);

    // Toca
    osc.start(now);
    osc.stop(now + duration + 0.01);
  }

  /** Verifica se áudio está disponível */
  isAvailable(): boolean {
    return this.ctx !== null;
  }
}

/** Helper para obter instância única */
export const audio = Audio.getInstance();