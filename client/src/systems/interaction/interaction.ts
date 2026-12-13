import type { FarmObject, InteractionPlot } from "../../entities/model.ts";

type Interaction = { cursor: string; left?: string; right?: string };

import { stage } from "../farming/crops.ts";

export function producerReady(
  object: FarmObject | undefined,
  now: number,
): boolean {
  return Boolean(
    object?.production && Date.parse(object.production.readyAt) <= now,
  );
}

// A dica do ponteiro e a ação contextual precisam consultar o mesmo estágio.
export function interaction(
  plot: InteractionPlot | undefined,
  object: FarmObject | undefined,
  tool: string,
  visiting: boolean,
  now: number,
): Interaction {
  const inspect = { cursor: "inspect" };
  if (object) {
    if (producerReady(object, now))
      return { cursor: "harvest", right: "harvest" };
    return object.production ? { cursor: "grow" } : inspect;
  }
  if (!plot) {
    if (!visiting && tool === "plow") return { cursor: "till", left: "till" };
    if (!visiting && tool === "path") return { cursor: "move", left: "place" };
    return { cursor: "" };
  }
  const phase = stage(plot, now);
  if (phase === "ready") return { cursor: "harvest", right: "harvest" };
  if (visiting)
    return plot.crop && phase !== "rotten" ? { cursor: "grow" } : inspect;
  if (phase === "depleted" || phase === "rotten") {
    const action = phase === "depleted" ? "till" : "clear";
    return {
      cursor: action,
      left: tool === "plow" ? action : undefined,
      right: action,
    };
  }
  if (tool === "fertilize" && !plot.fertilized)
    return { cursor: "fertilize", left: "fertilize" };
  if (phase === "empty")
    return {
      cursor: "seed",
      left: tool === "select" ? "plant" : undefined,
      right: tool === "select" ? "plant" : "choose",
    };
  return { cursor: "grow" };
}

export const actionMs = 300;
