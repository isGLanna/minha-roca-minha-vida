import { shelterCapacity } from "../../entities/buildings.ts";
import { stepSlot } from "../../entities/footprint.ts";

import type { Bounds, Cell } from "../../entities/model.ts";
import type { FarmCamera } from "../../rendering/camera/farm-camera.ts";
import type { Interaction } from "../../systems/interaction/interaction.ts";
import type { Side, StrokeTarget } from "../../systems/interaction/stroke.ts";
import type {
  ActionTarget,
  Gesture,
  Intent,
  Order,
  OrderDetails,
  SceneActions,
  Target,
  Tool,
} from "./types.ts";

interface InputControls {
  read(): {
    tool: Tool;
    orders: readonly Order[];
    player: Cell;
    cursor: Cell;
    bounds: Bounds;
    moveRotation: number;
  };
  setCursor(cell: Cell): void;
  paint(force?: boolean): void;
  announce(message: string): void;
  describe(cell: Cell): string;
  interactionAt(key: string): Interaction;
  activate(cell: Cell, allowWalk?: boolean): void;
  walkTo(cell: Cell): void;
  moveCommand(cell: Cell | null): void;
  actionAt(cell: Cell): ActionTarget;
  targetAt(cell: Cell): Target | null;
  dropAvailable(source: Target, cell: Cell | null): boolean;
  requestOrder(
    cell: Cell,
    target: ActionTarget,
    intent: Intent,
    details: OrderDetails,
  ): void;
  requestBatch(targets: readonly StrokeTarget[]): void;
  stop(): void;
  actions: SceneActions;
  expansion: { close(): void };
}

import { usesQuarter } from "../../rendering/camera/world.ts";
import { seedCursor } from "../../rendering/effects/work.ts";
import { machineCursor } from "../../rendering/environment/machines.ts";
import { cursorFor } from "../../rendering/environment/soil.ts";
import { isMachine } from "../../systems/farming/mechanization.ts";
import {
  beginStroke,
  extendStroke,
  strokeAction,
} from "../../systems/interaction/stroke.ts";
import { isInside as inside } from "../../systems/navigation/navigation.ts";
import { buttonCell, cellKey } from "./cells.ts";

function targetButton(target: EventTarget | null) {
  const button =
    target instanceof Element ? target.closest("button[data-cell]") : null;
  return button instanceof HTMLButtonElement ? button : null;
}

function pointerType(event: MouseEvent) {
  return event instanceof PointerEvent ? event.pointerType : undefined;
}

const directions: Readonly<Record<string, readonly [number, number]>> = {
  ArrowUp: [0, -1],
  w: [0, -1],
  ArrowDown: [0, 1],
  s: [0, 1],
  ArrowLeft: [-1, 0],
  a: [-1, 0],
  ArrowRight: [1, 0],
  d: [1, 0],
};

export function bindSceneInput(
  scene: HTMLElement,
  overlay: HTMLElement,
  cameraController: FarmCamera,
  signal: AbortSignal,
  {
    read,
    setCursor,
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
  }: InputControls,
) {
  let hover: string | null = null;
  const warning = document.createElement("span");
  warning.className = "early-harvest-warning";
  warning.textContent = "Colher agora rende só 50% das moedas.";
  warning.hidden = true;
  overlay.append(warning);
  signal.addEventListener("abort", () => warning.remove(), { once: true });
  let pointerX = 0,
    pointerY = 0;
  function positionWarning() {
    const rect = overlay.getBoundingClientRect();
    warning.style.setProperty("--pointer-x", pointerX - rect.left + "px");
    const y = pointerY - rect.top;
    warning.style.top = (y < 78 ? y + 88 : y) + "px";
  }
  let gesture: Gesture | null = null;
  let ignoreClick = false;
  let ignoreMenu = false;
  let lastPointer = "";
  let handCursor = "";
  function zoomAt(factor: number, x: number, y: number) {
    cameraController.zoomAt(factor, x, y, read().bounds, () => {
      hover = null;
    });
  }
  function shelterCell(event: MouseEvent) {
    const button = targetButton(
      document.elementFromPoint(event.clientX, event.clientY),
    );
    if (!button) return null;
    const cell = buttonCell(button);
    const target = targetAt(cell);
    return target?.type === "object" && shelterCapacity(target.value)
      ? cell
      : null;
  }
  function eventCell(event: MouseEvent | KeyboardEvent) {
    // Uma copa ou fachada pode cobrir o solo vizinho. A pá e as peças miram o chão.
    if (
      read().tool.startsWith("piece:") &&
      event instanceof MouseEvent &&
      (event.button === 0 || event.type === "pointermove") &&
      (event.type !== "click" || event.detail !== 0)
    )
      return cameraController.pointerCell(event, overlay);
    if (
      read().tool === "plow" &&
      event instanceof MouseEvent &&
      event.button === 0 &&
      (event.type !== "click" || event.detail !== 0)
    )
      return cameraController.pointerCell(event, overlay);
    if (
      (read().tool.startsWith("animal:") ||
        read().tool.startsWith("relocate:")) &&
      event instanceof MouseEvent &&
      (event.button === 0 || event.type === "pointermove") &&
      (event.type !== "click" || event.detail !== 0)
    ) {
      if (read().tool.startsWith("relocate:") && read().tool !== "relocate:") {
        const home = shelterCell(event);
        if (home) return home;
      }
      return cameraController.pointerCell(
        event,
        overlay,
        read().tool.startsWith("relocate:")
          ? read().tool.slice(9) || undefined
          : read().tool.split(":")[2],
        read().moveRotation,
      );
    }
    const btn = targetButton(event.target);
    if (btn) return buttonCell(btn);
    return event instanceof MouseEvent
      ? cameraController.pointerCell(event, overlay)
      : null;
  }
  const listen = <K extends keyof HTMLElementEventMap>(
    name: K,
    fn: (event: HTMLElementEventMap[K]) => void,
  ) => overlay.addEventListener(name, fn, { signal });
  overlay.addEventListener(
    "wheel",
    (event) => {
      if (
        event.ctrlKey ||
        event.metaKey ||
        !cameraController.view ||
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
    { signal: signal, passive: false },
  );
  function dragTo(event: PointerEvent): Cell | null {
    const rect = overlay.getBoundingClientRect();
    if (
      event.clientX < rect.left ||
      event.clientX >= rect.right ||
      event.clientY < rect.top ||
      event.clientY >= rect.bottom
    )
      return null;
    const source = gesture?.source;
    if (source?.type === "object" && usesQuarter(source.value)) {
      const home = shelterCell(event);
      if (home) return home;
    }
    return cameraController.pointerCell(
      event,
      overlay,
      source?.type === "object" && usesQuarter(source.value)
        ? source.value.kind
        : undefined,
      source?.type === "object" ? source.value.rotation : 0,
    );
  }
  function updatePointer() {
    const { tool } = read();
    const moving = gesture?.dragged && gesture.source;
    const target =
      hover && !gesture?.dragged ? interactionAt(hover) : undefined;
    if (target?.earlyHarvest && warning.hidden) {
      positionWarning();
      warning.hidden = false;
    } else if (!target?.earlyHarvest && !warning.hidden) warning.hidden = true;
    const action = gesture?.dragged
      ? moving
        ? "move"
        : (gesture.stroke?.cursor ?? "pan")
      : (target?.cursor ?? "");
    if (overlay.dataset.cursor !== action) {
      overlay.dataset.cursor = action;
      overlay.style.cursor =
        action === "pan"
          ? "grabbing"
          : handCursor &&
              (tool.startsWith("animal:") ||
                isMachine(tool) ||
                !action ||
                action === "seed")
            ? handCursor
            : cursorFor(action);
    }
  }
  function strokeTarget(cell: Cell | null, side: Side): StrokeTarget | null {
    const { bounds, orders } = read();
    if (
      !cell ||
      !inside(cell, bounds) ||
      !(actions.canMove() || actions.visiting())
    )
      return null;
    const target = targetAt(cell);
    if (target?.type === "object") return null;
    const key = cellKey(cell);
    const action = interactionAt(key);
    const work = strokeAction(action, side, target !== null);
    if (!work || orders.some((o) => o.key === key && o.intent === work.intent))
      return null;
    return { ...work, key, cell, cursor: action.cursor };
  }
  function strokeAt(cell: Cell | null, side: Side, event: MouseEvent) {
    const target = strokeTarget(cell, side);
    return target && beginStroke(target, side, event.clientX, event.clientY);
  }
  function sweep(event: PointerEvent) {
    const stroke = gesture?.stroke;
    if (!stroke) return;
    const rect = overlay.getBoundingClientRect();
    const step = Math.max(3, 10 * (cameraController.view?.scale ?? 1));
    const added = extendStroke(
      stroke,
      event.clientX,
      event.clientY,
      step,
      (clientX, clientY) =>
        clientX < rect.left ||
        clientX >= rect.right ||
        clientY < rect.top ||
        clientY >= rect.bottom
          ? null
          : strokeTarget(
              cameraController.pointerCell({ clientX, clientY }, overlay),
              stroke.side,
            ),
    );
    const total = stroke.cells.size;
    for (let count = total - added + 1; count <= total; count++)
      actions.onSelect?.(count);
    if (added) paint(true);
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
    const { tool } = read();
    const camera = cameraController.view;
    if (!camera || !event.isPrimary || event.button > 2) return;
    releaseGesture();
    ignoreClick = ignoreMenu = false;
    lastPointer = event.pointerType;
    const cell = eventCell(event);
    const target = cell && targetAt(cell);
    // O botão que faz o trabalho no clique também o repete ao arrastar.
    const stroke =
      event.button === 1
        ? null
        : strokeAt(cell, event.button === 2 ? "right" : "left", event);
    if (event.button === 2 && !stroke) return;
    if (event.isTrusted && event.target instanceof Element)
      event.target.setPointerCapture(event.pointerId);
    gesture = {
      id: event.pointerId,
      source:
        event.button === 0 &&
        !tool.startsWith("animal:") &&
        !tool.startsWith("piece:") &&
        !tool.startsWith("relocate:") &&
        !isMachine(tool) &&
        tool !== "storeBuildings" &&
        target?.type === "object" &&
        usesQuarter(target.value) &&
        actions.canMove()
          ? target
          : null,
      stroke,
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
        gesture.stroke = strokeAt(cell, "right", event);
        if (!target || gesture.source || interactionAt(target.key).right)
          moveCommand(cell);
      }, 530);
  });
  listen("pointerup", (event) => {
    if (!gesture || gesture.id !== event.pointerId) return;
    ignoreClick = gesture.dragged || gesture.longPressed;
    ignoreMenu = gesture.dragged;
    if (gesture.dragged && gesture.stroke) {
      sweep(event);
      const { cells, side, kind } = gesture.stroke;
      releaseGesture();
      // O primeiro canteiro pode já estar na fila pelo clique direito, e outros
      // podem ter mudado durante o gesto.
      const targets = [...cells.values()].flatMap((cell) => {
        const target = strokeTarget(cell, side);
        return target?.kind === kind ? [target] : [];
      });
      requestBatch(targets);
      return;
    }
    if (gesture.dragged && gesture.source) {
      const { source } = gesture;
      const cell = dragTo(event);
      releaseGesture();
      if (actions.canMove() && cell && cellKey(cell) !== source.key) {
        const destination = targetAt(cell);
        if (dropAvailable(source, cell))
          requestOrder(cell, actionAt(cell), "move", {
            source,
          });
        else if (
          destination?.type === "object" &&
          shelterCapacity(destination.value)
        )
          actions.onBlocked(
            destination.value.kind === "galinheiro"
              ? "Confira as 9 vagas do galinheiro. Só galinhas adultas podem entrar."
              : "Verifique as vagas da instalação. Só animais adultos podem entrar.",
          );
        else
          actions.onBlocked?.(
            usesQuarter(source.value)
              ? "Escolha um espaço livre que comporte o item."
              : "Escolha um quadrado livre dentro da sua fazenda.",
          );
      }
      paint(true);
      return;
    }
    releaseGesture();
    cameraController.flushPan();
  });
  listen("pointercancel", () => {
    ignoreClick = true;
    releaseGesture();
    paint(true);
  });
  listen("contextmenu", (event) => {
    event.preventDefault();
    if (pointerType(event) === "touch" || gesture?.longPressed) return;
    const keyboard =
      pointerType(event) === "" && !event.clientX && !event.clientY;
    // No Windows, o menu chega depois de soltar o botão e encerrar a passada.
    if (ignoreMenu && !keyboard) {
      ignoreMenu = false;
      return;
    }
    const cell = keyboard ? read().cursor : eventCell(event);
    // No Mac, Control com o botão esquerdo equivale ao clique direito.
    if (gesture && !gesture.dragged)
      gesture.stroke = strokeAt(cell, "right", event);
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
          (pointerType(event) || lastPointer) === "touch" ||
          (pointerType(event) || lastPointer) === "pen",
      );
  });
  listen("pointermove", (event) => {
    if (gesture?.id === event.pointerId) {
      const dx = event.clientX - gesture.startX,
        dy = event.clientY - gesture.startY;
      if (
        !gesture.dragged &&
        (!gesture.longPressed || gesture.stroke) &&
        Math.hypot(dx, dy) > 7
      ) {
        gesture.dragged = true;
        clearTimeout(gesture.timer);
        if (event.isTrusted) overlay.setPointerCapture(event.pointerId);
        hover = null;
        if (gesture.source) {
          actions.onApproach?.();
        } else if (gesture.stroke) {
          actions.onSelect?.(1);
          paint(true);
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
        if (gesture.stroke) {
          sweep(event);
          return;
        }
        cameraController.panTo(
          [
            gesture.centerX - dx / gesture.scale,
            gesture.centerY - dy / gesture.scale,
          ],
          read().bounds,
        );
        return;
      }
    }
    if (event.pointerType === "touch") return;
    const cell = eventCell(event),
      key = cell && inside(cell, read().bounds) ? cellKey(cell) : null;
    pointerX = event.clientX;
    pointerY = event.clientY;
    if (!warning.hidden) positionWarning();
    if (hover === key) return;
    hover = key;
    paint(true);
  });
  listen("pointerleave", () => {
    hover = null;
    paint(true);
  });
  listen("focusin", (event) => {
    const btn = targetButton(event.target);
    if (btn) setCursor(buttonCell(btn));
    paint(true);
  });
  listen("keydown", (event) => {
    const { tool, orders, player, cursor, bounds } = read();
    if (
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      document.querySelector("dialog:modal")
    )
      return;
    if (event.key === "Escape") {
      if (gesture) {
        ignoreClick = ignoreMenu = true;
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
      const kind = tool.startsWith("animal:")
        ? tool.split(":")[2]
        : tool.startsWith("relocate:")
          ? tool.slice(9)
          : "";
      const next = kind
        ? stepSlot(source, kind, ...direction, read().moveRotation)
        : {
            col: source.col + direction[0],
            row: source.row + direction[1],
          };
      if (!inside(next, bounds)) return;
      if (tool === "walk") walkTo(next);
      else {
        hover = null;
        setCursor(next);
        overlay.focus({ preventScroll: true });
        cameraController.follow(next, true);
        announce(describe(next));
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

  return {
    get hover() {
      return hover;
    },
    get gesture() {
      return gesture;
    },
    releaseGesture,
    updatePointer,
    cancelGesture() {
      if (!gesture) return;
      ignoreClick = ignoreMenu = true;
      releaseGesture();
    },
    setTool(tool: Tool, seed?: string) {
      handCursor = tool.startsWith("animal:")
        ? "crosshair"
        : isMachine(tool)
          ? machineCursor(tool)
          : seed
            ? seedCursor(seed)
            : "";
      overlay.dataset.hand = /^(animal|piece):/.test(tool)
        ? tool.split(":")[2]
        : isMachine(tool)
          ? tool
          : seed || "";
      hover = null;
      delete overlay.dataset.cursor;
    },
  };
}
