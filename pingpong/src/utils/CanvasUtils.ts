// src/utils/CanvasUtils.ts — Helpers de renderização neon para Canvas 2D
import { NEON_COLORS } from '../core/Config';

/** Desenha retângulo com glow neon */
export function neonRect(
  ctx: CanvasRenderingContext2D,
  x: number, y: number, w: number, h: number,
  color: string,
  blur: number = 15,
  radius: number = 4
): void {
  ctx.save();
  ctx.shadowColor = color;
  ctx.shadowBlur = blur;
  ctx.fillStyle = color;

  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** Desenha círculo com glow neon */
export function neonCircle(
  ctx: CanvasRenderingContext2D,
  x: number, y: number, r: number,
  color: string,
  blur: number = 20
): void {
  ctx.save();
  ctx.shadowColor = color;
  ctx.shadowBlur = blur;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Desenha texto centralizado com glow */
export function neonText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number, y: number,
  font: string,
  color: string = NEON_COLORS.TEXT,
  blur: number = 15
): void {
  ctx.save();
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.shadowColor = color;
  ctx.shadowBlur = blur;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
  ctx.restore();
}

/** Desenha texto alinhado à esquerda com glow */
export function neonTextLeft(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number, y: number,
  font: string,
  color: string = NEON_COLORS.TEXT,
  blur: number = 10
): void {
  ctx.save();
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.shadowColor = color;
  ctx.shadowBlur = blur;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
  ctx.restore();
}

/** Desenha linha central tracejada (estilo Pong) */
export function drawCenterLine(
  ctx: CanvasRenderingContext2D,
  x: number,
  top: number, bottom: number,
  color: string = NEON_COLORS.TEXT,
  dashLen: number = 15,
  gapLen: number = 10
): void {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.shadowColor = color;
  ctx.shadowBlur = 5;
  ctx.setLineDash([dashLen, gapLen]);

  ctx.beginPath();
  ctx.moveTo(x, top);
  ctx.lineTo(x, bottom);
  ctx.stroke();
  ctx.restore();
}

/** Desenha arena (fundo + linha central) */
export function drawArena(
  ctx: CanvasRenderingContext2D,
  w: number, h: number,
  bgColor: string = NEON_COLORS.BG
): void {
  // Fundo
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, w, h);

  // Linha central
  drawCenterLine(ctx, w / 2, 0, h);
}

/** Limpa tela com cor de fundo */
export function clearScreen(
  ctx: CanvasRenderingContext2D,
  w: number, h: number,
  color: string = NEON_COLORS.BG
): void {
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, w, h);
}

/** Desenha botão de menu com hover */
export interface MenuButton {
  text: string;
  x: number; y: number;
  w: number; h: number;
  color: string;
  hoverColor: string;
  isHovered: boolean;
  action: () => void;
}

export function drawMenuButton(
  ctx: CanvasRenderingContext2D,
  btn: MenuButton,
  font: string = 'bold 20px system-ui'
): void {
  const { x, y, w, h, color, hoverColor, isHovered } = btn;
  const c = isHovered ? hoverColor : color;
  const blur = isHovered ? 25 : 15;

  ctx.save();
  ctx.shadowColor = c;
  ctx.shadowBlur = blur;
  ctx.fillStyle = c;

  // Retângulo arredondado
  const radius = 8;
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
  ctx.fill();

  // Texto
  ctx.shadowBlur = 0;
  ctx.fillStyle = isHovered ? '#ffffff' : '#e0e0e0';
  ctx.font = font;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(btn.text, x + w / 2, y + h / 2);
  ctx.restore();
}

/** Verifica se ponto está dentro do botão */
export function pointInButton(px: number, py: number, btn: MenuButton): boolean {
  return px >= btn.x && px <= btn.x + btn.w && py >= btn.y && py <= btn.y + btn.h;
}