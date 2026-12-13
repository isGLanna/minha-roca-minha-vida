export function queuedPlot(plot, order) {
  if (!order) return plot;
  const next = { ...plot, ...order.cell };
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
        crop: order.crop,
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
export function lastWork(orders, key) {
  return orders.findLast(
    (o) =>
      o.key === key &&
      (["plant", "clear", "fertilize", "till"].includes(o.intent) ||
        (o.intent === "harvest" && o.type === "plot")),
  );
}
