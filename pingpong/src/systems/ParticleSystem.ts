// src/systems/ParticleSystem.ts — Sistema de partículas
import { Particle } from '../entities/Particle';

export class ParticleSystem {
  private particles: Particle[] = [];

  /** Adiciona partículas ao sistema */
  add(particles: Particle[]): void {
    this.particles.push(...particles);
  }

  /** Atualiza todas as partículas - remove mortas */
  update(dt: number): void {
    this.particles = this.particles.filter(p => p.update(dt));
  }

  /** Renderiza todas as partículas */
  render(ctx: CanvasRenderingContext2D): void {
    for (const p of this.particles) {
      p.render(ctx);
    }
  }

  /** Limpa todas as partículas */
  clear(): void {
    this.particles.length = 0;
  }

  /** Número atual de partículas */
  get count(): number {
    return this.particles.length;
  }
}