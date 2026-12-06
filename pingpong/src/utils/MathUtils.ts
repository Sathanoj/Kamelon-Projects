// src/utils/MathUtils.ts — Utilitários matemáticos

/** Limita valor entre min e max */
export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

/** Interpolação linear */
export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/** Número aleatório entre min e max (inclusivo) */
export function randomRange(min: number, max: number): number {
  return Math.random() * (max - min) + min;
}

/** Inteiro aleatório entre min e max (inclusivo) */
export function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/** Escolhe aleatoriamente um elemento do array */
export function randomChoice<T>(arr: readonly T[]): T {
  const idx = randomInt(0, arr.length - 1);
  return arr[idx] as T;
}

/** Calcula ponto de intercepção da bola para a IA */
export function calculateInterceptY(
  ballX: number, ballY: number,
  ballVX: number, ballVY: number,
  paddleX: number,
  arenaTop: number, arenaBottom: number
): number {
  if (ballVX === 0) return ballY;

  // Tempo até a bola chegar no X da raquete
  const timeToPaddle = (paddleX - ballX) / ballVX;
  if (timeToPaddle < 0) return ballY; // bola indo para longe

  // Simula quique nas paredes até chegar na raquete
  let predictedY = ballY + ballVY * timeToPaddle;
  let currentVY = ballVY;

  // Reflete nas paredes superior/inferior
  while (predictedY < arenaTop || predictedY > arenaBottom) {
    if (predictedY < arenaTop) {
      predictedY = arenaTop + (arenaTop - predictedY);
      currentVY = -currentVY;
    } else if (predictedY > arenaBottom) {
      predictedY = arenaBottom - (predictedY - arenaBottom);
      currentVY = -currentVY;
    }
  }

  return predictedY;
}

/** Verifica colisão círculo-rectângulo */
export function circleRectCollide(
  cx: number, cy: number, r: number,
  rx: number, ry: number, rw: number, rh: number
): boolean {
  const closestX = clamp(cx, rx, rx + rw);
  const closestY = clamp(cy, ry, ry + rh);
  const dx = cx - closestX;
  const dy = cy - closestY;
  return (dx * dx + dy * dy) <= (r * r);
}

/** Normaliza dt para 60fps (16.67ms) */
export function normalizeDt(dt: number, targetFps: number = 60): number {
  return dt / (1000 / targetFps);
}