import { cellKey } from "../../engine/scene/cells.ts";
import type { bindSceneInput } from "../../engine/scene/input.ts";
import type {
  Cell,
  RenderState,
  SceneEntry,
  Target,
} from "../../engine/scene/types.ts";
import { updateSeason, weatherLayer } from "../../engine/seasons.ts";
import { stage } from "../../systems/farming/crops.ts";
import {
  drawPass,
  isMachine,
  machineArea,
} from "../../systems/farming/mechanization.ts";
import {
  actionMs,
  producerReady,
} from "../../systems/interaction/interaction.ts";
import { travelTime } from "../../systems/navigation/navigation.ts";
import type { expansionControls } from "../../ui/components/expansion.ts";
import type { farmTargets } from "../../ui/components/farm-targets.ts";
import type { FarmCamera } from "../camera/farm-camera.ts";
import type { Camera } from "../camera/world.ts";
import {
  cellPoint,
  drawObject,
  drawWorld,
  isTree,
  project,
} from "../camera/world.ts";
import { context2D } from "../canvas.ts";
import { drawFarmer } from "../characters/farmer.ts";
import type { Gain } from "../effects/gains.ts";
import { floatingGains } from "../effects/gains.ts";
import { waterLayer } from "../effects/water.ts";
import { drawQueue, workMeter } from "../effects/work.ts";
import { paintPlot } from "../environment/plot.ts";

type Layer =
  | (SceneEntry & { player?: false })
  | { player: true; x: number; y: number; object?: never; value?: never };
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

export function createRenderer(
  scene: HTMLElement,
  overlay: HTMLElement,
  cameraController: FarmCamera,
  { signal, input, targets, expansion }: RendererOptions,
) {
  const canvas = sceneCanvas(scene, ".entity-canvas");
  const backdrop = sceneCanvas(scene, ".soil-canvas");
  const ctx = context2D(canvas);
  const bg = context2D(backdrop);
  const water = waterLayer(scene, signal);
  const weather = weatherLayer(scene, signal);
  const gains = floatingGains(scene);
  const meter = workMeter(scene);
  let sceneKey = "",
    frameKey = "",
    targetKey = "";
  function drawMoving(
    source: Target,
    cell: Cell | null,
    camera: Camera,
    now: number,
    dropAvailable: RenderState["dropAvailable"],
  ) {
    if (!cell) return;
    const [x, y] = cellPoint(cell),
      valid = dropAvailable(source, cell);
    ctx.save();
    ctx.translate(x, y);
    const quarter = source.type === "object" && isTree(source.value);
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
      segmentStart,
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
    scene.dataset.drag = moving
      ? dropAvailable(moving, gesture.destination)
        ? "valid"
        : "blocked"
      : "";
    const offer = orders.some((o) => o.intent === "expand")
      ? null
      : availableExpansion;
    const preview = offer && expansion.active();
    const camera = cameraController.update(bounds);
    scene.dataset.zoom = String(cameraController.zoom);
    scene.dataset.cameraX = String(camera.x);
    scene.dataset.cameraY = String(camera.y);
    scene.dataset.queue = String(orders.length);
    scene.dataset.order =
      workTimer && pendingAction
        ? pendingAction.intent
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
    const targetsNow = `${tool}/${backgroundKey}/${structure}/${Math.floor(now / 1000)}/${producers}`;
    if (targetKey !== targetsNow) {
      targetKey = targetsNow;
      targets.update(entries, w, h, { camera, tool, now, byObject });
    }
    const stages = entries
      .filter((e) => !e.object)
      .map((e) => stage(e.value, now))
      .join("/");
    const nextFrame = [
      offer?.cost,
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
          Math.min(
            1,
            (renderTime - segmentStart) /
              Math.max(1, travelTime(player, route[0])),
          ),
        )
      : 0;
    const dest = route[0] ?? player,
      px = player.col + (dest.col - player.col) * progress,
      py = player.row + (dest.row - player.row) * progress;
    const [x, y] = project(px, py);
    const layers: Layer[] = entries;
    if (playerVisible) layers.push({ player: true, x, y });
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
        isTree(entry.value) &&
        ((selected && behindCanopy(entry, ...selected)) ||
          (playerVisible && behindCanopy(entry, x, y)))
      )
        ctx.globalAlpha = 0.38;
      if (moving && entry.value && moving.key === cellKey(entry.value))
        ctx.globalAlpha = 0.28;
      if (entry.player) {
        const working = workTimer && motion && pendingAction;
        drawFarmer(
          ctx,
          avatar,
          facing,
          route.length ? (renderTime - walkStart) / 500 : 0,
          working ? working.intent : null,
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
    meter(
      workTimer ? (pendingAction?.intent ?? null) : null,
      workStart,
      camera,
      x,
      y,
    );
    if (moving && gesture)
      drawMoving(moving, gesture.destination, camera, now, dropAvailable);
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
      gains.clear();
      scene.querySelector(".work-meter")?.remove();
    },
  };
}
