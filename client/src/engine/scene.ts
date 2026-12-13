import { requiredElement } from "@platform/components/index";
import type { Avatar, Cell, Plot, WorldObject } from "../entities/model.ts";
import { levelOf, objectNames } from "../entities/model.ts";
import { FarmCamera } from "../rendering/camera/farm-camera.ts";
import { initialBounds, isTree, treeSlot } from "../rendering/camera/world.ts";
import type { Gain } from "../rendering/effects/gains.ts";
import { createRenderer } from "../rendering/scene/renderer.ts";
import { expansionOffer } from "../systems/construction/expansion.ts";
import {
  isMachine,
  machineArea,
  minimumTargets,
} from "../systems/farming/mechanization.ts";
import { createOrderQueue } from "../systems/interaction/orders.ts";
import {
  canTraverse,
  isInside as inside,
  keyOf as tileKey,
  travelTime,
  walkable,
  walkingPath,
} from "../systems/navigation/navigation.ts";
import { expansionControls } from "../ui/components/expansion.ts";
import { describeCell, farmTargets } from "../ui/components/farm-targets.ts";
import { cellKey, integerCell } from "./scene/cells.ts";
import { bindSceneInput } from "./scene/input.ts";
import type {
  EntitySelection,
  FarmView,
  Order,
  PlotAction,
  SceneActions,
  Target,
  Tool,
} from "./scene/types.ts";

export function createScene(
  scene: HTMLElement,
  onPlot: PlotAction,
  actions: SceneActions,
) {
  const overlay = requiredElement(scene, ".plot-buttons");
  const targets = farmTargets(overlay);
  const events = new AbortController();
  const cameraController = new FarmCamera(scene, () => paint(true));
  const observer = new ResizeObserver(() => paint(true));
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
  let bounds = initialBounds,
    plots: Plot[] = [],
    objects: WorldObject[] = [],
    byPlot = new Map<string, Plot>(),
    byObject = new Map<string, WorldObject>(),
    blocked = new Set<string>(),
    avatar: Partial<Avatar> = {};
  let playerVisible = true;
  let clockSample = performance.now();
  const currentTime = () => now + Math.max(0, performance.now() - clockSample);
  let player = { col: 0, row: -1 },
    cursor: Cell = { ...player },
    facing = { horizontal: 0, depth: 1 },
    tool: Tool = "walk";
  let now = Date.now(),
    closed = false;
  let route: Cell[] = [],
    segmentStart = 0,
    animation = 0,
    motion = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  let walkStart = 0;
  let structure = "",
    renderTime = 0;

  const describe = (cell: Cell) => describeCell(cell, byPlot, byObject, now);
  const announce = targets.announce;
  function syncPlayer() {
    scene.dataset.playerCol = String(player.col);
    scene.dataset.playerRow = String(player.row);
    cameraController.follow(player);
  }
  function stopWalking() {
    if (animation) cancelAnimationFrame(animation);
    animation = 0;
    route = [];
    segmentStart = 0;
  }
  function go(cell: Cell, order: Order, approach: boolean) {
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
    if (queue.pendingAction && !sameAction(queue.pendingAction)) {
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
      route.shift();
      player = next;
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
      if (target?.type === "plot") actions.onInspect?.("plot", target.value);
      else if (target?.type === "object")
        actions.onInspect?.("object", target.value);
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
  function targetAt(cell: Cell): Target | null {
    const key = cellKey(cell);
    const obj = byObject.get(key),
      plot = byPlot.get(key);
    if (obj) return { type: "object", value: obj, key };
    if (plot) return { type: "plot", value: plot, key };
    return null;
  }
  function dropAvailable(source: Target, cell: Cell | null) {
    if (!cell || !inside(cell, bounds) || targetAt(cell)) return false;
    if (source.type === "object" && isTree(source.value)) {
      const key = tileKey(cell),
        existing = byObject.get(key);
      if (byPlot.has(key) || (existing && !isTree(existing))) return false;
    }
    return targetAt(source.value)?.value.id === source.value.id;
  }

  const queue = createOrderQueue(onPlot, actions, {
    read: () => ({
      bounds,
      byPlot,
      byObject,
      blocked,
      tool,
      player,
      availableExpansion,
    }),
    currentTime,
    dropAvailable,
    travel: go,
    stopWalking,
    paint,
    announce,
    setCursor(cell) {
      cursor = cell;
    },
    setFacing(value) {
      facing = value;
    },
  });
  const {
    orders,
    interactionAt,
    actionAt,
    sameAction,
    requestOrder,
    skipOrder,
    finishOrder,
    walkTo,
    stop,
  } = queue;
  const input = bindSceneInput(
    scene,
    overlay,
    cameraController,
    events.signal,
    {
      read: () => ({ bounds, tool, cursor, player, orders }),
      setCursor(cell) {
        cursor = cell;
      },
      paint,
      announce,
      describe,
      interactionAt,
      activate,
      walkTo,
      moveCommand,
      actionAt,
      targetAt,
      dropAvailable,
      requestOrder,
      stop,
      actions,
      expansion,
    },
  );
  const renderer = createRenderer(scene, overlay, cameraController, {
    signal: events.signal,
    input,
    targets,
    expansion,
  });
  function paint(force = false) {
    if (closed) return;
    renderer.paint(
      {
        gesture: input.gesture,
        hover: input.hover,
        orders,
        availableExpansion,
        pendingAction: queue.pendingAction,
        route,
        bounds,
        player,
        cursor,
        now,
        motion,
        plots,
        objects,
        tool,
        structure,
        visiting: actions.visiting(),
        avatar,
        renderTime,
        segmentStart,
        byObject,
        byPlot,
        playerVisible,
        facing,
        workTimer: queue.workTimer,
        walkStart,
        workStart: queue.workStart,
        currentTime,
        dropAvailable,
      },
      force,
    );
  }
  observer.observe(scene);
  function render(
    list: readonly Plot[],
    time: number,
    _inventory: Record<string, number> = {},
    farm: Partial<FarmView> = {},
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
        input.gesture?.source &&
        targetAt(input.gesture.source.value)?.value.id !==
          input.gesture.source.value.id
      ) {
        input.cancelGesture();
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
        if (queue.pendingAction) skipOrder("O caminho mudou. A fila continua.");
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
    if (queue.pendingAction && !sameAction(queue.pendingAction)) {
      skipOrder("O alvo mudou. A fila continua.");
    }
    paint();
  }
  render.removeEntity = (...[type, value]: EntitySelection) => {
    const cell: Cell = integerCell(value);
    if (type === "object" && isTree(value)) cell.slot = treeSlot(value);
    const current = actionAt(cell);
    if (current.type !== type || targetAt(cell)?.value.id !== value.id) return;
    requestOrder(cell, current, "remove", {
      sourceID: value.id,
      name: type === "plot" ? "canteiro" : objectNames[value.kind],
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
    input.releaseGesture();
    stop();
    paint(true);
  };
  render.setTool = (value: Tool, seed?: string) => {
    input.setTool(value, seed);
    tool = value;
    cursor = integerCell(player);
    paint(true);
  };
  render.setMotion = (value: boolean) => {
    motion = Boolean(value);
    renderer.invalidateBackground();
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
  render.showGain = (gain: Gain) => renderer.showGain(gain, motion);
  render.clearGains = renderer.clearGains;
  render.fit = () => cameraController.fit();
  render.focusPlayer = () => cameraController.focusOn(player);
  render.close = () => {
    closed = true;
    renderer.close();
    queue.close();
    input.releaseGesture();
    cameraController.close();
    expansion.dispose();
    targets.close();
    observer.disconnect();
    events.abort();
  };
  return render;
}
