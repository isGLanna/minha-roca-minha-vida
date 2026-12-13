// Somente contornos fixos das ilustrações entram no cache.
const paths = new Map<string, Path2D>();
export function path(d: string) {
  const cached = paths.get(d);
  if (cached) return cached;
  const result = new Path2D(d);
  paths.set(d, result);
  return result;
}

export function oval(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rx: number,
  ry: number,
  angle: number,
  color: string | CanvasGradient | CanvasPattern,
) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2);
  ctx.fill();
}

export function shape(
  ctx: CanvasRenderingContext2D,
  d: string,
  color: string | CanvasGradient | CanvasPattern,
) {
  ctx.fillStyle = color;
  ctx.fill(path(d));
}

export function line(
  ctx: CanvasRenderingContext2D,
  d: string,
  color: string | CanvasGradient | CanvasPattern,
  width: number,
) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke(path(d));
}
