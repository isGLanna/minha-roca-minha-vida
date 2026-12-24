import type { Order } from "../../engine/scene/types.ts";
import type { Plot } from "../../entities/model.ts";

export function queuedPlot(
  plot: Plot | undefined,
  order: Order | undefined,
): Plot | undefined {
  if (!order || !plot) return plot;
  const next = { ...plot, ...order.cell };
  switch (order.intent) {
    case "harvest":
    case "clear":
    case "till":
    case "fertilize":
      return {
        ...next,
        crop: null,
        plantedAt: null,
        readyAt: null,
        rotAt: null,
        fertilized: order.intent === "fertilize",
        needsTilling: order.intent === "harvest",
      };
    case "plant":
      return {
        ...next,
        crop: order.crop ?? null,
        needsTilling: false,
        readyAt: null,
        rotAt: null,
      };
    default:
      return plot;
  }
}

// A projeção é local. Cada ordem continua dependendo da confirmação anterior.
export function lastWork(orders: readonly Order[], key: string) {
  return orders.findLast(
    (o) =>
      o.key === key &&
      (["plant", "clear", "fertilize", "till"].includes(o.intent) ||
        (o.intent === "harvest" && o.type === "plot")),
  );
}
