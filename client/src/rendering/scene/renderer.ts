import { cellKey } from "../../engine/scene/cells.ts";
import type { bindSceneInput } from "../../engine/scene/input.ts";
import type {
  Cell,
  RenderState,
  SceneEntry,
  Target,
} from "../../engine/scene/types.ts";
import { updateSeason, weatherLayer } from "../../engine/seasons.ts";
import { extraCells } from "../../entities/buildings.ts";
import { fits, footprint } from "../../entities/footprint.ts";
import { stage } from "../../systems/farming/crops.ts";
import {
  drawPass,
  isMachine,
  machineArea,
} from "../../systems/farming/mechanization.ts";
import {
  actionMs,
  collectionFor,
  producerReady,
} from "../../systems/interaction/interaction.ts";
import type { expansionControls } from "../../ui/components/expansion.ts";
import type { farmTargets } from "../../ui/components/farm-targets.ts";
import type { FarmCamera } from "../camera/farm-camera.ts";
import type { Camera } from "../camera/world.ts";
import {
  cellPoint,
  drawObject,
  drawWorld,
  project,
  usesQuarter,
} from "../camera/world.ts";
import { context2D } from "../canvas.ts";
import { drawFarmer } from "../characters/farmer.ts";
import type { Gain } from "../effects/gains.ts";
import { floatingGains } from "../effects/gains.ts";
import { waterLayer } from "../effects/water.ts";
import { drawQueue, drawSelection, workMeter } from "../effects/work.ts";
import { paintPlot } from "../environment/plot.ts";
import { TileCache } from "./tile-cache.ts";

type Layer =
  | (SceneEntry & { player?: false })
  | {
      player: true;
      owner?: boolean;
      x: number;
      y: number;
      object?: never;
      value?: never;
    };
interface RendererOptions {
  signal: AbortSignal;
  input: ReturnType<typeof bindSceneInput>;
  targets: ReturnType<typeof farmTargets>;
  expansion: ReturnType<typeof expansionControls>;
}
function sceneCanvas(scene: HTMLElement, selector: string) {
  const canvas = scene.querySelector<HTMLCanvasElement>(selector);
  if (!canvas) throw new Error(`Camada da cena ausente: ${selector}`);
  return canvas;
}

function outline(slot?: number, kind?: string, rotation = 0) {
  const { width, height } = footprint(slot, kind, rotation);
  const path = new Path2D();
  for (const [u, v] of [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ]) {
    const [x, y] = project((u * width) / 12, (v * height) / 12);
    path.lineTo(x, y);
  }
  path.closePath();
  return path;
}

export function createRenderer(
  scene: HTMLElement,
  overlay: HTMLElement,
  cameraController: FarmCamera,
  { signal, input, targets, expansion }: RendererOptions,
) {
  const canvas = sceneCanvas(scene, ".entity-canvas");
  const backdrop = sceneCanvas(scene, ".soil-canvas");
  const tiles = new TileCache();
  function attribute(key: string, value: string) {
    if (scene.dataset[key] !== value) scene.dataset[key] = value;
  }
  const ctx = context2D(canvas);
  let routeHead: Cell | undefined;
  let routeDots = new Path2D();
  const bg = context2D(backdrop);
  const water = waterLayer(scene, signal);
  const weather = weatherLayer(scene, signal);
  const gains = floatingGains(scene);
  const meter = workMeter(scene);
  let sceneKey = "",
    frameKey = "",
    targetKey = "";
  function drawMoving(
    source: Target | string,
    cell: Cell,
    camera: Camera,
    now: number,
    valid: boolean,
  ) {
    const kind =
      typeof source === "string"
        ? source
        : source.type === "object"
          ? source.value.kind
          : undefined;
    const rotation =
      typeof source !== "string" && source.type === "object"
        ? source.value.rotation
        : 0;
    const wide =
      typeof source !== "string" &&
      source.type === "object" &&
      source.value.wide
        ? source.value
        : undefined;
    const [x, y] = cellPoint({
      ...cell,
      kind,
      wide: wide?.wide,
      rotation,
    });
    ctx.save();
    ctx.translate(x, y);
    const tile = outline(cell.slot, kind, rotation);
    if (cell.slot !== undefined) {
      ctx.lineWidth = 1.5 / camera.scale;
      ctx.strokeStyle = "#fff6ce";
      const start = cell.slot < 4 ? 0 : 4;
      const unit = outline(start);
      for (let slot = start; slot < (start === 0 ? 4 : 13); slot++) {
        const [qx, qy] = cellPoint({ ...cell, slot });
        ctx.save();
        ctx.translate(qx - x, qy - y);
        ctx.stroke(unit);
        ctx.restore();
      }
    }
    ctx.fillStyle = valid ? "#aafa75bb" : "#ff635dcc";
    if (wide) {
      for (const point of [cell, ...extraCells(cell, wide)]) {
        const [px, py] = project(point.col, point.row);
        ctx.save();
        ctx.translate(px - x, py - y);
        ctx.fill(tile);
        ctx.restore();
      }
    } else ctx.fill(tile);
    ctx.globalAlpha = valid ? 0.84 : 0.44;
    if (typeof source === "string")
      drawObject(ctx, {
        ...cell,
        kind: source,
        id: "",
        quantity: 1,
        blocking: false,
      });
    else if (source.type === "plot") paintPlot(ctx, source.value, now, false);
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
  function paint(state: RenderState, force = false) {
    const w = scene.clientWidth,
      h = scene.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const {
      gesture,
      hover,
      orders,
      availableExpansion,
      pendingAction,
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
      visiting,
      avatar,
      renderTime,
      byObject,
      byPlot,
      playerVisible,
      facing,
      workTimer,
      walkStart,
      workStart,
      currentTime,
      dropAvailable,
    } = state;
    input.updatePointer();
    const moving = gesture?.dragged && gesture.source;
    attribute(
      "drag",
      moving
        ? dropAvailable(moving, gesture.destination)
          ? "valid"
          : "blocked"
        : "",
    );
    const selection = gesture?.dragged && gesture.stroke?.cells;
    attribute("selection", selection ? String(selection.size) : "");
    const offer = orders.some((o) => o.intent === "expand")
      ? null
      : availableExpansion;
    const preview = offer && expansion.active();
    const camera = cameraController.update(bounds);
    attribute("zoom", String(cameraController.zoom));
    attribute("cameraX", String(camera.x));
    attribute("cameraY", String(camera.y));
    attribute("queue", String(orders.length));
    attribute(
      "order",
      workTimer && pendingAction
        ? pendingAction.intent
        : (pendingAction?.type ?? (route.length ? "walk" : "idle")),
    );
    attribute("cameraScale", camera.scale.toFixed(4));
    attribute("playerCol", String(player.col));
    attribute("playerRow", String(player.row));
    attribute("cursorCol", String(cursor.col));
    attribute("cursorRow", String(cursor.row));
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
    const entries: SceneEntry[] = [];
    for (const list of [plots, objects])
      for (const value of list) {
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
        if ("kind" in value) entries.push({ value, object: true, x, y });
        else entries.push({ value, object: false, x, y });
      }
    const producers = objects
      .filter((o) => producerReady(o, now))
      .map((o) => o.id)
      .join("/");
    const targetsNow = `${motion}/${tool}/${backgroundKey}/${structure}/${Math.floor(now / 1000)}/${producers}`;
    if (targetKey !== targetsNow) {
      targetKey = targetsNow;
      targets.update(entries, w, h, { camera, tool, now, byObject });
    }
    const stages = entries
      .filter((e) => !e.object)
      .map((e) => stage(e.value, now))
      .join("/");
    if (!visiting) state.position(playerVisible ? player : null);
    const owner = state.owner;
    const nextFrame = [
      JSON.stringify(owner),
      offer?.south?.greenCoins,
      offer?.east?.greenCoins,
      producers,
      visiting,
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
    tiles.begin(climate, camera.scale * dpr);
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
      // O motor consome a rota pela frente e substitui a lista ao recalcular.
      if (routeHead !== route[0]) {
        routeHead = route[0];
        routeDots = new Path2D();
        for (const node of route) {
          const [x, y] = cellPoint(node);
          routeDots.moveTo(x + 3.2, y);
          routeDots.ellipse(x, y, 3.2, 2, 0, 0, Math.PI * 2);
        }
      }
      ctx.fill(routeDots);
      ctx.stroke(routeDots);
      ctx.restore();
    }
    const active =
      hover ??
      (tool !== "walk" || overlay.contains(document.activeElement)
        ? cellKey(cursor)
        : null);
    const placing = /^(animal|piece):/.test(tool)
      ? tool.split(":")[2]
      : undefined;
    if (active && !preview && !placing && !state.moveSource) {
      const [col, row, slot] = active.split(",").map(Number),
        kind = slot === undefined ? undefined : byObject.get(active)?.kind,
        rotation = byObject.get(active)?.rotation,
        [x, y] = cellPoint({ col, row, slot, kind, rotation });
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = "#fff2b832";
      ctx.strokeStyle = "#efe19b";
      ctx.lineWidth = 2;
      const diamond = outline(slot, kind, rotation);
      ctx.fill(diamond);
      ctx.stroke(diamond);
      ctx.restore();
    }
    const [x, y] = project(player.col, player.row);
    const work =
      workTimer && pendingAction
        ? pendingAction.type === "object" && pendingAction.intent === "harvest"
          ? collectionFor(byObject.get(pendingAction.key))
          : pendingAction.intent
        : null;
    const layers: Layer[] = entries;
    if (playerVisible) layers.push({ player: true, x, y });
    let ownerPoint: [number, number] | undefined;
    if (owner) {
      const [ox, oy] = project(owner.col, owner.row);
      // Ao chegar, os dois podem ocupar a mesma célula.
      const offset =
        playerVisible && Math.abs(ox - x) < 32 && Math.abs(oy - y) < 22
          ? 34
          : 0;
      ownerPoint = [ox + offset, oy];
      layers.push({ player: true, owner: true, x: ownerPoint[0], y: oy });
      scene.dataset.ownerCol = String(owner.col);
      scene.dataset.ownerRow = String(owner.row);
    } else {
      delete scene.dataset.ownerCol;
      delete scene.dataset.ownerRow;
    }
    layers.sort(
      (a, b) =>
        Number(b.object === true && b.value.kind === "caminho") -
          Number(a.object === true && a.value.kind === "caminho") ||
        a.y - b.y ||
        Number(Boolean(a.player)) - Number(Boolean(b.player)),
    );
    const subject = active && (byObject.get(active) ?? byPlot.get(active));
    const selected = subject && cellPoint(subject);
    const behindCanopy = (entry: Layer, px: number, py: number) =>
      entry.y > py && entry.y - py < 126 && Math.abs(entry.x - px) < 79;
    for (const entry of layers) {
      ctx.save();
      ctx.translate(entry.x, entry.y);
      if (
        entry.object &&
        usesQuarter(entry.value) &&
        entry.value.blocking &&
        ((selected && behindCanopy(entry, ...selected)) ||
          (ownerPoint && behindCanopy(entry, ...ownerPoint)) ||
          (playerVisible && behindCanopy(entry, x, y)))
      )
        ctx.globalAlpha = 0.38;
      if (moving && entry.value && moving.key === cellKey(entry.value))
        ctx.globalAlpha = 0.28;
      if (entry.player && entry.owner && owner) {
        drawFarmer(
          ctx,
          owner.avatar,
          owner.facing,
          owner.cycle,
          null,
          0,
          motion ? performance.now() : 0,
        );
      } else if (entry.player) {
        const working = motion && work;
        drawFarmer(
          ctx,
          avatar,
          facing,
          route.length ? (renderTime - walkStart) / 500 : 0,
          working || null,
          working ? Math.min(1, (performance.now() - workStart) / actionMs) : 0,
          motion ? performance.now() : 0,
          state.greeting,
        );
      } else if (entry.object)
        drawObject(
          ctx,
          entry.value,
          producerReady(entry.value, now),
          !motion
            ? 0
            : entry.value.kind === "moinho"
              ? performance.now()
              : state.animalTime(entry.value.id, performance.now()),
          tiles,
        );
      else
        paintPlot(
          ctx,
          entry.value,
          now,
          cellKey(entry.value) === active,
          tiles,
          Boolean(
            selected &&
              entry.y > selected[1] &&
              entry.y - selected[1] <= 65 &&
              Math.abs(entry.x - selected[0]) < 60,
          ),
        );
      ctx.restore();
    }
    if (isMachine(tool) && active && !preview && !gesture?.dragged) {
      const [col, row] = active.split(",").map(Number);
      const center = { col, row };
      const area = machineArea(tool, center, bounds, byPlot, currentTime());
      drawPass(ctx, tool, center, area, camera.scale);
      scene.dataset.targets = String(area.filter((cell) => cell.valid).length);
    } else delete scene.dataset.targets;
    if (selection)
      drawSelection(ctx, selection.values(), outline(), camera.scale);
    if (orders.length) drawQueue(ctx, orders, camera.scale);
    meter(work, workStart, camera, x, y);
    if (moving && gesture?.destination)
      drawMoving(
        moving,
        gesture.destination,
        camera,
        now,
        dropAvailable(moving, gesture.destination),
      );
    else if (state.moveSource && active && !preview && !gesture?.dragged) {
      const [col, row, slot] = active.split(",").map(Number);
      const cell = { col, row, slot };
      drawMoving(
        state.moveSource,
        cell,
        camera,
        now,
        dropAvailable(state.moveSource, cell),
      );
    } else if (placing && active && !preview && !gesture?.dragged) {
      const [col, row, slot] = active.split(",").map(Number);
      if (slot !== undefined) {
        const cell = { col, row, slot };
        drawMoving(
          placing,
          cell,
          camera,
          now,
          fits(placing, cell, byPlot, byObject),
        );
      } else if (tool.startsWith("piece:"))
        drawMoving(
          placing,
          { col, row },
          camera,
          now,
          !byObject.has(active) && !byPlot.has(active),
        );
    }
  }

  return {
    paint,
    invalidateBackground() {
      sceneKey = "";
    },
    showGain(gain: Gain, motion: boolean) {
      gains.show(gain, cameraController.view, motion);
    },
    clearGains: gains.clear,
    close() {
      tiles.clear();
      gains.clear();
      scene.querySelector(".work-meter")?.remove();
    },
  };
}
