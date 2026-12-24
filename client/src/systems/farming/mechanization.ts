import type { Bounds, Cell, MachineTool, Plot } from "../../entities/model.ts";

type MachineCell = Cell & { valid: boolean };

import { machineSide } from "../../entities/model.ts";
import { project } from "../../rendering/camera/world.ts";
import { drawMachine } from "../../rendering/environment/machines.ts";
import { isInside, keyOf } from "../navigation/navigation.ts";
import { stage } from "./crops.ts";

export { isMachine } from "../../entities/model.ts";
export function machineArea(
  tool: MachineTool,
  center: Cell,
  bounds: Bounds,
  byPlot: ReadonlyMap<string, Plot>,
  now: number,
): MachineCell[] {
  const cells: MachineCell[] = [];
  if (!isInside(center, bounds)) return cells;
  const side = machineSide(tool);
  const offset = side === 3 ? 1 : 0;
  const expected = tool.startsWith("arador") ? "depleted" : "ready";
  for (let row = center.row - offset; row < center.row - offset + side; row++) {
    for (
      let col = center.col - offset;
      col < center.col - offset + side;
      col++
    ) {
      const cell = { col, row };
      if (!isInside(cell, bounds)) continue;
      const plot = byPlot.get(keyOf(cell));
      cells.push({
        ...cell,
        valid: Boolean(
          plot &&
            (tool.startsWith("cultivador")
              ? !plot.crop
              : tool.startsWith("fertilizador")
                ? !plot.fertilized && stage(plot, now) === "empty"
                : stage(plot, now) === expected),
        ),
      });
    }
  }
  return cells;
}

export const minimumTargets = 4;
const patch = new Path2D("M-73 0L0-30L73 0L0 30Z");
export function drawPass(
  ctx: CanvasRenderingContext2D,
  tool: MachineTool,
  center: Cell,
  cells: readonly MachineCell[],
  scale: number,
) {
  if (!cells.length) return;
  const count = cells.filter((c) => c.valid).length;
  const ready = count >= minimumTargets;
  for (const cell of cells) {
    ctx.save();
    ctx.translate(...project(cell.col, cell.row));
    ctx.fillStyle = cell.valid
      ? ready
        ? "#d8ff4152"
        : "#ff814733"
      : "#412f291a";
    ctx.strokeStyle = cell.valid
      ? ready
        ? "#edff76"
        : "#ffaf75"
      : "#fffaaf94";
    ctx.lineWidth = (cell.valid ? 2.5 : 1) / scale;
    if (!cell.valid) ctx.setLineDash([5, 6]);
    ctx.fill(patch);
    ctx.stroke(patch);
    ctx.restore();
  }
  ctx.save();
  ctx.translate(...project(center.col, center.row));
  ctx.scale(1 / scale, 1 / scale);
  ctx.translate(0, -88 * scale);
  drawMachine(ctx, tool, 0, 0, 94);
  ctx.font = "bold 13px sans-serif";
  ctx.textAlign = "center";
  const label = ready
    ? `${count} canteiros · 1 galão${tool.startsWith("fertilizador") ? ` · ${count} doses` : tool.startsWith("cultivador") ? ` · ${count} sementes` : ""}`
    : `${count} de ${minimumTargets} necessários`;
  const width = ctx.measureText(label).width + 22;
  ctx.fillStyle = ready ? "#335619" : "#783921";
  ctx.strokeStyle = "#ffda76";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-width / 2, 0, width, 24, 10);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#fffbe8";
  ctx.fillText(label, 0, 17);
  ctx.restore();
}
