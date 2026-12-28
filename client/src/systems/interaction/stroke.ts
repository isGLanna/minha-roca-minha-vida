import type { Cursor, Intent } from "../../engine/scene/types.ts";
import type { Cell } from "../../entities/model.ts";
import type { Interaction } from "./interaction.ts";

export type Side = "left" | "right";
export type StrokeKind = "harvest" | "prepare" | "dig" | "plant" | "fertilize";
export type StrokeTarget = {
  key: string;
  cell: Cell;
  intent: Intent;
  kind: StrokeKind;
  cursor: Cursor;
};
export interface Stroke {
  side: Side;
  kind: StrokeKind;
  cursor: Cursor;
  cells: Map<string, Cell>;
  x: number;
  y: number;
}

// Cada passada repete um só trabalho. Assim, a pá que prepara canteiros não
// abre outros no chão livre, e a colheita não vira aragem no meio do gesto.
export function strokeAction(
  action: Interaction,
  side: Side,
  hasPlot: boolean,
): { intent: Intent; kind: StrokeKind } | null {
  const intent = action[side];
  // Colher cedo custa metade das moedas e continua pedindo um clique por planta.
  if (!intent || action.earlyHarvest) return null;
  if (!hasPlot) return intent === "till" ? { intent, kind: "dig" } : null;
  switch (intent) {
    case "till":
    case "clear":
      return { intent, kind: "prepare" };
    case "harvest":
    case "plant":
    case "fertilize":
      return { intent, kind: intent };
    default:
      return null;
  }
}

export function beginStroke(
  target: StrokeTarget,
  side: Side,
  x: number,
  y: number,
): Stroke {
  const { key, cell, kind, cursor } = target;
  return { side, kind, cursor, cells: new Map([[key, cell]]), x, y };
}

// Um movimento rápido pula canteiros entre dois eventos do ponteiro.
export function extendStroke(
  stroke: Stroke,
  x: number,
  y: number,
  step: number,
  targetAt: (x: number, y: number) => StrokeTarget | null,
) {
  const { x: startX, y: startY } = stroke;
  const before = stroke.cells.size;
  const count = Math.max(
    1,
    Math.ceil(Math.hypot(x - startX, y - startY) / step),
  );
  for (let i = 1; i <= count; i++) {
    const target = targetAt(
      startX + ((x - startX) * i) / count,
      startY + ((y - startY) * i) / count,
    );
    if (target?.kind === stroke.kind && !stroke.cells.has(target.key))
      stroke.cells.set(target.key, target.cell);
  }
  stroke.x = x;
  stroke.y = y;
  return stroke.cells.size - before;
}
