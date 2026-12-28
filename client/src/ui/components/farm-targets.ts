import { cellKey } from "../../engine/scene/cells.ts";
import type {
  ObjectIndex,
  PlotIndex,
  RenderState,
  SceneEntry,
} from "../../engine/scene/types.ts";
import { footprint, isLongAnimal } from "../../entities/footprint.ts";
import type { Cell, Plot, WorldObject } from "../../entities/model.ts";
import { objectNames } from "../../entities/model.ts";
import {
  type Camera,
  treeCellAt,
  treeSlot,
  usesQuarter,
} from "../../rendering/camera/world.ts";
import { animalArt } from "../../rendering/characters/animals.ts";
import { crops, duration, stage } from "../../systems/farming/crops.ts";
import { producerReady } from "../../systems/interaction/interaction.ts";

const stepNames: Record<string, string> = {
  seed: "Semente",
  growing1: "Broto",
  growing2: "Planta jovem",
  early: "Colheita precoce (50%)",
  ready: "Pronto para colher",
  rotten: "Apodrecido",
};
export function plotLabel(plot: Plot, now: number) {
  const title = `Canteiro ${plot.id + 1}${plot.fertilized ? " · Adubado +30%" : ""}`;
  if (plot.needsTilling) return `${title} · Terra esgotada · Arar com a pá`;
  if (!plot.crop) return `${title} · Livre para plantar`;
  const phase = stage(plot, now);
  const time = Date.parse(plot.readyAt ?? "") - now;
  const remaining =
    time > 0 ? ` · ${duration(Math.max(1, Math.ceil(time / 1000)))}` : "";
  return `${title} · ${crops[plot.crop]?.name ?? plot.crop} · ${stepNames[phase] ?? phase}${remaining}`;
}

function describeObject(object: WorldObject, now: number) {
  const label = objectNames[object.kind] ?? object.kind;
  const slot = treeSlot(object);
  const name =
    slot !== undefined
      ? slot >= 4
        ? `${label} · posição ${slot - 3} de 9${isLongAnimal(object.kind) ? " · ocupa dois espaços" : ""}`
        : `${label} · posição ${slot + 1} de 4`
      : label;
  return object.production && producerReady(object, now)
    ? `${name} · ${object.production.label} disponível para recolher`
    : name;
}

export function describeCell(
  cell: Cell,
  byPlot: PlotIndex,
  byObject: ObjectIndex,
  now: number,
) {
  const key = cellKey(cell);
  const object = byObject.get(key);
  if (object) return describeObject(object, now);
  const plot = byPlot.get(key);
  return plot
    ? plotLabel(plot, now)
    : `Solo livre · coluna ${cell.col}, linha ${cell.row}`;
}

export function farmTargets(overlay: HTMLElement) {
  const targets = new Map<string, HTMLButtonElement>();
  const live = document.createElement("span");
  live.className = "sr-only";
  live.setAttribute("role", "status");
  overlay.append(live);
  overlay.tabIndex = 0;
  overlay.style.zIndex = "0";
  overlay.style.touchAction = "none";
  overlay.style.userSelect = "none";
  overlay.setAttribute(
    "aria-label",
    "Mapa da fazenda. Botão esquerdo consulta. Direito caminha, colhe ou ara o solo esgotado. Arraste um objeto para movê-lo. Com a pá, a semente ou o adubo, arraste para escolher vários canteiros. Com as mãos livres, arraste com o botão direito para colher ou arar vários. Arraste o chão ou use o botão do meio para mover a câmera. Use a roda do mouse para ajustar o zoom. Use as setas ou WASD para se mover ou selecionar. Enter inspeciona, Shift+Enter caminha ou colhe e Escape cancela.",
  );
  function treeOutline(x: number, y: number, byObject: ObjectIndex) {
    const behind = (dx: number, dy: number) =>
      byObject.has(cellKey(treeCellAt(x + dx, y + dy)));
    // A ponta da copa pode cobrir o centro de um canteiro duas linhas atrás.
    const top = behind(0, -32) ? 33 : 14;
    const left = behind(-38.5, -16) ? 20 : 1;
    const right = behind(38.5, -16) ? 80 : 99;
    return `polygon(${left}% ${top + 10}%,30% ${top}%,70% ${top}%,${right}% ${top + 10}%,${right}% 59%,63% 73%,58% 100%,42% 100%,37% 73%,${left}% 59%)`;
  }
  function update(
    entries: readonly SceneEntry[],
    width: number,
    height: number,
    {
      camera,
      tool,
      now,
      byObject,
    }: Pick<RenderState, "tool" | "now" | "byObject"> & {
      camera: Camera;
    },
  ) {
    const wanted = new Set<string>();
    let firstPlot: HTMLButtonElement | undefined;
    for (const entry of entries) {
      if (entries.length > 160 && !(entry.object && usesQuarter(entry.value)))
        continue;
      const { value, object, x, y } = entry,
        key = `${object ? "obj" : "plot"}-${value.id}`;
      const quarter = object && usesQuarter(value);
      const tree = quarter && object && !Object.hasOwn(animalArt, value.kind);
      const kind = object ? value.kind : undefined;
      const area = footprint(
        treeSlot(value),
        kind,
        object ? value.rotation : 0,
      );
      const span = Math.max(area.width, area.height);
      const small = span === 2;
      const long = span === 4;
      const high =
        kind === "moinho" || kind === "estabulo" || kind === "celeiro";
      const path = kind === "caminho";
      const wide = object && value.wide;
      const size =
          wide && kind === "curral"
            ? 300
            : wide
              ? 166
              : tree
                ? 106
                : quarter
                  ? small
                    ? 34
                    : long
                      ? 77
                      : 48
                  : object && !path
                    ? high
                      ? 108
                      : 68
                    : 152,
        h =
          wide && kind === "curral"
            ? 162
            : wide
              ? 138
              : tree
                ? 124
                : quarter
                  ? small
                    ? 34
                    : long
                      ? 64
                      : 46
                  : object && !path
                    ? high
                      ? 123
                      : 66
                    : 64;
      const sx = camera.x + x * camera.scale,
        sy =
          camera.y +
          (y -
            ((wide && kind === "curral") || long
              ? 16
              : object && !path
                ? h / 2 - 5
                : 0)) *
            camera.scale;
      if (
        sx + size * camera.scale < 0 ||
        sx - size * camera.scale > width ||
        sy + h * camera.scale < 0 ||
        sy - h * camera.scale > height
      )
        continue;
      wanted.add(key);
      let b = targets.get(key);
      if (!b) {
        b = document.createElement("button");
        b.type = "button";
        b.className = "plot-target";
        b.style.cursor = "inherit";
        if (object) {
          b.dataset.object = value.id;
          b.dataset.kind = value.kind;
          b.style.clipPath =
            kind === "curral"
              ? "polygon(50% 0,100% 37%,100% 63%,50% 100%,0 63%,0 37%)"
              : path
                ? "polygon(50% 0,100% 50%,50% 100%,0 50%)"
                : "ellipse(50% 50%)";
        } else b.dataset.plot = String(value.id);
        targets.set(key, b);
        overlay.append(b);
      }
      b.style.zIndex =
        !object && tool !== "walk" ? "8500" : String(Math.round(y + 5000));
      b.dataset.cell = cellKey(value);
      if (quarter) {
        b.dataset.slot = String(treeSlot(value));
        b.style.clipPath = tree
          ? treeOutline(x, y, byObject)
          : small
            ? "ellipse(42% 41%)"
            : long
              ? area.width === 4
                ? "polygon(0 67%,14% 20%,55% 5%,84% 12%,100% 83%,67% 100%)"
                : "polygon(0 83%,16% 12%,45% 5%,86% 20%,100% 67%,33% 100%)"
              : "ellipse(43% 42%)";
      }
      b.dataset.col = String(value.col);
      b.dataset.row = String(value.row);
      if (!object) firstPlot ??= b;
      b.tabIndex = object || b === firstPlot ? 0 : -1;
      if (!object) {
        b.dataset.stage = stage(value, now);
        b.dataset.fertilized = String(!!value.fertilized);
      }
      const label = object ? describeObject(value, now) : plotLabel(value, now);
      if (object && value.production)
        b.dataset.productionReady = String(producerReady(value, now));
      else delete b.dataset.productionReady;
      b.setAttribute("aria-label", label);
      b.style.left = `${sx}px`;
      b.style.top = `${sy}px`;
      b.style.width = `${size * camera.scale}px`;
      b.style.height = `${h * camera.scale}px`;
    }
    for (const [key, b] of targets)
      if (!wanted.has(key)) {
        if (document.activeElement === b)
          (firstPlot ?? overlay).focus({ preventScroll: true });
        b.remove();
        targets.delete(key);
      }
  }

  return {
    update,
    announce(message: string) {
      if (live.textContent !== message) live.textContent = message;
    },
    close() {
      for (const target of targets.values()) target.remove();
      targets.clear();
      live.remove();
    },
  };
}
