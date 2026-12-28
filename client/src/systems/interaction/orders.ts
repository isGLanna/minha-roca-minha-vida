import type {
  ActionTarget,
  Facing,
  Intent,
  ObjectIndex,
  Order,
  OrderDetails,
  PlotAction,
  PlotIndex,
  Result,
  SceneActions,
  Target,
  Tool,
} from "../../engine/scene/types.ts";
import type { Bounds, Cell } from "../../entities/model.ts";
import type { ExpansionOffer } from "../construction/expansion.ts";

interface QueueControls {
  read(): {
    bounds: Bounds;
    byPlot: PlotIndex;
    byObject: ObjectIndex;
    blocked: ReadonlySet<string>;
    tool: Tool;
    player: Cell;
    availableExpansion: ExpansionOffer;
  };
  currentTime(): number;
  dropAvailable(target: Target, cell: Cell): boolean;
  travel(cell: Cell, order: Order, approach: boolean): void;
  stopWalking(): void;
  paint(force?: boolean): void;
  announce(message: string): void;
  setCursor(cell: Cell): void;
  setFacing(value: Facing): void;
}

import { cellKey } from "../../engine/scene/cells.ts";
import { shelterCapacity } from "../../entities/buildings.ts";
import { fits } from "../../entities/footprint.ts";
import { cellPoint, project } from "../../rendering/camera/world.ts";
import {
  isMachine,
  machineArea,
  minimumTargets,
} from "../farming/mechanization.ts";
import {
  isInside as inside,
  keyOf as tileKey,
} from "../navigation/navigation.ts";
import { actionMs, interaction } from "./interaction.ts";
import { lastWork, queuedPlot } from "./queue.ts";

export function createOrderQueue(
  onPlot: PlotAction,
  actions: SceneActions,
  {
    read,
    currentTime,
    dropAvailable,
    travel,
    stopWalking,
    paint,
    announce,
    setCursor,
    setFacing,
  }: QueueControls,
) {
  const orders: Order[] = [];
  let pendingAction: Order | null = null,
    closed = false,
    inFlight = false,
    recovery: ReturnType<typeof setTimeout> | 0 = 0;
  let workTimer: ReturnType<typeof setTimeout> | 0 = 0,
    workStart = 0,
    animation = 0;

  function cancelCurrent() {
    clearTimeout(workTimer);
    workTimer = 0;
    if (animation) cancelAnimationFrame(animation);
    animation = 0;
    pendingAction = null;
    stopWalking();
  }

  function stop() {
    clearTimeout(recovery);
    recovery = 0;
    orders.length = 0;
    cancelCurrent();
  }
  function interactionAt(key: string) {
    const { byPlot, byObject, tool } = read();
    const latest = lastWork(orders, key);
    return interaction(
      queuedPlot(byPlot.get(key), latest),
      byObject.get(key),
      tool,
      actions.visiting(),
      currentTime(),
    );
  }
  function actionAt(cell: Cell): ActionTarget {
    const { byPlot, byObject } = read();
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
  function sameAction(order: Order) {
    const { bounds, byPlot, byObject, availableExpansion } = read();
    const { intent, cell, key } = order;
    if (!inside(cell, bounds)) return false;
    if (intent === "walk") return true;
    if (intent === "expand") {
      if (!order.direction || !order.currency) return false;
      const offer = availableExpansion?.[order.direction];
      return (
        !!offer &&
        offer.affordable[order.currency] &&
        order.price === offer[order.currency] &&
        actions.canMove()
      );
    }
    if (intent === "move") {
      const destination = byObject.get(tileKey(cell));
      const shelterId =
        destination?.id !== order.source?.value.id &&
        shelterCapacity(destination)
          ? destination?.id
          : undefined;
      return (
        shelterId === order.shelterId &&
        order.source !== undefined &&
        dropAvailable(order.source, cell)
      );
    }
    if (
      intent === "place" &&
      order.tool.startsWith("animal:") &&
      !fits(order.tool.split(":")[2], cell, byPlot, byObject)
    )
      return false;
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

  function nextOrder(order: Order | undefined, success: boolean) {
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
  function skipOrder(message: string) {
    const order = pendingAction ?? orders[0];
    cancelCurrent();
    announce(message);
    nextOrder(order, false);
  }
  function startOrder(order: Order | undefined) {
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
      travel(
        order.cell,
        order,
        order.intent !== "walk" || read().blocked.has(tileKey(order.cell)),
      );
  }
  function finishOrder() {
    if (!pendingAction || workTimer || inFlight) return;
    if (!sameAction(pendingAction))
      return skipOrder("O alvo mudou. A fila continua.");
    if (["walk", "move", "expand", "remove"].includes(pendingAction.intent))
      return void performOrder();
    const [tx, ty] = cellPoint(pendingAction.cell);
    const { player } = read();
    const [px, py] = project(player.col, player.row);
    setFacing({ horizontal: Math.sign(tx - px), depth: Math.sign(ty - py) });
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
    setCursor({ ...cell });
    const { byPlot, byObject } = read();
    let success: Result = false;
    try {
      if (intent === "walk") {
        actions.onWalk?.();
        success = true;
      } else if (intent === "expand") {
        if (order.direction && order.name && order.currency && order.price)
          success = await actions.expand(
            order.direction,
            order.name,
            order.currency,
            order.price,
          );
      } else if (isMachine(intent)) {
        success = await actions.onMachine(intent, cell, order.crop);
      } else if (intent === "move") {
        if (order.source?.type === "plot")
          success = await actions.onMove("plot", order.source.value.id, cell);
        else if (order.source?.type === "object")
          success = await actions.onMove(
            "object",
            order.source.value.id,
            cell,
            order.shelterId,
          );
      } else if (intent === "remove") {
        if (order.type === "plot" && typeof order.sourceID === "number")
          success = await actions.onRemove("plot", order.sourceID);
        else if (order.type === "object" && typeof order.sourceID === "string")
          success = await actions.onRemove("object", order.sourceID);
      } else if (order.type === "object") {
        const object = byObject.get(key);
        if (object) success = await actions.onObject(object);
      } else if (order.type === "plot") {
        const plot = byPlot.get(key);
        if (plot) success = await onPlot(plot, intent, order);
      } else success = await actions.onCell(cell, intent, order.tool);
    } finally {
      inFlight = false;
      // Escape pode esvaziar a fila enquanto o servidor confirma a ação.
      if (orders[0] === order) nextOrder(order, Boolean(success));
      else startOrder(orders[0]);
    }
  }
  function enqueue(
    cell: Cell,
    order: ActionTarget,
    intent: Intent,
    extra: OrderDetails = {},
  ): boolean {
    const { tool, byPlot, byObject } = read();
    actions.onApproach?.();
    const key = cellKey(cell);
    const after = lastWork(orders, key);
    if (intent === "choose") {
      const plot = byPlot.get(key);
      if (plot) onPlot(plot, intent);
      else actions.onBlocked("Use Plantar para escolher uma semente.");
      return false;
    }
    if (
      orders.some(
        (o) =>
          o.key === key &&
          o.intent === intent &&
          o.direction === extra.direction,
      )
    )
      return false;
    const target: Order = { ...order, tool, intent, key, ...extra };
    if (intent === "move") {
      const destination = byObject.get(tileKey(cell));
      if (
        destination &&
        destination.id !== extra.source?.value.id &&
        shelterCapacity(destination)
      )
        target.shelterId = destination.id;
    }
    if (
      intent === "fertilize" &&
      !actions.reserveFertilizer(
        orders.filter((o) => o.intent === "fertilize").length,
      )
    )
      return false;
    if (
      intent === "place" &&
      !actions.reservePiece(
        tool,
        orders.filter((o) => o.intent === "place" && o.tool === tool).length,
      )
    )
      return false;
    if (intent === "plant") {
      const seed = actions.prepareSeed(orders);
      if (!seed) return false;
      Object.assign(target, seed);
    }
    if (intent === "harvest") {
      target.crop = byPlot.get(key)?.crop ?? undefined;
      target.name = byObject.get(key)?.production?.label;
    }
    if (after && ["till", "plant", "fertilize"].includes(intent))
      target.after = after;
    orders.push(target);
    if (orders.length === 1) startOrder(target);
    return true;
  }
  function requestOrder(
    cell: Cell,
    order: ActionTarget,
    intent: Intent,
    extra?: OrderDetails,
  ) {
    if (enqueue(cell, order, intent, extra)) paint(true);
  }
  // Reserva os alvos na ordem do gesto e para quando faltar semente, adubo ou
  // saldo, para mostrar um único aviso.
  function requestBatch(targets: readonly { cell: Cell; intent: Intent }[]) {
    let queued = false;
    for (const { cell, intent } of targets) {
      if (!enqueue(cell, actionAt(cell), intent)) break;
      queued = true;
    }
    if (queued)
      announce(
        orders.length === 1
          ? "Fila com 1 tarefa."
          : `Fila com ${orders.length} tarefas.`,
      );
    paint(true);
  }
  function walkTo(cell: Cell | null) {
    if (!cell || !inside(cell, read().bounds)) return;
    // Uma caminhada explícita substitui a anterior sem apagar o trabalho.
    const previous = orders.findIndex((order) => order.intent === "walk");
    if (previous >= 0) {
      orders.splice(previous, 1);
      if (previous === 0) {
        cancelCurrent();
        if (orders.length) startOrder(orders[0]);
      }
    }
    requestOrder(cell, actionAt(cell), "walk");
  }

  return {
    orders,
    interactionAt,
    actionAt,
    sameAction,
    requestOrder,
    requestBatch,
    skipOrder,
    finishOrder,
    walkTo,
    get pendingAction() {
      return pendingAction;
    },
    get workTimer() {
      return workTimer;
    },
    get workStart() {
      return workStart;
    },
    stop,
    close() {
      closed = true;
      stop();
    },
  };
}
