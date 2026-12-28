import type { Cell, Order, WorkAction } from "../../engine/scene/types.ts";
import { actionMs } from "../../systems/interaction/interaction.ts";
import type { Camera } from "../camera/world.ts";
import { cellPoint } from "../camera/world.ts";
import { context2D } from "../canvas.ts";
import { drawCrop } from "../environment/crops.ts";

export function seedCursor(crop: string) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 48;
  const ctx = context2D(canvas);
  ctx.lineJoin = "round";
  ctx.lineWidth = 2;
  ctx.strokeStyle = "#60330f";
  ctx.fillStyle = "#fff2be";
  ctx.beginPath();
  ctx.arc(28, 28, 18, 0, 2 * Math.PI);
  ctx.fill();
  ctx.stroke();
  drawCrop(ctx, crop, 28, 46, 37);
  const pointer = new Path2D("M2 2 L5 26 L11 19 L17 29 L22 26 L16 16 L26 14 Z");
  ctx.fillStyle = "#fff";
  ctx.fill(pointer);
  ctx.stroke(pointer);
  return `url("${canvas.toDataURL()}") 2 2, crosshair`;
}

// Os losangos ficam por cima das plantas para mostrar o alcance da passada.
export function drawSelection(
  ctx: CanvasRenderingContext2D,
  cells: Iterable<Cell>,
  tile: Path2D,
  scale: number,
) {
  ctx.save();
  ctx.fillStyle = "#d8ff8a66";
  ctx.strokeStyle = "#f6ffd0";
  ctx.lineWidth = 3 / scale;
  for (const cell of cells) {
    const [x, y] = cellPoint(cell);
    ctx.save();
    ctx.translate(x, y);
    ctx.fill(tile);
    ctx.stroke(tile);
    ctx.restore();
  }
  ctx.restore();
}

export function drawQueue(
  ctx: CanvasRenderingContext2D,
  orders: readonly Order[],
  scale: number,
) {
  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const r = 11 / scale;
  ctx.font = `bold ${13 / scale}px sans-serif`;
  const seen = new Set<string>();
  for (const [index, { cell, key }] of orders.entries()) {
    if (seen.has(key)) continue;
    seen.add(key);
    const [x, y] = cellPoint(cell);
    ctx.fillStyle = "#4b7929";
    ctx.strokeStyle = "#ffe295";
    ctx.lineWidth = 2 / scale;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#fff";
    ctx.fillText(String(index + 1), x, y);
  }
  ctx.restore();
}

const labels: Partial<Record<WorkAction, string>> = {
  eggs: "Recolhendo ovos",
  milk: "Tirando leite",
  truffle: "Recolhendo trufas",
  wool: "Recolhendo lã",
  freight: "Recebendo vale de frete",
  fruit: "Colhendo frutas",
  cultivador: "Semeando em lote",
  fertilizador: "Adubando em lote",
  arador: "Arando em lote",
  colheitadeira: "Colhendo em lote",
  fertilize: "Adubando",
  place: "Colocando a peça",
  plant: "Plantando",
  till: "Arando",
  clear: "Limpando",
  harvest: "Colhendo",
};
export function workMeter(scene: HTMLElement) {
  const bar = document.createElement("div");
  bar.className = "work-meter";
  bar.setAttribute("role", "progressbar");
  bar.setAttribute("aria-valuemax", String(actionMs));
  bar.hidden = true;
  bar.style.cssText =
    "position:absolute;pointer-events:none;transform:translate(-50%,-100%);width:58px;height:11px;box-sizing:border-box;padding:1px;border:2px solid #633c1c;background:#442e1d;border-radius:10px;box-shadow:0 0 0 1px #fff9b5,0 3px 4px #0005;";
  const fill = document.createElement("div");
  fill.style.cssText =
    "height:100%;border-radius:9px;background:linear-gradient(#fffd91,#91e533 60%,#6db919);transform-origin:left";
  bar.append(fill);
  scene.append(bar);
  return (
    intent: WorkAction | null,
    start: number,
    camera: Camera,
    x: number,
    y: number,
  ) => {
    bar.hidden = !intent;
    if (!intent) return;
    const elapsed = Math.round(Math.min(actionMs, performance.now() - start));
    bar.setAttribute(
      "aria-label",
      labels[intent.split("-")[0] as WorkAction] ?? "Trabalhando",
    );
    bar.setAttribute("aria-valuenow", String(elapsed));
    bar.style.left = `${camera.x + x * camera.scale}px`;
    bar.style.top = `${Math.max(17, camera.y + (y - 71) * camera.scale - 4)}px`;
    fill.style.transform = `scaleX(${elapsed / actionMs})`;
  };
}
