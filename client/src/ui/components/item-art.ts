import type { Item } from "../../entities/model.ts";
import { renderWorldItem } from "../../rendering/camera/world.ts";
import { renderSeed } from "../../rendering/environment/crops.ts";
// As imagens dos itens ocultos só são desenhadas quando entram na área visível.
export function visibleItems(signal: AbortSignal) {
  const items = new WeakMap<
    HTMLCanvasElement,
    Parameters<typeof drawItem>[1]
  >();
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting || signal.aborted) continue;
      const canvas = entry.target as HTMLCanvasElement;
      const item = items.get(canvas);
      if (item) drawItem(canvas, item);
      observer.unobserve(canvas);
    }
  });
  signal.addEventListener("abort", () => observer.disconnect(), { once: true });
  return (canvas: HTMLCanvasElement, item: Parameters<typeof drawItem>[1]) => {
    items.set(canvas, item);
    observer.observe(canvas);
  };
}
export function drawItem(
  canvas: HTMLCanvasElement,
  item: Pick<Item, "id" | "category">,
) {
  if (item.category === "sementes") renderSeed(canvas, item.id);
  else renderWorldItem(canvas, item.id.replace(/^base-/, ""));
}
