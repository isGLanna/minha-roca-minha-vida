import type { RenderState, SceneActions } from "../../engine/scene/types.ts";
import type { Bounds, ExpansionDirection } from "../../entities/model.ts";
import { type Camera, project } from "../../rendering/camera/world.ts";
import { initialWorld } from "../../systems/farming/crops.ts";
import type { OpenPanel } from "./panels.ts";
import "./expansion.css";

import {
  coinsPerCell,
  expansionStep,
} from "../../systems/construction/expansion.ts";

const amount = new Intl.NumberFormat("pt-BR");

export function chooseExpansion(
  open: OpenPanel,
): SceneActions["chooseExpansion"] {
  return (name, price, buy) => {
    const body = open(
      "expansion",
      `Expandir para ${name.toLowerCase()}`,
      `<p><b>+${price.cells} quadrados</b> · ${coinsPerCell} moedas por quadrado.</p>
       <p>Escolha como pagar pela faixa inteira.</p>`,
    );
    for (const currency of ["coins", "greenCoins"] as const) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = currency === "coins" ? "button" : "button primary";
      button.dataset.currency = currency;
      const unit = currency === "coins" ? "moedas" : "notas";
      button.disabled = !price.affordable[currency];
      button.textContent = `Pagar ${amount.format(price[currency])} ${unit}${button.disabled ? " · Saldo insuficiente" : ""}`;
      button.onclick = () => buy(currency);
      body.append(button);
    }
  };
}

const directions = [
  ["south", "inferior esquerda", "Sul"],
  ["east", "inferior direita", "Leste"],
] as const;

function border(
  ctx: CanvasRenderingContext2D,
  start: readonly [number, number],
  end: readonly [number, number],
  scale: number,
  active: boolean,
) {
  const dx = end[0] - start[0],
    dy = end[1] - start[1];
  const length = Math.hypot(dx, dy) * scale;
  ctx.save();
  ctx.translate(...start);
  ctx.rotate(Math.atan2(dy, dx));
  ctx.scale(1 / scale, Math.sign(dx) / scale);
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.setLineDash([9, 7]);
  ctx.strokeStyle = active ? "#fffce1" : "#fff2b6ce";
  ctx.lineWidth = active ? 4 : 2.5;
  ctx.beginPath();
  ctx.moveTo(2, 3);
  ctx.lineTo(length - 2, 3);
  ctx.stroke();
  ctx.setLineDash([]);
  // As marcas apontam para fora da propriedade e mantêm o tamanho ao afastar a câmera.
  const n = Math.max(1, Math.round(length / 186));
  for (let i = 0; i < n; i++) {
    const x = (length * (i + 0.5)) / n;
    ctx.beginPath();
    ctx.moveTo(x - 11, 9);
    ctx.lineTo(x, 15);
    ctx.lineTo(x + 11, 9);
    ctx.lineTo(x + 11, 16);
    ctx.lineTo(x, 23);
    ctx.lineTo(x - 11, 16);
    ctx.closePath();
    ctx.strokeStyle = "#4b6625";
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = active ? "#fff38c" : "#fff7ca";
    ctx.fill();
  }
  ctx.restore();
}

function previewStrip(
  ctx: CanvasRenderingContext2D,
  edge: ExpansionDirection,
  bounds: Bounds,
  scale: number,
) {
  const { minRow, maxRow, minCol, maxCol } = bounds;
  const south = edge === "south";
  ctx.save();
  ctx.lineWidth = 1.5 / scale;
  for (let n = 1; n <= expansionStep; n++) {
    for (let i = south ? minCol : minRow; i <= (south ? maxCol : maxRow); i++) {
      const col = south ? i : maxCol + n,
        row = south ? maxRow + n : i;
      ctx.beginPath();
      ctx.moveTo(...project(col - 0.5, row - 0.5));
      ctx.lineTo(...project(col + 0.5, row - 0.5));
      ctx.lineTo(...project(col + 0.5, row + 0.5));
      ctx.lineTo(...project(col - 0.5, row + 0.5));
      ctx.closePath();
      ctx.fillStyle = n === 1 ? "#c8ec53a8" : "#d4f17691";
      ctx.strokeStyle = "#fffdc2";
      ctx.fill();
      ctx.stroke();
    }
  }
  ctx.restore();
}

// Cada zona interativa acompanha a borda projetada do mapa. A câmera permanece
// estável na prévia e nenhuma zona cobre as células utilizáveis do terreno.
export function expansionControls(
  scene: HTMLElement,
  redraw: () => void,
  expand: (direction: ExpansionDirection, name: string) => void,
  signal: AbortSignal,
) {
  const board = scene.closest(".game-board");
  if (!board) throw new Error("Tabuleiro ausente");
  const layer = document.createElement("div");
  layer.className = "expansion-layer";
  layer.hidden = true;
  const hint = document.createElement("span");
  hint.className = "edge-preview";
  hint.setAttribute("role", "status");
  hint.hidden = true;
  layer.append(hint);
  scene.append(layer);
  let selection: ExpansionDirection | "" = "",
    touch = "";
  function highlight(dir: ExpansionDirection | "") {
    if (selection === dir) return;
    selection = dir;
    layer.dataset.preview = dir;
    hint.hidden = !dir;
    redraw();
  }
  function close() {
    touch = "";
    highlight("");
  }
  const edges = directions.map(([dir, label, name]) => {
    const target = document.createElement("button");
    target.type = "button";
    target.className = "land-edge";
    target.dataset.direction = dir;
    target.onpointerenter = (e) => {
      if (e.pointerType === "mouse") highlight(dir);
    };
    target.onfocus = () => {
      if (target.matches(":focus-visible")) highlight(dir);
    };
    target.onblur = () => {
      if (selection === dir) close();
    };
    target.onpointerleave = (e) => {
      if (e.pointerType === "mouse" && selection === dir) close();
    };
    target.onclick = (event) => {
      if (layer.hidden || target.hidden) return;
      if (event.pointerType === "touch" && touch !== dir) {
        touch = dir;
        highlight(dir);
        return;
      }
      close();
      expand(dir, name);
    };
    layer.append(target);
    return { dir, target, label };
  });
  board.addEventListener(
    "pointerdown",
    (e) => {
      if (e.target instanceof Node && !layer.contains(e.target)) close();
    },
    { signal, capture: true },
  );
  document.addEventListener(
    "keydown",
    (e) => {
      if (e.key === "Escape") close();
    },
    { signal },
  );
  function draw(
    ctx: CanvasRenderingContext2D,
    camera: Camera,
    bounds: Bounds,
    offer: RenderState["availableExpansion"],
  ) {
    const { minCol, maxCol, minRow, maxRow } = bounds;
    const width = maxCol - minCol + 1,
      height = maxRow - minRow + 1;
    layer.dataset.size = `${width} × ${height}`;
    layer.hidden =
      !initialWorld ||
      !offer ||
      (width + expansionStep > initialWorld.maxWidth &&
        height + expansionStep > initialWorld.maxHeight);
    if (layer.hidden || (selection && !offer?.[selection])) {
      selection = touch = "";
      layer.dataset.preview = "";
      hint.hidden = true;
    }
    if (layer.hidden || !initialWorld || !offer) return;
    const end = project(maxCol + 0.5, maxRow + 0.5);
    const { scale } = camera;
    for (const { dir, target, label } of edges) {
      const south = dir === "south";
      const w = width + (south ? 0 : expansionStep),
        h = height + (south ? expansionStep : 0);
      const price = offer[dir];
      target.hidden =
        !price || w > initialWorld.maxWidth || h > initialWorld.maxHeight;
      if (!price || target.hidden) continue;
      const requirement = `Nível ${price.requiredLevel} · ${amount.format(price.coins)} moedas ou ${price.greenCoins} notas`;
      const active = selection === dir;
      const start = south
        ? project(minCol - 0.5, maxRow + 0.5)
        : project(maxCol + 0.5, minRow - 0.5);
      const dx = (end[0] - start[0]) * scale,
        dy = (end[1] - start[1]) * scale;
      const len = Math.hypot(dx, dy);
      const angle = Math.atan2(dy, dx);
      // O lado esquerdo cresce em y local positivo, o direito em y negativo.
      const sy = south ? 1 : -1;
      const x = camera.x + start[0] * scale,
        y = camera.y + start[1] * scale;
      const margin = Math.min(20, len * 0.08);
      target.style.width = `${len - 2 * margin}px`;
      target.style.transform = `translate(${x}px,${y}px) rotate(${angle}rad) translateX(${margin}px) scaleY(${sy})`;
      const size = `${w} × ${h}`;
      target.setAttribute(
        "aria-label",
        `Expandir borda ${label} para ${size} quadrados · ${requirement}`,
      );
      if (active) {
        previewStrip(ctx, dir, bounds, scale);
        hint.textContent = `${touch ? "Toque de novo · " : ""}${width} × ${height} → ${size} · ${requirement}`;
        hint.style.left = `${Math.min(scene.clientWidth - hint.offsetWidth / 2 - 4, Math.max(hint.offsetWidth / 2 + 4, x + dx / 2))}px`;
        hint.style.top = `${Math.max(42, Math.min(scene.clientHeight - 68, y + dy / 2 + 42))}px`;
      }
      border(ctx, start, end, scale, active);
    }
  }
  return {
    draw,
    close,
    active: () => !!selection,
    dispose: () => layer.remove(),
  };
}
