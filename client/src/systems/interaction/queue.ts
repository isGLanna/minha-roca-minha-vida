import type { InteractionPlot } from "../../entities/model.ts";
import type { Cell } from "../navigation/navigation.ts";

interface WorkOrder {
  cell: Cell;
  key: string;
  intent: string;
  type: string;
  crop?: string | null;
}
export function queuedPlot(
  plot: InteractionPlot | undefined,
  order: WorkOrder | undefined,
): InteractionPlot | undefined {
  if (!order) return plot;
  const next = {
    crop: null,
    fertilized: false,
    needsTilling: false,
    plantedAt: null,
    readyAt: null,
    rotAt: null,
    ...plot,
    ...order.cell,
  };
  switch (order.intent) {
    case "harvest":
    case "clear":
    case "till":
      return {
        ...next,
        crop: null,
        fertilized: false,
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
    case "fertilize":
      return { ...next, fertilized: true };
    default:
      return plot;
  }
}

// A projeção é local. Cada ordem continua dependendo da confirmação anterior.
export function lastWork<T extends WorkOrder>(
  orders: readonly T[],
  key: string,
) {
  return orders.findLast(
    (o) =>
      o.key === key &&
      (["plant", "clear", "fertilize", "till"].includes(o.intent) ||
        (o.intent === "harvest" && o.type === "plot")),
  );
}
