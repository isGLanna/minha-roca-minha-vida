import type { Bounds, Camera } from "../camera/world.ts";
import { drawWaterMotion, waterRect } from "../camera/world.ts";
import { context2D } from "../canvas.ts";

// Um recorte transparente mantém as ondulações independentes do mapa e dos sprites.
export function waterLayer(scene: HTMLElement, signal: AbortSignal) {
  const layer = document.createElement("canvas");
  layer.setAttribute("aria-hidden", "true");
  layer.className = "river-motion";
  layer.style.cssText = "position:absolute;pointer-events:none";
  scene.querySelector(".soil-canvas")?.after(layer);
  const ctx = context2D(layer);
  let timer: ReturnType<typeof setTimeout> | undefined,
    area: ReturnType<typeof waterRect>,
    view: Parameters<typeof waterRect>,
    enabled = false;
  function stop() {
    clearTimeout(timer);
    timer = undefined;
  }
  function frame() {
    if (!enabled || !area || document.hidden || signal.aborted) return;
    ctx.resetTransform();
    ctx.clearRect(0, 0, layer.width, layer.height);
    const sx = layer.width / area.width,
      sy = layer.height / area.height;
    ctx.setTransform(sx, 0, 0, sy, -area.x * sx, -area.y * sy);
    ctx.save();
    drawWaterMotion(ctx, ...view, performance.now());
    ctx.restore();
    timer = setTimeout(frame, 80);
  }
  function resume() {
    stop();
    frame();
  }
  document.addEventListener("visibilitychange", resume, { signal });
  signal.addEventListener(
    "abort",
    () => {
      stop();
      layer.remove();
    },
    { once: true },
  );
  return (
    camera: Camera,
    width: number,
    height: number,
    bounds: Bounds,
    motion: boolean,
  ) => {
    enabled = motion;
    view = [camera, width, height, bounds];
    area = motion ? waterRect(...view) : null;
    layer.hidden = !area;
    if (area) {
      const dpr = Math.min(1.5, window.devicePixelRatio || 1);
      const w = Math.ceil(area.width * dpr),
        h = Math.ceil(area.height * dpr);
      if (layer.width !== w) layer.width = w;
      if (layer.height !== h) layer.height = h;
      layer.style.left = `${area.x}px`;
      layer.style.top = `${area.y}px`;
      layer.style.width = `${area.width}px`;
      layer.style.height = `${area.height}px`;
    }
    resume();
  };
}
