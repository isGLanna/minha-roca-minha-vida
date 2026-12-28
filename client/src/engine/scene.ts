import { requiredElement } from "@platform/components/index";
import {
  extraCells,
  occupancy,
  shelterCapacity,
} from "../entities/buildings.ts";
import { fits, slotAt } from "../entities/footprint.ts";
import type { Avatar, Cell, Plot, WorldObject } from "../entities/model.ts";
import { levelOf, objectNames } from "../entities/model.ts";
import { FarmCamera } from "../rendering/camera/farm-camera.ts";
import {
  initialBounds,
  treeSlot,
  usesQuarter,
} from "../rendering/camera/world.ts";
import { animalArt } from "../rendering/characters/animals.ts";
import { gestureDuration, idlePeriod } from "../rendering/characters/farmer.ts";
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
import { animalMotion } from "./scene/animal-motion.ts";
import { cellKey, integerCell } from "./scene/cells.ts";
import { greetings } from "./scene/greetings.ts";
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
  const hello = greetings(performance.now());
  const cameraController = new FarmCamera(scene, () => paint(true));
  const observer = new ResizeObserver(() => paint(true));
  let availableExpansion: ReturnType<typeof expansionOffer> = null;
  const expansion = expansionControls(
    scene,
    () => paint(true),
    (direction, name) => {
      const offer = availableExpansion?.[direction];
      if (!offer || orders.some((o) => o.intent === "expand")) return;
      actions.chooseExpansion(name, offer, (currency) => {
        const point = integerCell(player);
        requestOrder(point, actionAt(point), "expand", {
          direction,
          name,
          currency,
          price: offer[currency],
        });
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
  let machineSeed: string | undefined;
  let now = Date.now(),
    closed = false;
  let position: Cell = player;
  let segmentOrigin: Cell = player;
  let otherEnd: Cell | undefined;
  let route: Cell[] = [],
    segmentStart = 0,
    animation = 0,
    motion = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  let walkStart = 0;
  let structure = "",
    renderTime = 0;

  const describe = (cell: Cell) => {
    if (tool.startsWith("animal:") && cell.slot !== undefined) {
      const free = fits(tool.split(":")[2], cell, byPlot, byObject);
      const position = cell.slot >= 4 ? cell.slot - 3 : cell.slot + 1;
      return `Coluna ${cell.col}, linha ${cell.row}, posição ${position} · ${free ? "Espaço livre" : "Espaço ocupado"}`;
    }
    return describeCell(cell, byPlot, byObject, now);
  };
  const announce = targets.announce;
  function syncPlayer() {
    position = segmentOrigin = player;
    otherEnd = undefined;
    // O terreno fica parado sob o ponteiro enquanto o jogador escolhe canteiros.
    if (!input.gesture?.stroke) cameraController.follow(player);
  }
  function stopWalking() {
    if (route.length && position !== player) {
      segmentOrigin = position;
      if (route[0] !== player) otherEnd = route[0];
    }
    if (animation) cancelAnimationFrame(animation);
    animation = 0;
    route = [];
    segmentStart = 0;
  }
  function go(cell: Cell, order: Order, approach: boolean) {
    hello.reset(performance.now());
    if (!inside(cell, bounds) || !playerVisible) {
      skipOrder("Destino indisponível.");
      return;
    }
    const path = walkingPath(
      player,
      cell,
      bounds,
      blocked,
      byObject,
      order.intent === "till" ? "till" : approach,
      position === player ? undefined : { position, otherEnd },
    );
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
  const segmentDuration = () =>
    Math.max(1, travelTime(segmentOrigin, route[0]));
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
        dx = next.col - segmentOrigin.col,
        dy = next.row - segmentOrigin.row;
      const horizontal = Math.sign(dx - dy),
        depth = Math.sign(dx + dy);
      facing = { horizontal, depth };
      const duration = segmentDuration();
      if (time - segmentStart < duration) {
        const progress = Math.max(0, (time - segmentStart) / duration);
        position =
          progress === 0
            ? segmentOrigin
            : {
                col: segmentOrigin.col + dx * progress,
                row: segmentOrigin.row + dy * progress,
              };
        break;
      }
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
    if (!route.length) hello.reset(time);
    paint(true);
    if (route.length && !animation) animation = requestAnimationFrame(tick);
  }
  let moveSource: Target | null = null;
  function activate(cell: Cell, allowWalk = true) {
    if (!inside(cell, bounds)) return;
    cursor = { ...cell };
    if (tool.startsWith("relocate:")) {
      const source = moveSource;
      if (!source || !actions.canMove() || !present(source)) {
        actions.endMove();
        return;
      }
      if (
        source.type === "object" &&
        usesQuarter(source.value) &&
        cell.slot === undefined
      )
        cell = {
          ...cell,
          slot: slotAt(source.value.kind, 0.5, 0.5, source.value.rotation),
        };
      if (!dropAvailable(source, cell)) {
        actions.onBlocked("Escolha um espaço livre que comporte a peça.");
        return;
      }
      actions.endMove();
      requestOrder(cell, actionAt(cell), "move", { source });
      return;
    }
    if (isMachine(tool)) {
      const count = machineArea(
        tool,
        cell,
        bounds,
        byPlot,
        currentTime(),
      ).filter((c) => c.valid).length;
      if (count >= minimumTargets)
        requestOrder(cell, actionAt(cell), tool, { crop: machineSeed });
      else
        actions.onBlocked(
          `Selecione pelo menos quatro canteiros válidos. Nenhum galão foi gasto.`,
        );
      return;
    }
    if (tool.startsWith("animal:")) {
      const kind = tool.split(":")[2];
      if (cell.slot === undefined)
        cell = { ...cell, slot: slotAt(kind, 0.5, 0.5) };
      if (!fits(kind, cell, byPlot, byObject)) {
        actions.onBlocked("Escolha um espaço livre para o animal.");
        return;
      }
    }
    if (tool.startsWith("piece:") && targetAt(cell)) {
      actions.onBlocked("Escolha um quadrado livre para a peça.");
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
  function present(source: Target) {
    if (source.type === "object" && source.shelterId)
      return objects.some(
        (o) =>
          o.id === source.shelterId &&
          o.residents?.some((a) => a.id === source.value.id),
      );
    return targetAt(source.value)?.value.id === source.value.id;
  }
  function dropAvailable(source: Target, cell: Cell | null) {
    if (!cell || !inside(cell, bounds) || !present(source)) return false;
    const shelter = byObject.get(tileKey(cell));
    if (
      shelter &&
      shelterCapacity(shelter) &&
      source.type === "object" &&
      Object.hasOwn(animalArt, source.value.kind)
    )
      return (
        (shelter.kind !== "galinheiro" ||
          ["galinha", "galinha-branca"].includes(source.value.kind)) &&
        !source.shelterId &&
        source.value.quantity === 1 &&
        !source.value.growAt &&
        occupancy(shelter) + source.value.quantity <= shelterCapacity(shelter)
      );
    if (source.type === "object" && source.value.wide) {
      const piece = source.value;
      return (
        targetAt(piece)?.value.id === piece.id &&
        [cell, ...extraCells(cell, piece)].every((point) => {
          const occupant = byObject.get(tileKey(point));
          return (
            inside(point, bounds) &&
            !byPlot.has(tileKey(point)) &&
            (!occupant || occupant.id === piece.id)
          );
        })
      );
    }
    if (targetAt(cell)) return false;
    if (source.type === "object" && usesQuarter(source.value)) {
      if (
        !fits(
          source.value.kind,
          cell,
          byPlot,
          byObject,
          source.value.id,
          source.value.rotation,
        )
      )
        return false;
    }
    return true;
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
    requestBatch,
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
      read: () => ({
        bounds,
        tool,
        cursor,
        player,
        orders,
        moveRotation:
          moveSource?.type === "object" ? (moveSource.value.rotation ?? 0) : 0,
      }),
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
      requestBatch,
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
  let owner: Cell | null = null;
  let ownerFacing = { horizontal: 0, depth: 1 };
  let ownerAnimation = 0;
  function setOwner(target: Cell | null) {
    cancelAnimationFrame(ownerAnimation);
    ownerAnimation = 0;
    const from = owner;
    if (!target || !from || !motion || travelTime(from, target) > 750) {
      owner = target;
      ownerFacing = { horizontal: 0, depth: 1 };
      paint(true);
      return;
    }
    const { col, row } = from;
    const dx = target.col - col,
      dy = target.row - row;
    ownerFacing = { horizontal: Math.sign(dx - dy), depth: Math.sign(dx + dy) };
    const start = performance.now();
    function step(time: number) {
      const progress = Math.max(0, Math.min(1, (time - start) / 90));
      owner = {
        col: col + dx * progress,
        row: row + dy * progress,
      };
      ownerAnimation = progress < 1 ? requestAnimationFrame(step) : 0;
      paint(true);
    }
    ownerAnimation = requestAnimationFrame(step);
  }
  function paint(force = false) {
    if (closed) return;
    const ownerAvatar = actions.ownerAvatar();
    renderer.paint(
      {
        gesture: input.gesture,
        greeting:
          motion && !route.length && !queue.pendingAction
            ? hello.pose(performance.now())
            : null,
        moveSource,
        hover: input.hover,
        orders,
        availableExpansion,
        pendingAction: queue.pendingAction,
        route,
        bounds,
        player: position,
        cursor,
        now,
        motion,
        animalTime: herd.elapsed,
        plots,
        objects,
        tool,
        structure,
        visiting: actions.visiting(),
        position: actions.position,
        owner:
          owner && ownerAvatar
            ? {
                ...owner,
                avatar: ownerAvatar,
                facing: ownerFacing,
                cycle: ownerAnimation ? performance.now() / 500 : 0,
              }
            : null,
        avatar,
        renderTime,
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
  const herd = animalMotion();
  let hasMill = false;
  let animalTimer = 0;
  function scheduleMotion() {
    window.clearTimeout(animalTimer);
    if (closed || !motion || document.hidden) return;
    const clock = performance.now();
    const phase = clock % idlePeriod;
    const delay = Math.min(
      hello.advance(
        clock,
        !!(
          route.length ||
          queue.pendingAction ||
          orders.length ||
          input.gesture ||
          !playerVisible
        ),
        avatar.sexo,
      ),
      hasMill ? 60 : Infinity,
      herd.advance(clock),
      phase < gestureDuration ? 70 : idlePeriod - phase + 1,
    );
    if (Number.isFinite(delay))
      animalTimer = window.setTimeout(() => {
        scheduleMotion();
        if (!document.hidden && !animation && scene.isConnected) paint(true);
      }, Math.ceil(delay));
  }
  function visibilityChanged() {
    hello.reset(performance.now());
    if (!document.hidden) herd.reset(performance.now());
    scheduleMotion();
    if (!document.hidden) paint(true);
  }
  document.addEventListener("visibilitychange", visibilityChanged);
  const board = scene.closest(".game-board") ?? scene;
  function activity() {
    if (hello.reset(performance.now())) paint(true);
  }
  for (const event of ["pointerdown", "keydown", "wheel", "input"]) {
    board.addEventListener(event, activity, {
      capture: true,
      passive: true,
      signal: events.signal,
    });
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
      ? expansionOffer(
          bounds,
          levelOf(farm.xp ?? 0),
          farm.greenCoins ?? 0,
          farm.coins ?? 0,
        )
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
      hasMill = objects.some((o) => o.kind === "moinho");
      herd.sync(
        objects
          .filter((o) => Object.hasOwn(animalArt, o.kind))
          .map((o) => o.id),
        performance.now(),
        new Set(
          objects
            .filter((o) => o.kind === "galinha" || o.kind === "galinha-branca")
            .map((o) => o.id),
        ),
      );
      scheduleMotion();
      byObject = new Map();
      for (const object of objects) {
        byObject.set(tileKey(object), object);
        if (object.wide)
          for (const point of extraCells(object, object))
            byObject.set(tileKey(point), object);
        if (usesQuarter(object)) byObject.set(cellKey(object), object);
      }
      blocked = new Set([
        ...byPlot.keys(),
        ...objects.filter((o) => o.blocking && !usesQuarter(o)).map(tileKey),
        ...objects
          .filter((o) => o.wide)
          .flatMap((o) => extraCells(o, o).map(tileKey)),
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
    if (type === "object" && usesQuarter(value)) cell.slot = treeSlot(value);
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
    input.cancelGesture();
    stop();
    paint(true);
  };
  render.beginMove = (object: WorldObject) => {
    const home = objects.find((o) =>
      o.residents?.some((a) => a.id === object.id),
    );
    moveSource = home
      ? { type: "object", value: object, key: home.id, shelterId: home.id }
      : targetAt(object);
    if (usesQuarter(object))
      cursor.slot = slotAt(object.kind, 0.5, 0.5, object.rotation);
    paint(true);
  };
  render.setTool = (value: Tool, seed?: string) => {
    input.setTool(value, seed);
    machineSeed = value.startsWith("cultivador") ? seed : undefined;
    tool = value;
    if (!tool.startsWith("relocate:")) moveSource = null;
    cursor = integerCell(player);
    if (tool.startsWith("animal:"))
      cursor.slot = slotAt(tool.split(":")[2], 0.5, 0.5);
    paint(true);
  };
  render.setMotion = (value: boolean) => {
    if (motion !== Boolean(value)) hello.reset(performance.now());
    if (!motion && value) herd.reset(performance.now());
    motion = Boolean(value);
    scheduleMotion();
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
  render.setOwner = setOwner;
  render.closeExpansion = expansion.close;
  render.showGain = (gain: Gain) => renderer.showGain(gain, motion);
  render.clearGains = renderer.clearGains;
  render.fit = () => cameraController.fit();
  render.focusPlayer = () => cameraController.focusOn(position);
  render.close = () => {
    closed = true;
    cancelAnimationFrame(ownerAnimation);
    window.clearTimeout(animalTimer);
    document.removeEventListener("visibilitychange", visibilityChanged);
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
