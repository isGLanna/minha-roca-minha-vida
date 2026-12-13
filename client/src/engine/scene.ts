import { requiredElement } from "@platform/components/index";
import type { Farm, FarmObject, Plot } from "../entities/model.ts";
import type { Direction } from "../network/farm-socket.ts";
import type { Gain } from "../rendering/effects/gains.ts";
import type { Cell } from "../systems/navigation/navigation.ts";

export type Entity =
  | { type: "plot"; value: Plot }
  | { type: "object"; value: FarmObject };
type Target = Entity & { key: string };
type Located = { x: number; y: number };
type Entry = Located &
  ({ object: true; value: FarmObject } | { object: false; value: Plot });
type LayerEntry = Entry | (Located & { player: true });
type Camera = ReturnType<typeof cameraFor>;
type Action = { type: "object" | "plot" | "cell"; cell: Cell; stamp: string };
type ExtraOrder = {
  direction?: Direction;
  name?: string;
  price?: number;
  source?: Plot | FarmObject;
  sourceID?: string | number;
  sourceType?: Entity["type"];
  crop?: string | null;
  giftOnly?: boolean;
};
export type SceneOrder = Action &
  ExtraOrder & {
    tool: string;
    intent: string;
    key: string;
    after?: SceneOrder;
    invalid?: boolean;
    sent?: boolean;
    worked?: boolean;
  };
type Answer = boolean | undefined | Promise<boolean | undefined>;
interface SceneActions {
  expand(direction: Direction, name: string): Answer;
  visiting(): boolean;
  canMove(): boolean;
  onMove(type: Entity["type"], id: string | number, cell: Cell): Answer;
  onRemove(type: Entity["type"], id: string | number): Answer;
  onMachine(tool: string, cell: Cell): Answer;
  onObject(object: FarmObject): Answer;
  onCell(cell: Cell, intent: string): Answer;
  onBlocked(message: string): void;
  prepareSeed(
    orders: readonly SceneOrder[],
  ): { crop: string; giftOnly: boolean } | undefined;
  reserveFertilizer(count: number): boolean;
  onWalk?(): void;
  onApproach?(): void;
  onInspect?(entry: Entity): void;
}
interface Gesture {
  id: number;
  source: Target | null;
  destination: Cell | null;
  startX: number;
  startY: number;
  centerX: number;
  centerY: number;
  scale: number;
  dragged: boolean;
  longPressed: boolean;
  timer: number;
}
function requireContext(canvas: HTMLCanvasElement): CanvasRenderingContext2D {
  const context = canvas.getContext("2d");
  if (!context)
    throw new Error("O navegador não disponibilizou o desenho da fazenda.");
  return context;
}
function tree(value?: Plot | FarmObject) {
  return value && "kind" in value ? isTree(value) : false;
}

import { levelOf, objectNames } from "../entities/model.ts";
import {
  cameraFor,
  cellAt,
  cellPoint,
  drawObject,
  drawWorld,
  initialBounds,
  isTree,
  project,
  treeCellAt,
  treeSlot,
} from "../rendering/camera/world.ts";
import { drawFarmer } from "../rendering/characters/farmer.ts";
import { floatingGains } from "../rendering/effects/gains.ts";
import { waterLayer } from "../rendering/effects/water.ts";
import { drawQueue, seedCursor, workMeter } from "../rendering/effects/work.ts";
import { drawCrop } from "../rendering/environment/crops.ts";
import { machineCursor } from "../rendering/environment/machines.ts";
import { cursorFor, drawSoil } from "../rendering/environment/soil.ts";
import { expansionOffer } from "../systems/construction/expansion.ts";
import { crops, duration, stage } from "../systems/farming/crops.ts";
import {
  drawPass,
  isMachine,
  machineArea,
  minimumTargets,
} from "../systems/farming/mechanization.ts";
import {
  actionMs,
  interaction,
  producerReady,
} from "../systems/interaction/interaction.ts";
import { lastWork, queuedPlot } from "../systems/interaction/queue.ts";
import {
  canTraverse,
  isInside as inside,
  keyOf as tileKey,
  travelTime,
  walkable,
  walkingPath,
} from "../systems/navigation/navigation.ts";
import { expansionControls } from "../ui/components/expansion.ts";
import { updateSeason, weatherLayer } from "./seasons.ts";

const stepNames: Record<string, string> = {
  seed: "Semente",
  growing1: "Broto",
  growing2: "Planta jovem",
  ready: "Pronto para colher",
  rotten: "Apodrecido",
};
const directions: Record<string, readonly [number, number]> = {
  ArrowUp: [0, -1],
  w: [0, -1],
  ArrowDown: [0, 1],
  s: [0, 1],
  ArrowLeft: [-1, 0],
  a: [-1, 0],
  ArrowRight: [1, 0],
  d: [1, 0],
};
// Caminhos usam a célula inteira, interações com o pomar usam o quadrante.
function cellKey(cell: Cell) {
  const slot = treeSlot(cell);
  return slot === undefined ? tileKey(cell) : `${tileKey(cell)},${slot}`;
}
function buttonCell(btn: HTMLElement) {
  const cell: Cell = {
    col: Number(btn.dataset.col),
    row: Number(btn.dataset.row),
  };
  if (btn.dataset.slot !== undefined) cell.slot = Number(btn.dataset.slot);
  return cell;
}
const integerCell = (p: Cell): Cell => ({
  col: Math.round(p.col),
  row: Math.round(p.row),
});
export function plotLabel(plot: Plot, now: number) {
  const title = `Canteiro ${plot.id + 1}${plot.fertilized ? " · Adubado +25%" : ""}`;
  if (plot.needsTilling) return `${title} · Terra esgotada · Arar com a pá`;
  if (!plot.crop) return `${title} · Livre para plantar`;
  const phase = stage(plot, now);
  const time = Date.parse(plot.readyAt ?? "") - now;
  const remaining =
    time > 0 ? ` · ${duration(Math.max(1, Math.ceil(time / 1000)))}` : "";
  return `${title} · ${crops[plot.crop]?.name ?? plot.crop} · ${stepNames[phase] ?? phase}${remaining}`;
}

// Tamanhos no terreno. Os cartões e o cursor usam a arte em tamanho próprio.
const matureSizes = new Map([
  ["milho", 78],
  ["acerola", 32],
  ["amora", 33],
  ["framboesa", 33],
  ["mirtilo", 33],
  ["morango", 34],
  ["lichia", 35],
  ["kiwi", 36],
  ["uva", 37],
  ["carambola", 38],
  ["goiaba", 38],
  ["maracuja", 38],
  ["pitaya", 40],
  ["abacaxi", 43],
  ["melao", 44],
  ["melancia", 47],
  ["abobora", 47],
]);

function paintPlot(
  c: CanvasRenderingContext2D,
  plot: Plot,
  now: number,
  active: boolean,
) {
  c.save();
  c.scale(0.88, 0.88);
  drawSoil(c, plot, active);
  c.restore();
  if (!plot.crop) return;
  const phase = stage(plot, now);
  const mature = matureSizes.get(plot.crop);
  const size = mature ? mature * 0.8 : 62;
  for (const [dx, dy] of [
    [0, -10],
    [-28, 0],
    [28, 1],
    [0, 13],
  ]) {
    drawCrop(
      c,
      plot.crop,
      dx,
      dy + 7,
      phase === "ready" ? size : Math.min(49, size * 0.85),
      phase,
    );
  }
}

export function createScene(
  scene: HTMLElement,
  onPlot: (plot: Plot, intent: string, order?: SceneOrder) => Answer,
  actions: SceneActions,
) {
  const canvas = requiredElement<HTMLCanvasElement>(scene, ".entity-canvas"),
    overlay = requiredElement(scene, ".plot-buttons");
  const ctx = requireContext(canvas),
    backdrop = requiredElement<HTMLCanvasElement>(scene, ".soil-canvas"),
    bg = requireContext(backdrop);
  const observer = new ResizeObserver(() => paint(true)),
    events = new AbortController(),
    targets = new Map<string, HTMLButtonElement>();
  const water = waterLayer(scene, events.signal);
  const weather = weatherLayer(scene, events.signal);
  const gains = floatingGains(scene);
  let availableExpansion: ReturnType<typeof expansionOffer> = null;
  const expansion = expansionControls(
    scene,
    () => paint(true),
    (direction, name) => {
      const point = integerCell(player);
      if (availableExpansion && !orders.some((o) => o.intent === "expand"))
        requestOrder(point, actionAt(point), "expand", {
          direction,
          name,
          price: availableExpansion.cost,
        });
    },
    events.signal,
  );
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
    "Mapa da fazenda. Botão esquerdo consulta. Direito caminha, colhe ou ara o solo esgotado. Arraste um objeto para movê-lo. Arraste o chão ou use o botão do meio para mover a câmera. Use a roda do mouse para ajustar o zoom. Use as setas ou WASD para se mover ou selecionar. Enter inspeciona, Shift+Enter caminha ou colhe e Escape cancela.",
  );
  let bounds = initialBounds,
    plots: Plot[] = [],
    objects: FarmObject[] = [],
    byPlot = new Map<string, Plot>(),
    byObject = new Map<string, FarmObject>(),
    blocked = new Set<string>(),
    avatar: Partial<Farm["avatar"]> = {};
  let playerVisible = true;
  const meter = workMeter(scene),
    orders: SceneOrder[] = [];
  let handCursor = "",
    workTimer = 0,
    workStart = 0;
  let inFlight = false,
    recovery = 0,
    pendingAction: SceneOrder | null = null,
    gesture: Gesture | null = null,
    ignoreClick = false,
    panFrame = 0,
    manualCamera = false,
    lastPointer = "";
  let clockSample = performance.now();
  const currentTime = () => now + Math.max(0, performance.now() - clockSample);
  let player = { col: 0, row: -1 },
    cursor = { ...player },
    facing = { horizontal: 0, depth: 1 },
    tool = "walk";
  let camera: Camera | null = null,
    sceneKey = "",
    frameKey = "",
    now = Date.now(),
    closed = false,
    whole = false,
    zoom = 1,
    focus: Parameters<typeof cameraFor>[4] = null;
  let route: Cell[] = [],
    segmentStart = 0,
    animation = 0,
    motion = !matchMedia("(prefers-reduced-motion: reduce)").matches,
    hover: string | null = null;
  let walkStart = 0;
  let targetKey = "",
    structure = "",
    renderTime = 0;
  function announce(s: string) {
    if (live.textContent !== s) live.textContent = s;
  }
  function describe(cell: Cell) {
    const key = cellKey(cell),
      object = byObject.get(key),
      plot = byPlot.get(key);
    if (object) {
      const label = objectNames[object.kind] ?? object.kind;
      const name = isTree(object)
        ? `${label} · posição ${(treeSlot(object) ?? 0) + 1} de 4`
        : label;
      return producerReady(object, now) && object.production
        ? `${name} · ${object.production.label} disponível para recolher`
        : name;
    }
    if (plot) return plotLabel(plot, now);
    return `Solo livre · coluna ${cell.col}, linha ${cell.row}`;
  }
  function keepVisible(cell: Cell, keyboard = false) {
    if (!camera || (!keyboard && (manualCamera || (whole && zoom <= 1))))
      return;
    const [x, y] = cellPoint(cell),
      sx = camera.x + x * camera.scale,
      sy = camera.y + y * camera.scale;
    const padX = Math.min(65, scene.clientWidth * 0.12),
      padY = Math.min(75, scene.clientHeight * 0.18);
    if (
      sx < padX ||
      sy < padY ||
      sx > scene.clientWidth - padX ||
      sy > scene.clientHeight - padY
    )
      focus = [x, y];
  }
  function syncPlayer() {
    scene.dataset.playerCol = String(player.col);
    scene.dataset.playerRow = String(player.row);
    keepVisible(player);
  }
  function cancelWork() {
    clearTimeout(workTimer);
    workTimer = 0;
  }
  function stop() {
    clearTimeout(recovery);
    recovery = 0;
    orders.length = 0;
    cancelMotion();
  }
  function cancelMotion() {
    cancelWork();
    if (animation) cancelAnimationFrame(animation);
    animation = 0;
    route = [];
    segmentStart = 0;
    pendingAction = null;
  }
  function interactionAt(key: string) {
    const latest = lastWork(orders, key);
    return interaction(
      queuedPlot(byPlot.get(key), latest),
      byObject.get(key),
      tool,
      actions.visiting(),
      currentTime(),
    );
  }
  function actionAt(cell: Cell): Action {
    const key = cellKey(cell),
      object = byObject.get(key),
      plot = byPlot.get(key);
    if (object)
      return {
        type: "object",
        cell,
        stamp: JSON.stringify([
          object.id,
          object.kind,
          object.quantity,
          object.production?.product,
          object.production?.quantity,
          object.production?.readyAt,
        ]),
      };
    if (plot)
      return {
        type: "plot",
        cell,
        stamp: JSON.stringify([
          plot.id,
          plot.crop,
          plot.plantedAt,
          plot.readyAt,
          plot.rotAt,
          plot.fertilized,
          plot.needsTilling,
        ]),
      };
    return { type: "cell", cell, stamp: key };
  }
  function sameAction(order: SceneOrder) {
    const { intent, cell, key } = order;
    if (!inside(cell, bounds)) return false;
    if (intent === "walk") return true;
    if (intent === "expand")
      return order.price === availableExpansion?.cost && actions.canMove();
    if (intent === "move")
      return (
        order.source &&
        order.source.id === order.sourceID &&
        dropAvailable({ value: order.source }, cell)
      );
    if (isMachine(intent))
      return (
        machineArea(intent, cell, bounds, byPlot, currentTime()).filter(
          (c) => c.valid,
        ).length >= minimumTargets
      );
    const current = actionAt(cell);
    if (order.stamp !== current.stamp || order.type !== current.type)
      return false;
    if (intent === "remove") return actions.canMove();
    const valid = interaction(
      byPlot.get(key),
      byObject.get(key),
      order.tool,
      actions.visiting(),
      currentTime(),
    );
    return valid.left === intent || valid.right === intent;
  }

  function nextOrder(order: SceneOrder | undefined, success: boolean) {
    if (closed || !order || orders[0] !== order) return;
    orders.shift();
    for (const queued of orders) {
      if (queued.after !== order) continue;
      delete queued.after;
      if (success) Object.assign(queued, actionAt(queued.cell));
      else queued.invalid = true;
    }
    // A ferramenta volta à posição de descanso antes da próxima ação.
    if (success && order.worked) {
      recovery = window.setTimeout(() => {
        recovery = 0;
        startOrder(orders[0]);
      }, 120);
    } else if (orders.length) queueMicrotask(() => startOrder(orders[0]));
    paint(true);
  }
  function skipOrder(message: string) {
    const order = pendingAction ?? orders[0];
    cancelMotion();
    announce(message);
    nextOrder(order, false);
  }
  function startOrder(order: SceneOrder | undefined) {
    if (
      closed ||
      !order ||
      orders[0] !== order ||
      pendingAction ||
      inFlight ||
      recovery ||
      order.sent
    )
      return;
    pendingAction = order;
    if (order.invalid || !sameAction(order)) {
      skipOrder("O alvo mudou. A fila continua.");
      return;
    }
    if (
      isMachine(order.intent) ||
      ["move", "expand", "remove"].includes(order.intent)
    )
      finishOrder();
    else
      go(
        order.cell,
        order,
        order.intent !== "walk" || blocked.has(tileKey(order.cell)),
      );
  }
  function finishOrder() {
    if (!pendingAction || workTimer || inFlight) return;
    if (!sameAction(pendingAction))
      return skipOrder("O alvo mudou. A fila continua.");
    if (["walk", "move", "expand", "remove"].includes(pendingAction.intent))
      return void performOrder();
    const [tx, ty] = cellPoint(pendingAction.cell);
    const [px, py] = project(player.col, player.row);
    facing = { horizontal: Math.sign(tx - px), depth: Math.sign(ty - py) };
    const current = pendingAction;
    current.worked = true;
    workStart = performance.now();
    workTimer = window.setTimeout(() => {
      if (pendingAction !== current) return;
      workTimer = 0;
      if (animation) cancelAnimationFrame(animation);
      animation = 0;
      void performOrder();
      paint(true);
    }, actionMs);
    animation = requestAnimationFrame(workFrame);
  }
  function workFrame() {
    animation = 0;
    if (!workTimer || closed) return;
    paint(true);
    animation = requestAnimationFrame(workFrame);
  }
  async function performOrder() {
    const order = pendingAction;
    if (!order) return;
    if (!sameAction(order)) return skipOrder("O alvo mudou. A fila continua.");
    pendingAction = null;
    inFlight = true;
    order.sent = true;
    const { intent, cell, key } = order;
    cursor = { ...cell };
    let success: boolean | undefined = false;
    try {
      if (intent === "walk") {
        actions.onWalk?.();
        success = true;
      } else if (intent === "expand" && order.direction && order.name)
        success = await actions.expand(order.direction, order.name);
      else if (isMachine(intent))
        success = await actions.onMachine(intent, cell);
      else if (
        intent === "move" &&
        order.sourceType &&
        order.sourceID !== undefined
      )
        success = await actions.onMove(order.sourceType, order.sourceID, cell);
      else if (
        intent === "remove" &&
        order.type !== "cell" &&
        order.sourceID !== undefined
      )
        success = await actions.onRemove(order.type, order.sourceID);
      else if (order.type === "object") {
        const object = byObject.get(key);
        if (object) success = await actions.onObject(object);
      } else if (order.type === "plot") {
        const plot = byPlot.get(key);
        if (plot) success = await onPlot(plot, intent, order);
      } else success = await actions.onCell(cell, intent);
    } finally {
      inFlight = false;
      // Escape pode esvaziar a fila enquanto o servidor confirma a ação.
      if (orders[0] === order) nextOrder(order, Boolean(success));
      else startOrder(orders[0]);
    }
  }
  function requestOrder(
    cell: Cell,
    order: Action,
    intent: string,
    extra: ExtraOrder = {},
  ) {
    actions.onApproach?.();
    const key = cellKey(cell);
    const after = lastWork(orders, key);
    if (intent === "choose") {
      const plot = byPlot.get(key);
      if (plot) onPlot(plot, intent);
      else actions.onBlocked("Use Plantar para escolher uma semente.");
      return;
    }
    if (
      orders.some(
        (o) =>
          o.key === key &&
          o.intent === intent &&
          o.direction === extra.direction,
      )
    )
      return;
    const target: SceneOrder = { ...order, tool, intent, key, ...extra };
    if (
      intent === "fertilize" &&
      !actions.reserveFertilizer(
        orders.filter((o) => o.intent === "fertilize").length,
      )
    )
      return;
    if (intent === "plant") {
      const seed = actions.prepareSeed(orders);
      if (!seed) return;
      Object.assign(target, seed);
    }
    if (intent === "harvest") {
      target.crop = byPlot.get(key)?.crop;
      target.name = byObject.get(key)?.production?.label;
    }
    if (after && ["till", "plant", "fertilize"].includes(intent))
      target.after = after;
    orders.push(target);
    if (orders.length === 1) startOrder(target);
    paint(true);
  }
  function walkTo(cell: Cell | null) {
    if (!cell || !inside(cell, bounds)) return;
    // Uma caminhada explícita substitui a anterior sem apagar o trabalho.
    const previous = orders.findIndex((order) => order.intent === "walk");
    if (previous >= 0) {
      orders.splice(previous, 1);
      if (previous === 0) {
        cancelMotion();
        if (orders.length) startOrder(orders[0]);
      }
    }
    requestOrder(cell, actionAt(cell), "walk");
  }
  function go(cell: Cell, order: SceneOrder, approach: boolean) {
    if (!inside(cell, bounds) || !playerVisible) {
      skipOrder("Destino indisponível.");
      return;
    }
    const path = walkingPath(player, cell, bounds, blocked, byObject, approach);
    if (path === null) {
      const msg = "Não há um caminho livre até esse ponto.";
      actions.onBlocked?.(msg);
      skipOrder(msg);
      return;
    }
    route = path;
    if (!motion || !route.length) {
      const destination = route.at(-1);
      if (animation) cancelAnimationFrame(animation);
      route = [];
      animation = 0;
      segmentStart = 0;
      if (destination) player = destination;
      syncPlayer();
      finishOrder();
      paint(true);
      return;
    }
    if (!animation) {
      walkStart = segmentStart = renderTime = performance.now();
      animation = requestAnimationFrame(tick);
    }
    announce(order ? `A caminho de ${describe(cell)}.` : "Caminhando.");
    paint(true);
  }
  const segmentDuration = () => Math.max(1, travelTime(player, route[0]));
  function tick(time: number) {
    animation = 0;
    if (closed || !route.length) return;
    if (pendingAction && !sameAction(pendingAction)) {
      skipOrder("O alvo mudou. A fila continua.");
      paint(true);
      return;
    }
    // Processa os segmentos percorridos entre quadros, inclusive ao voltar à aba.
    while (route.length) {
      const next = route[0],
        dx = next.col - player.col,
        dy = next.row - player.row;
      const horizontal = Math.sign(dx - dy),
        depth = Math.sign(dx + dy);
      facing = { horizontal, depth };
      const duration = segmentDuration();
      if (time - segmentStart < duration) break;
      player = next;
      route.shift();
      segmentStart += duration;
      syncPlayer();
      if (!route.length) {
        finishOrder();
        break;
      }
    }
    renderTime = time;
    paint(true);
    if (route.length && !animation) animation = requestAnimationFrame(tick);
  }
  function activate(cell: Cell, allowWalk = true) {
    if (!inside(cell, bounds)) return;
    cursor = { ...cell };
    if (isMachine(tool)) {
      const count = machineArea(
        tool,
        cell,
        bounds,
        byPlot,
        currentTime(),
      ).filter((c) => c.valid).length;
      if (count >= minimumTargets) requestOrder(cell, actionAt(cell), tool);
      else
        actions.onBlocked(
          `Selecione pelo menos quatro canteiros válidos. Nenhum galão foi gasto.`,
        );
      return;
    }
    const order = actionAt(cell);
    const key = cellKey(cell);
    const { left } = interactionAt(key);
    if (left) {
      requestOrder(cell, order, left);
    } else if (order.type !== "cell") {
      const target = targetAt(cell);
      if (target) actions.onInspect?.(target);
      paint(true);
    } else if (tool === "walk") {
      if (allowWalk) walkTo(cell);
    } else {
      announce(
        tool === "storeBuildings"
          ? "Escolha uma construção para guardar."
          : "Escolha um canteiro para plantar.",
      );
      paint(true);
    }
  }
  function moveCommand(cell: Cell | null) {
    if (!cell) return;
    const key = cellKey(cell);
    const { right } = interactionAt(key);
    if (right) {
      requestOrder(cell, actionAt(cell), right);
    } else walkTo(cell);
  }
  function pointerCell(
    event: Pick<MouseEvent, "clientX" | "clientY">,
    quarter = false,
  ): Cell | null {
    if (!camera) return null;
    const rect = overlay.getBoundingClientRect();
    return (quarter ? treeCellAt : cellAt)(
      (event.clientX - rect.left - camera.x) / camera.scale,
      (event.clientY - rect.top - camera.y) / camera.scale,
    );
  }
  function eventCell(event: MouseEvent | KeyboardEvent) {
    const btn =
      event.target instanceof Element
        ? event.target.closest<HTMLButtonElement>("button[data-cell]")
        : null;
    if (btn) return buttonCell(btn);
    return event instanceof MouseEvent ? pointerCell(event) : null;
  }
  const listen = <K extends keyof HTMLElementEventMap>(
    name: K,
    fn: (event: HTMLElementEventMap[K]) => void,
  ) => overlay.addEventListener(name, fn, { signal: events.signal });
  function panTo(point: ReturnType<typeof project>) {
    // Limita o centro da câmera à projeção da propriedade, mesmo depois da expansão.
    const first = project(bounds.minCol - 0.5, bounds.maxRow + 0.5),
      last = project(bounds.maxCol + 0.5, bounds.minRow - 0.5);
    const top = project(bounds.minCol - 0.5, bounds.minRow - 0.5),
      bottom = project(bounds.maxCol + 0.5, bounds.maxRow + 0.5);
    focus = [
      Math.min(last[0], Math.max(first[0], point[0])),
      Math.min(bottom[1], Math.max(top[1] - 70, point[1])),
    ];
    manualCamera = true;
    if (!panFrame)
      panFrame = requestAnimationFrame(() => {
        panFrame = 0;
        paint(true);
      });
  }
  overlay.addEventListener(
    "wheel",
    (event) => {
      if (
        event.ctrlKey ||
        event.metaKey ||
        !camera ||
        !event.deltaY ||
        gesture?.dragged
      )
        return;
      event.preventDefault();
      expansion.close();
      const unit =
        event.deltaMode === 1
          ? 16
          : event.deltaMode === 2
            ? scene.clientHeight
            : 1;
      const delta = Math.min(180, Math.max(-180, event.deltaY * unit));
      const rect = overlay.getBoundingClientRect();
      zoomAt(
        Math.exp(-delta * 0.002),
        event.clientX - rect.left,
        event.clientY - rect.top,
      );
    },
    { signal: events.signal, passive: false },
  );
  function zoomAt(factor: number, x: number, y: number) {
    const next = Math.min(4, Math.max(0.35, zoom * factor));
    if (next === zoom) return;
    const w = scene.clientWidth,
      h = scene.clientHeight;
    // A célula sob o ponteiro permanece no mesmo ponto da tela.
    const base = cameraFor(w, h, whole, bounds, focus, zoom);
    const scale = (base.scale * next) / zoom;
    zoom = next;
    hover = null;
    panTo([
      (x - base.x) / base.scale - (x - w / 2) / scale,
      (y - base.y) / base.scale - (y - h / 2) / scale,
    ]);
  }
  function targetAt(cell: Cell): Target | null {
    const key = cellKey(cell);
    const obj = byObject.get(key),
      plot = byPlot.get(key);
    if (obj) return { type: "object", value: obj, key };
    if (plot) return { type: "plot", value: plot, key };
    return null;
  }
  function dropAvailable(
    source: { value: Plot | FarmObject },
    cell: Cell | null,
  ) {
    if (!cell || !inside(cell, bounds) || targetAt(cell)) return false;
    if (tree(source.value)) {
      const key = tileKey(cell),
        existing = byObject.get(key);
      if (byPlot.has(key) || (existing && !isTree(existing))) return false;
    }
    return targetAt(source.value)?.value.id === source.value.id;
  }
  function dragTo(event: PointerEvent) {
    const rect = overlay.getBoundingClientRect();
    if (
      event.clientX < rect.left ||
      event.clientX >= rect.right ||
      event.clientY < rect.top ||
      event.clientY >= rect.bottom
    )
      return null;
    return pointerCell(event, tree(gesture?.source?.value));
  }
  function drawMoving(source: Target, cell: Cell | null) {
    if (!cell || !camera) return;
    const [x, y] = cellPoint(cell),
      valid = dropAvailable(source, cell);
    ctx.save();
    ctx.translate(x, y);
    const quarter = tree(source.value);
    const tile = new Path2D(
      quarter ? "M-38 0L0-16L38 0L0 16Z" : "M-77 0L0-32L77 0L0 32Z",
    );
    if (quarter) {
      ctx.lineWidth = 1.5 / camera.scale;
      ctx.strokeStyle = "#fff6ce";
      for (let slot = 0; slot < 4; slot++) {
        const [qx, qy] = cellPoint({ ...cell, slot });
        ctx.save();
        ctx.translate(qx - x, qy - y);
        ctx.stroke(tile);
        ctx.restore();
      }
    }
    ctx.fillStyle = valid ? "#aafa75bb" : "#ff635dcc";
    ctx.fill(tile);
    ctx.globalAlpha = valid ? 0.84 : 0.44;
    if (source.type === "plot") paintPlot(ctx, source.value, now, false);
    else drawObject(ctx, source.value, producerReady(source.value, now));
    ctx.globalAlpha = 1;
    ctx.strokeStyle = valid ? "#e0ff8e" : "#ff302e";
    ctx.lineWidth = 4 / camera.scale;
    ctx.stroke(tile);
    if (!valid) {
      ctx.strokeStyle = "#fff";
      ctx.stroke(new Path2D("M-11-11L11 11M-11 11L11-11"));
    }
    ctx.restore();
  }
  function updatePointer() {
    const moving = gesture?.dragged && gesture.source;
    const action = gesture?.dragged
      ? moving
        ? "move"
        : "pan"
      : hover
        ? interactionAt(hover).cursor
        : "";
    if (overlay.dataset.cursor !== action) {
      overlay.dataset.cursor = action;
      overlay.style.cursor =
        action === "pan"
          ? "grabbing"
          : handCursor && (isMachine(tool) || !action || action === "seed")
            ? handCursor
            : cursorFor(action);
    }
  }
  function releaseGesture() {
    if (!gesture) return;
    clearTimeout(gesture.timer);
    if (overlay.hasPointerCapture(gesture.id))
      overlay.releasePointerCapture(gesture.id);
    gesture = null;
    updatePointer();
  }
  listen("pointerdown", (event) => {
    if (
      !camera ||
      !event.isPrimary ||
      (event.button !== 0 && event.button !== 1)
    )
      return;
    releaseGesture();
    ignoreClick = false;
    lastPointer = event.pointerType;
    if (event.isTrusted && event.target instanceof Element)
      event.target.setPointerCapture(event.pointerId);
    const cell = eventCell(event);
    gesture = {
      id: event.pointerId,
      source:
        event.button === 0 &&
        !isMachine(tool) &&
        tool !== "storeBuildings" &&
        cell &&
        actions.canMove()
          ? targetAt(cell)
          : null,
      destination: null,
      startX: event.clientX,
      startY: event.clientY,
      centerX: (scene.clientWidth / 2 - camera.x) / camera.scale,
      centerY: (scene.clientHeight / 2 - camera.y) / camera.scale,
      scale: camera.scale,
      dragged: false,
      longPressed: false,
      timer: 0,
    };
    if (event.pointerType === "touch")
      gesture.timer = window.setTimeout(() => {
        if (!gesture || gesture.dragged) return;
        gesture.longPressed = true;
        ignoreClick = true;
        moveCommand(cell);
      }, 530);
  });
  listen("pointerup", (event) => {
    if (!gesture || gesture.id !== event.pointerId) return;
    ignoreClick = gesture.dragged || gesture.longPressed;
    if (gesture.dragged && gesture.source) {
      const { source } = gesture;
      const cell = dragTo(event);
      releaseGesture();
      if (actions.canMove() && cell && cellKey(cell) !== source.key) {
        if (dropAvailable(source, cell))
          requestOrder(cell, actionAt(cell), "move", {
            source: source.value,
            sourceID: source.value.id,
            sourceType: source.type,
          });
        else
          actions.onBlocked?.(
            tree(source.value)
              ? "Escolha um quarto livre do quadrado para a árvore."
              : "Escolha um quadrado livre dentro da sua fazenda.",
          );
      }
      paint(true);
      return;
    }
    releaseGesture();
    if (panFrame) {
      cancelAnimationFrame(panFrame);
      panFrame = 0;
      paint(true);
    }
  });
  listen("pointercancel", () => {
    ignoreClick = true;
    releaseGesture();
    paint(true);
  });
  listen("contextmenu", (event) => {
    event.preventDefault();
    if (event.pointerType === "touch" || gesture?.longPressed) return;
    const cell =
      event.pointerType === "" && !event.clientX && !event.clientY
        ? cursor
        : eventCell(event);
    overlay.focus({ preventScroll: true });
    moveCommand(cell);
  });
  listen("click", (event) => {
    if (event.button !== 0 || (ignoreClick && event.detail !== 0)) return;
    const cell = eventCell(event);
    if (!(event.target instanceof Element && event.target.closest("button")))
      overlay.focus({ preventScroll: true });
    if (cell)
      activate(
        cell,
        event.detail === 0 ||
          (event.pointerType || lastPointer) === "touch" ||
          (event.pointerType || lastPointer) === "pen",
      );
  });
  listen("pointermove", (event) => {
    if (gesture?.id === event.pointerId) {
      const dx = event.clientX - gesture.startX,
        dy = event.clientY - gesture.startY;
      if (!gesture.dragged && !gesture.longPressed && Math.hypot(dx, dy) > 7) {
        gesture.dragged = true;
        clearTimeout(gesture.timer);
        if (event.isTrusted) overlay.setPointerCapture(event.pointerId);
        hover = null;
        if (gesture.source) {
          actions.onApproach?.();
        }
        updatePointer();
      }
      if (gesture.dragged) {
        if (gesture.source) {
          const cell = dragTo(event);
          if (
            cell?.col !== gesture.destination?.col ||
            cell?.row !== gesture.destination?.row ||
            cell?.slot !== gesture.destination?.slot
          ) {
            gesture.destination = cell;
            paint(true);
          }
          return;
        }
        panTo([
          gesture.centerX - dx / gesture.scale,
          gesture.centerY - dy / gesture.scale,
        ]);
        return;
      }
    }
    if (event.pointerType === "touch") return;
    const cell = eventCell(event),
      key = cell && inside(cell, bounds) ? cellKey(cell) : null;
    if (hover === key) return;
    hover = key;
    paint(true);
  });
  listen("pointerleave", () => {
    hover = null;
    paint(true);
  });
  listen("focusin", (event) => {
    const btn =
      event.target instanceof Element
        ? event.target.closest<HTMLButtonElement>("button[data-cell]")
        : null;
    if (btn) cursor = buttonCell(btn);
    paint(true);
  });
  listen("keydown", (event) => {
    if (
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      document.querySelector("dialog:modal")
    )
      return;
    if (event.key === "Escape") {
      if (gesture) {
        ignoreClick = true;
        releaseGesture();
      }
      stop();
      paint(true);
      return;
    }
    if (event.key === "+" || event.key === "-") {
      event.preventDefault();
      zoomAt(
        event.key === "+" ? 1.2 : 1 / 1.2,
        scene.clientWidth / 2,
        scene.clientHeight / 2,
      );
      return;
    }
    const direction =
      directions[event.key] ?? directions[event.key.toLowerCase()];
    if (direction) {
      event.preventDefault();
      const source = tool === "walk" ? (orders.at(-1)?.cell ?? player) : cursor;
      const next: Cell = {
        col: source.col + direction[0],
        row: source.row + direction[1],
      };
      if (!inside(next, bounds)) return;
      if (tool === "walk") walkTo(next);
      else {
        cursor = next;
        overlay.focus({ preventScroll: true });
        keepVisible(cursor, true);
        announce(describe(cursor));
        paint(true);
      }
    } else if (
      (event.key === "Enter" || event.key === " ") &&
      (event.target === overlay || event.shiftKey)
    ) {
      event.preventDefault();
      if (event.shiftKey)
        moveCommand(event.target === overlay ? cursor : eventCell(event));
      else activate(cursor);
    }
  });
  // Em um pomar denso, cada copa mantém uma região clicável mesmo atrás de outra.
  function treeOutline(x: number, y: number) {
    const behind = (dx: number, dy: number) =>
      byObject.has(cellKey(treeCellAt(x + dx, y + dy)));
    // A ponta da copa pode cobrir o centro de um canteiro duas linhas atrás.
    const top = behind(0, -32) ? 33 : 14;
    const left = behind(-38.5, -16) ? 20 : 1;
    const right = behind(38.5, -16) ? 80 : 99;
    return `polygon(${left}% ${top + 10}%,30% ${top}%,70% ${top}%,${right}% ${top + 10}%,${right}% 59%,63% 73%,58% 100%,42% 100%,37% 73%,${left}% 59%)`;
  }
  function updateTargets(entries: Entry[], width: number, height: number) {
    if (!camera) return;
    const wanted = new Set();
    let firstPlot: HTMLButtonElement | undefined;
    for (const entry of entries) {
      if (entries.length > 160 && !tree(entry.value)) continue;
      const { value, object, x, y } = entry,
        key = `${object ? "obj" : "plot"}-${value.id}`;
      const isOrchard = tree(value);
      const high =
        object && ["moinho", "estabulo", "celeiro"].includes(value.kind);
      const path = object && value.kind === "caminho";
      const size = isOrchard ? 106 : object && !path ? (high ? 108 : 68) : 152,
        h = isOrchard ? 124 : object && !path ? (high ? 123 : 66) : 64;
      const sx = camera.x + x * camera.scale,
        sy = camera.y + (y - (object && !path ? h / 2 - 5 : 0)) * camera.scale;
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
          b.style.clipPath = path
            ? "polygon(50% 0,100% 50%,50% 100%,0 50%)"
            : "ellipse(50% 50%)";
        } else b.dataset.plot = String(value.id);
        targets.set(key, b);
        overlay.append(b);
      }
      b.style.zIndex =
        !object && tool !== "walk" ? "8500" : String(Math.round(y + 5000));
      b.dataset.cell = cellKey(value);
      if (isOrchard) {
        b.dataset.slot = String(treeSlot(value));
        b.style.clipPath = treeOutline(x, y);
      }
      b.dataset.col = String(value.col);
      b.dataset.row = String(value.row);
      if (!object) firstPlot ??= b;
      b.tabIndex = object || b === firstPlot ? 0 : -1;
      if (!object) {
        b.dataset.stage = stage(value, now);
        b.dataset.fertilized = String(!!value.fertilized);
      }
      const label = object ? describe(value) : plotLabel(value, now);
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
  function paint(force = false) {
    if (closed) return;
    const w = scene.clientWidth,
      h = scene.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    updatePointer();
    const moving = gesture?.dragged && gesture.source;
    scene.dataset.drag = moving
      ? dropAvailable(moving, gesture?.destination ?? null)
        ? "valid"
        : "blocked"
      : "";
    const offer = orders.some((o) => o.intent === "expand")
      ? null
      : availableExpansion;
    const preview = offer && expansion.active();
    camera = cameraFor(w, h, whole, bounds, focus, zoom);
    scene.dataset.zoom = String(zoom);
    scene.dataset.cameraX = String(camera.x);
    scene.dataset.cameraY = String(camera.y);
    scene.dataset.queue = String(orders.length);
    scene.dataset.order = workTimer
      ? (pendingAction?.intent ?? "idle")
      : (pendingAction?.type ?? (route.length ? "walk" : "idle"));
    scene.dataset.cameraScale = camera.scale.toFixed(4);
    scene.dataset.playerCol = String(player.col);
    scene.dataset.playerRow = String(player.row);
    scene.dataset.cursorCol = String(cursor.col);
    scene.dataset.cursorRow = String(cursor.row);
    const climate = updateSeason(now);
    const backgroundKey = [
      climate,
      w,
      h,
      dpr,
      camera.x,
      camera.y,
      camera.scale,
      JSON.stringify(bounds),
    ].join("/");
    if (sceneKey !== backgroundKey) {
      sceneKey = backgroundKey;
      if (scene.dataset.season !== climate) scene.dataset.season = climate;
      weather(motion);
      gains.position(camera);
      const pw = Math.round(w * dpr),
        ph = Math.round(h * dpr);
      if (canvas.width !== pw || canvas.height !== ph) {
        canvas.width = backdrop.width = pw;
        canvas.height = backdrop.height = ph;
      }
      bg.setTransform(canvas.width / w, 0, 0, canvas.height / h, 0, 0);
      drawWorld(bg, camera, w, h, bounds);
      water(camera, w, h, bounds, motion);
    }
    const entries: Entry[] = [];
    for (const entry of [
      ...plots.map((value) => ({ value, object: false as const })),
      ...objects.map((value) => ({ value, object: true as const })),
    ]) {
      const { value } = entry;
      const [x, y] = cellPoint(value),
        sx = camera.x + x * camera.scale,
        sy = camera.y + y * camera.scale;
      if (
        sx < -130 * camera.scale ||
        sx > w + 130 * camera.scale ||
        sy < -45 * camera.scale ||
        sy > h + 155 * camera.scale
      )
        continue;
      entries.push({ ...entry, x, y });
    }
    const producers = objects
      .filter((o) => producerReady(o, now))
      .map((o) => o.id)
      .join("/");
    const targetsNow = `${tool}/${backgroundKey}/${structure}/${Math.floor(now / 1000)}/${producers}`;
    if (targetKey !== targetsNow) {
      targetKey = targetsNow;
      updateTargets(entries, w, h);
    }
    const stages = entries
      .filter((e) => !e.object)
      .map((e) => stage(e.value, now))
      .join("/");
    const nextFrame = [
      offer?.cost,
      producers,
      actions.visiting(),
      backgroundKey,
      structure,
      stages,
      hover,
      cellKey(cursor),
      tool,
      JSON.stringify(avatar),
    ].join("|");
    if (!force && nextFrame === frameKey) return;
    frameKey = nextFrame;
    ctx.resetTransform();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(canvas.width / w, 0, 0, canvas.height / h, 0, 0);
    ctx.translate(camera.x, camera.y);
    ctx.scale(camera.scale, camera.scale);
    expansion.draw(ctx, camera, bounds, offer);
    if (route.length) {
      ctx.save();
      ctx.fillStyle = "#fff3b5";
      ctx.strokeStyle = "#766c3c";
      ctx.lineWidth = 1.3;
      for (const node of route) {
        const [x, y] = cellPoint(node);
        ctx.beginPath();
        ctx.ellipse(x, y, 3.2, 2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }
    const active =
      hover ??
      (tool !== "walk" || overlay.contains(document.activeElement)
        ? cellKey(cursor)
        : null);
    if (active && !preview) {
      const [col, row, slot] = active.split(",").map(Number),
        [x, y] = cellPoint({ col, row, slot });
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = "#fff2b832";
      ctx.strokeStyle = "#efe19b";
      ctx.lineWidth = 2;
      if (slot !== undefined) ctx.scale(0.5, 0.5);
      const diamond = new Path2D("M-75 0L0-31L75 0L0 31Z");
      ctx.fill(diamond);
      ctx.stroke(diamond);
      ctx.restore();
    }
    const progress = route.length
      ? Math.max(
          0,
          Math.min(1, (renderTime - segmentStart) / segmentDuration()),
        )
      : 0;
    const dest = route[0] ?? player,
      px = player.col + (dest.col - player.col) * progress,
      py = player.row + (dest.row - player.row) * progress;
    const [x, y] = project(px, py);
    const layers: LayerEntry[] = [...entries];
    if (playerVisible) layers.push({ player: true, x, y });
    layers.sort(
      (a, b) =>
        Number("object" in b && b.object && b.value.kind === "caminho") -
          Number("object" in a && a.object && a.value.kind === "caminho") ||
        a.y - b.y ||
        Number("player" in a) - Number("player" in b),
    );
    const subject = active && (byObject.get(active) ?? byPlot.get(active));
    const selected = subject && cellPoint(subject);
    const behindCanopy = (entry: Located, px: number, py: number) =>
      entry.y > py && entry.y - py < 126 && Math.abs(entry.x - px) < 79;
    for (const entry of layers) {
      ctx.save();
      ctx.translate(entry.x, entry.y);
      if (
        "value" in entry &&
        tree(entry.value) &&
        ((selected && behindCanopy(entry, ...selected)) ||
          (playerVisible && behindCanopy(entry, x, y)))
      )
        ctx.globalAlpha = 0.38;
      if (moving && "value" in entry && moving.key === cellKey(entry.value))
        ctx.globalAlpha = 0.28;
      if ("player" in entry) {
        const working = workTimer && motion;
        drawFarmer(
          ctx,
          avatar,
          facing,
          route.length ? (renderTime - walkStart) / 500 : 0,
          working ? (pendingAction?.intent ?? null) : null,
          working ? Math.min(1, (performance.now() - workStart) / actionMs) : 0,
        );
      } else if (entry.object)
        drawObject(ctx, entry.value, producerReady(entry.value, now));
      else paintPlot(ctx, entry.value, now, cellKey(entry.value) === active);
      ctx.restore();
    }
    if (isMachine(tool) && active && !preview && !gesture?.dragged) {
      const [col, row] = active.split(",").map(Number);
      const center = { col, row };
      const area = machineArea(tool, center, bounds, byPlot, currentTime());
      drawPass(ctx, tool, center, area, camera.scale);
      scene.dataset.targets = String(area.filter((cell) => cell.valid).length);
    } else delete scene.dataset.targets;
    if (orders.length) drawQueue(ctx, orders, camera.scale);
    meter(workTimer ? pendingAction?.intent : null, workStart, camera, x, y);
    if (moving) drawMoving(moving, gesture?.destination ?? null);
  }
  observer.observe(scene);
  function render(
    list: Plot[],
    time: number,
    _inventory: Record<string, number> = {},
    farm: Partial<
      Pick<Farm, "avatar" | "bounds" | "xp" | "greenCoins" | "objects">
    > = {},
  ) {
    now = time;
    clockSample = performance.now();
    avatar = farm.avatar ?? {};
    bounds = farm.bounds ?? initialBounds;
    availableExpansion = actions.canMove()
      ? expansionOffer(bounds, levelOf(farm.xp ?? 0), farm.greenCoins ?? 0)
      : null;
    plots = list.map((p) => ({
      ...p,
      col: p.col ?? p.id % 4,
      row: p.row ?? Math.floor(p.id / 4),
    }));
    objects = farm.objects ?? [];
    const state = JSON.stringify([
      plots.map((p) => [
        p.id,
        p.col,
        p.row,
        p.crop,
        p.fertilized,
        p.needsTilling,
      ]),
      objects,
      bounds,
    ]);
    byPlot = new Map(plots.map((p) => [cellKey(p), p]));
    if (state !== structure) {
      structure = state;
      byObject = new Map();
      for (const object of objects) {
        byObject.set(tileKey(object), object);
        if (isTree(object)) byObject.set(cellKey(object), object);
      }
      blocked = new Set([
        ...byPlot.keys(),
        ...objects.filter((o) => o.blocking && !isTree(o)).map(tileKey),
      ]);
      if (
        gesture?.source &&
        targetAt(gesture.source.value)?.value.id !== gesture.source.value.id
      ) {
        ignoreClick = true;
        releaseGesture();
      }
      if (
        route.some(
          (c, i) =>
            !canTraverse(
              i ? route[i - 1] : player,
              c,
              bounds,
              blocked,
              byObject,
            ),
        )
      )
        skipOrder("O caminho mudou. A fila continua.");
      playerVisible = true;
      if (!walkable(player, bounds, blocked, byObject)) {
        if (pendingAction) skipOrder("O caminho mudou. A fila continua.");
        let nearest: Cell | null = null,
          distance = Infinity;
        for (const step of [1, 0.5]) {
          for (let col = bounds.minCol; col <= bounds.maxCol; col += step)
            for (let row = bounds.minRow; row <= bounds.maxRow; row += step) {
              const cell = { col, row },
                cost = Math.abs(col - player.col) + Math.abs(row - player.row);
              if (
                cost < distance &&
                walkable(cell, bounds, blocked, byObject)
              ) {
                nearest = cell;
                distance = cost;
              }
            }
          if (nearest) break;
        }
        playerVisible = Boolean(nearest);
        if (nearest) {
          player = nearest;
          cursor = integerCell(nearest);
          syncPlayer();
        }
      }
    }
    if (pendingAction && !sameAction(pendingAction)) {
      skipOrder("O alvo mudou. A fila continua.");
    }
    paint();
  }
  render.removeEntity = (type: Entity["type"], value: Plot | FarmObject) => {
    const cell = integerCell(value);
    if (tree(value)) cell.slot = treeSlot(value);
    const current = actionAt(cell);
    if (current.type !== type || targetAt(cell)?.value.id !== value.id) return;
    requestOrder(cell, current, "remove", {
      sourceID: value.id,
      name: "kind" in value ? objectNames[value.kind] : "canteiro",
    });
  };
  render.actOnPlot = (id: number) => {
    const p = plots.find((item) => item.id === id);
    if (p) activate({ col: p.col, row: p.row });
    else {
      stop();
      paint(true);
    }
  };
  render.cancelAction = () => {
    releaseGesture();
    stop();
    paint(true);
  };
  render.setTool = (value: string, seed?: string | null) => {
    handCursor = isMachine(value)
      ? machineCursor(value)
      : seed
        ? seedCursor(seed)
        : "";
    overlay.dataset.hand = isMachine(value) ? value : seed || "";
    delete overlay.dataset.cursor;
    tool = value;
    cursor = integerCell(player);
    paint(true);
  };
  render.setMotion = (value: boolean) => {
    motion = Boolean(value);
    sceneKey = "";
    paint(true);
    if (!motion && route.length) {
      player = route.at(-1) ?? player;
      if (animation) cancelAnimationFrame(animation);
      route = [];
      animation = 0;
      segmentStart = 0;
      syncPlayer();
      finishOrder();
      paint(true);
    }
  };
  render.closeExpansion = expansion.close;
  render.showGain = (gain: Gain) => gains.show(gain, camera, motion);
  render.clearGains = gains.clear;
  render.fit = () => {
    whole = true;
    manualCamera = false;
    focus = null;
    zoom = 1;
    paint(true);
  };
  render.focusPlayer = () => {
    whole = false;
    manualCamera = false;
    focus = cellPoint(player);
    zoom = 1;
    paint(true);
  };
  render.close = () => {
    closed = true;
    gains.clear();
    stop();
    releaseGesture();
    if (panFrame) cancelAnimationFrame(panFrame);
    expansion.dispose();
    scene.querySelector(".work-meter")?.remove();
    observer.disconnect();
    events.abort();
  };
  return render;
}
