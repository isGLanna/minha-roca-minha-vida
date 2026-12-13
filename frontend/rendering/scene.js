import { crops, duration, stage } from "../engine/crops.js";
import { actionMs, interaction, producerReady } from "../engine/interaction.js";
import {
  drawPass,
  isMachine,
  machineArea,
  minimumTargets,
} from "../engine/mechanization.js";
import {
  canTraverse,
  isInside as inside,
  keyOf as tileKey,
  travelTime,
  walkable,
  walkingPath,
} from "../engine/navigation.js";
import { lastWork, queuedPlot } from "../engine/queue.js";
import { updateSeason, weatherLayer } from "../engine/seasons.js";
import {
  expansionControls,
  expansionOffer,
} from "../pages/farm/components/expansion.js";
import { floatingGains } from "../pages/farm/components/gains.js";
import { levelOf, objectNames } from "../pages/farm/model.js";
import { drawCrop } from "./crops.js";
import { drawFarmer } from "./farmer.js";
import { machineCursor } from "./machines.js";
import { cursorFor, drawSoil } from "./soil.js";
import { waterLayer } from "./water.js";
import { drawQueue, seedCursor, workMeter } from "./work.js";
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
} from "./world.js";

const stepNames = {
  seed: "Semente",
  growing1: "Broto",
  growing2: "Planta jovem",
  ready: "Pronto para colher",
  rotten: "Apodrecido",
};
const directions = {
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
function cellKey(cell) {
  const slot = treeSlot(cell);
  return slot === undefined ? tileKey(cell) : `${tileKey(cell)},${slot}`;
}
function buttonCell(btn) {
  const cell = { col: Number(btn.dataset.col), row: Number(btn.dataset.row) };
  if (btn.dataset.slot !== undefined) cell.slot = Number(btn.dataset.slot);
  return cell;
}
const integerCell = (p) => ({ col: Math.round(p.col), row: Math.round(p.row) });
export function plotLabel(plot, now) {
  const title = `Canteiro ${plot.id + 1}${plot.fertilized ? " · Adubado +25%" : ""}`;
  if (plot.needsTilling) return `${title} · Terra esgotada · Arar com a pá`;
  if (!plot.crop) return `${title} · Livre para plantar`;
  const phase = stage(plot, now);
  const time = Date.parse(plot.readyAt) - now;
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

function paintPlot(c, plot, now, active) {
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

export function createScene(scene, onPlot, actions = {}) {
  const canvas = scene.querySelector(".entity-canvas"),
    overlay = scene.querySelector(".plot-buttons");
  const ctx = canvas.getContext("2d"),
    backdrop = scene.querySelector(".soil-canvas"),
    bg = backdrop.getContext("2d");
  const observer = new ResizeObserver(() => paint(true)),
    events = new AbortController(),
    targets = new Map();
  const water = waterLayer(scene, events.signal);
  const weather = weatherLayer(scene, events.signal);
  const gains = floatingGains(scene);
  let availableExpansion = null;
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
    plots = [],
    objects = [],
    byPlot = new Map(),
    byObject = new Map(),
    blocked = new Set(),
    avatar = {};
  let playerVisible = true;
  const meter = workMeter(scene),
    orders = [];
  let handCursor = "",
    workTimer = 0,
    workStart = 0;
  let inFlight = false,
    recovery = 0,
    pendingAction = null,
    gesture = null,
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
  let camera = null,
    sceneKey = "",
    frameKey = "",
    now = Date.now(),
    closed = false,
    whole = false,
    zoom = 1,
    focus = null;
  let route = [],
    segmentStart = 0,
    animation = 0,
    motion = !matchMedia("(prefers-reduced-motion: reduce)").matches,
    hover = null;
  let walkStart = 0;
  let targetKey = "",
    structure = "",
    renderTime = 0;
  function announce(s) {
    if (live.textContent !== s) live.textContent = s;
  }
  function describe(cell) {
    const key = cellKey(cell),
      object = byObject.get(key),
      plot = byPlot.get(key);
    if (object) {
      const label = objectNames[object.kind] ?? object.kind;
      const name = isTree(object)
        ? `${label} · posição ${treeSlot(object) + 1} de 4`
        : label;
      return producerReady(object, now)
        ? `${name} · ${object.production.label} disponível para recolher`
        : name;
    }
    if (plot) return plotLabel(plot, now);
    return `Solo livre · coluna ${cell.col}, linha ${cell.row}`;
  }
  function keepVisible(cell, keyboard = false) {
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
    scene.dataset.playerCol = player.col;
    scene.dataset.playerRow = player.row;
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
  function interactionAt(key) {
    const latest = lastWork(orders, key);
    return interaction(
      queuedPlot(byPlot.get(key), latest),
      byObject.get(key),
      tool,
      actions.visiting(),
      currentTime(),
    );
  }
  function actionAt(cell) {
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
  function sameAction(order) {
    const { intent, cell, key } = order;
    if (!inside(cell, bounds)) return false;
    if (intent === "walk") return true;
    if (intent === "expand")
      return order.price === availableExpansion?.cost && actions.canMove();
    if (intent === "move")
      return (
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

  function nextOrder(order, success) {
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
      recovery = setTimeout(() => {
        recovery = 0;
        startOrder(orders[0]);
      }, 120);
    } else if (orders.length) queueMicrotask(() => startOrder(orders[0]));
    paint(true);
  }
  function skipOrder(message) {
    const order = pendingAction ?? orders[0];
    cancelMotion();
    announce(message);
    nextOrder(order, false);
  }
  function startOrder(order) {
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
    workTimer = setTimeout(() => {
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
    let success = false;
    try {
      if (intent === "walk") {
        actions.onWalk?.();
        success = true;
      } else if (intent === "expand")
        success = await actions.expand(order.direction, order.name);
      else if (isMachine(intent))
        success = await actions.onMachine(intent, cell);
      else if (intent === "move")
        success = await actions.onMove(order.sourceType, order.sourceID, cell);
      else if (intent === "remove")
        success = await actions.onRemove(order.type, order.sourceID);
      else if (order.type === "object")
        success = await actions.onObject(byObject.get(key));
      else if (order.type === "plot")
        success = await onPlot(byPlot.get(key), intent, order);
      else success = await actions.onCell(cell, intent);
    } finally {
      inFlight = false;
      // Escape pode esvaziar a fila enquanto o servidor confirma a ação.
      if (orders[0] === order) nextOrder(order, success);
      else startOrder(orders[0]);
    }
  }
  function requestOrder(cell, order, intent, extra = {}) {
    actions.onApproach?.();
    const key = cellKey(cell);
    const after = lastWork(orders, key);
    if (intent === "choose") {
      if (byPlot.has(key)) onPlot(byPlot.get(key), intent);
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
    const target = { ...order, tool, intent, key, ...extra };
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
  function walkTo(cell) {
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
  function go(cell, order, approach) {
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
  function tick(time) {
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
      player = route.shift();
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
  function activate(cell, allowWalk = true) {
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
    const key = cellKey(cell),
      plot = byPlot.get(key);
    const { left } = interactionAt(key);
    if (left) {
      requestOrder(cell, order, left);
    } else if (order.type !== "cell") {
      actions.onInspect?.(order.type, plot ?? byObject.get(key));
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
  function moveCommand(cell) {
    if (!cell) return;
    const key = cellKey(cell);
    const { right } = interactionAt(key);
    if (right) {
      requestOrder(cell, actionAt(cell), right);
    } else walkTo(cell);
  }
  function pointerCell(event, quarter = false) {
    if (!camera) return null;
    const rect = overlay.getBoundingClientRect();
    return (quarter ? treeCellAt : cellAt)(
      (event.clientX - rect.left - camera.x) / camera.scale,
      (event.clientY - rect.top - camera.y) / camera.scale,
    );
  }
  function eventCell(event) {
    const btn = event.target.closest?.("button[data-cell]");
    if (btn) return buttonCell(btn);
    return pointerCell(event);
  }
  const listen = (name, fn) =>
    overlay.addEventListener(name, fn, { signal: events.signal });
  function panTo(point) {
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
  function zoomAt(factor, x, y) {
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
  function targetAt(cell) {
    const key = cellKey(cell);
    const obj = byObject.get(key),
      plot = byPlot.get(key);
    if (!obj && !plot) return null;
    return { type: obj ? "object" : "plot", value: obj ?? plot, key };
  }
  function dropAvailable(source, cell) {
    if (!cell || !inside(cell, bounds) || targetAt(cell)) return false;
    if (isTree(source.value)) {
      const key = tileKey(cell),
        existing = byObject.get(key);
      if (byPlot.has(key) || (existing && !isTree(existing))) return false;
    }
    return targetAt(source.value)?.value.id === source.value.id;
  }
  function dragTo(event) {
    const rect = overlay.getBoundingClientRect();
    if (
      event.clientX < rect.left ||
      event.clientX >= rect.right ||
      event.clientY < rect.top ||
      event.clientY >= rect.bottom
    )
      return null;
    return pointerCell(event, isTree(gesture?.source?.value));
  }
  function drawMoving(source, cell) {
    if (!cell) return;
    const [x, y] = cellPoint(cell),
      valid = dropAvailable(source, cell);
    ctx.save();
    ctx.translate(x, y);
    const quarter = isTree(source.value);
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
      gesture.timer = setTimeout(() => {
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
            isTree(source.value)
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
    if (!event.target.closest("button")) overlay.focus({ preventScroll: true });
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
