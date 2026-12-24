import { season } from "../../engine/seasons.ts";
import { extension } from "../../entities/buildings.ts";
import { footprint, isLongAnimal, slotAt } from "../../entities/footprint.ts";
import type { Bounds, Cell, WorldObject } from "../../entities/model.ts";
import { isMachine } from "../../entities/model.ts";
import { animalArt, rearAnimalArt } from "../characters/animals.ts";
import {
  buildings,
  millRotor,
  millTower,
  rearBuildings,
} from "../environment/buildings.ts";
import { drawCreek, drawCurrent } from "../environment/creek.ts";
import { decorations, rearPen } from "../environment/decorations.ts";
import { drawDetails, drawStones } from "../environment/landscape.ts";
import { renderMachine } from "../environment/machines.ts";
import { orchard } from "../environment/orchard.ts";
import type { TileCache } from "../scene/tile-cache.ts";

type Context = CanvasRenderingContext2D;
type Point = readonly [number, number];

export type { Bounds, WorldObject };

const tile = { x: 77, y: 32 };

export { initialBounds } from "../../entities/model.ts";
export function project(col: number, row: number): Point {
  return [(col - row) * tile.x, (col + row) * tile.y];
}

type Position = Cell & { kind?: string; wide?: boolean; rotation?: number };

export function usesQuarter(obj?: Position | { kind: string }) {
  return (
    !!obj?.kind && (Object.hasOwn(orchard, obj.kind) || animals.has(obj.kind))
  );
}

export function treeSlot(pos: Position) {
  return pos.kind ? (usesQuarter(pos) ? (pos.slot ?? 0) : undefined) : pos.slot;
}

// A posição visual fica no centro da área ocupada, inclusive nos retângulos.
export function cellPoint(pos: Position): Point {
  if (pos.wide && pos.kind === "curral")
    return project(pos.col + 0.5, pos.row + 0.5);
  if (pos.wide) {
    const end = extension(pos, pos.rotation);
    return project((pos.col + end.col) / 2, (pos.row + end.row) / 2);
  }
  const slot = treeSlot(pos);
  if (slot === undefined) return project(pos.col, pos.row);
  const { x, y, width, height } = footprint(slot, pos.kind, pos.rotation);
  return project(
    pos.col + (x + width / 2 - 3) / 6,
    pos.row + (y + height / 2 - 3) / 6,
  );
}

export function treeCellAt(x: number, y: number, kind = "", rotation = 0) {
  const cell = cellAt(x, y);
  const [cx, cy] = project(cell.col, cell.row);
  const u = (x - cx) / tile.x,
    v = (y - cy) / tile.y;
  return {
    ...cell,
    slot: slotAt(kind, (u + v + 1) / 2, (v - u + 1) / 2, rotation),
  };
}

export function cellAt(x: number, y: number) {
  return {
    col: Math.round((x / tile.x + y / tile.y) / 2),
    row: Math.round((y / tile.y - x / tile.x) / 2),
  };
}
export function cameraFor(
  w: number,
  h: number,
  whole: boolean,
  bounds: Bounds,
  focus: Point | null,
  zoom: number,
) {
  const { minCol, maxCol, minRow, maxRow } = bounds;
  const compact = w < 550;
  const area = whole
    ? {
        left: project(minCol - 0.5, maxRow + 0.5)[0] - 165,
        right: project(maxCol + 0.5, minRow - 0.5)[0] + 165,
        top: project(minCol - 0.5, minRow - 0.5)[1] - 96,
        bottom: project(maxCol + 0.5, maxRow + 0.5)[1] + 140,
      }
    : {
        left: compact ? -325 : -598,
        right: compact ? 325 : 598,
        top: compact ? -165 : -202,
        bottom: compact ? 325 : 378,
      };
  const scale =
    Math.min(w / (area.right - area.left), h / (area.bottom - area.top)) * zoom;
  const center = focus ?? [
    (area.left + area.right) / 2,
    (area.top + area.bottom) / 2,
  ];
  return { scale, x: w / 2 - center[0] * scale, y: h / 2 - center[1] * scale };
}
export type Camera = ReturnType<typeof cameraFor>;

function random(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

const paths = new Map<string, Path2D>();
function path(d: string) {
  let p = paths.get(d);
  if (!p) {
    p = new Path2D(d);
    paths.set(d, p);
  }
  return p;
}
function fill(c: Context, d: string, color: string) {
  c.fillStyle = color;
  c.fill(path(d));
}
function line(c: Context, d: string, color: string, width: number) {
  c.strokeStyle = color;
  c.lineWidth = width;
  c.lineJoin = "round";
  c.lineCap = "round";
  c.stroke(path(d));
}
function poly(c: Context, points: readonly Point[], color: string) {
  c.beginPath();
  for (const [i, p] of points.entries()) {
    if (i === 0) c.moveTo(...p);
    else c.lineTo(...p);
  }
  c.closePath();
  c.fillStyle = color;
  c.fill();
}
function oval(
  c: Context,
  x: number,
  y: number,
  rx: number,
  ry: number,
  color: string,
  angle = 0,
) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2);
  c.fillStyle = color;
  c.fill();
}
function shadow(c: Context, width: number) {
  oval(c, 8, -1, width, width * 0.29, "#334e421e", -0.09);
  oval(c, 3, -1, width * 0.75, width * 0.18, "#35492e20");
}

// Os traçados no chão usam as mesmas unidades de linha e coluna dos canteiros.
function onGround(c: Context, draw: () => void) {
  c.save();
  c.transform(tile.x, tile.y, -tile.x, tile.y, 0, 0);
  draw();
  c.restore();
}

// A margem acompanha o vértice norte, mesmo quando o terreno cresce.
function pool(bounds: Bounds): Point {
  const [x, y] = project(bounds.minCol - 0.5, bounds.minRow - 0.5);
  return [x - 273, y + 24];
}

// Só a queda, o poço e os reflexos próximos à ponte precisam de animação.
export function waterRect(
  camera: Camera,
  w: number,
  h: number,
  bounds: Bounds,
) {
  const [px, py] = pool(bounds);
  const s = camera.scale;
  const x = Math.max(0, Math.floor(camera.x + (px - 550) * s));
  const y = Math.max(0, Math.floor(camera.y + (py - 96) * s));
  const width = Math.min(w, Math.ceil(camera.x + (px + 85) * s)) - x;
  const height = Math.min(h, Math.ceil(camera.y + (py + 205) * s)) - y;
  return width > 0 && height > 0 ? { x, y, width, height } : null;
}

export function drawWaterMotion(
  c: Context,
  camera: Camera,
  w: number,
  h: number,
  bounds: Bounds,
  timeMs: number,
) {
  if (!waterRect(camera, w, h, bounds)) return;
  const [x, y] = pool(bounds);
  c.save();
  c.translate(camera.x + x * camera.scale, camera.y + y * camera.scale);
  c.scale(camera.scale, camera.scale);
  drawCurrent(c, timeMs);
  c.restore();
}

const meadows = {
  summer: {
    wild: ["#53974c", "#b2d95d"],
    field: ["#a6d750", "#8aca43", "#98cd48", "#bbdf65"],
    flecks: ["#e1ef81", "#78af31", "#98ca3b", "#69a032"],
    edge: "#598b31",
    foliage: ["#3a7a31", "#b7df4e"],
    petals: ["#fff6ce", "#ffb910", "#fff9eb"],
  },
  autumn: {
    wild: ["#b8783c", "#eeac54"],
    field: ["#eabb5d", "#dea448", "#edb052", "#f5c976"],
    flecks: ["#ffdf80", "#c08236", "#e39e40", "#b4792a"],
    edge: "#a56431",
    foliage: ["#9f4c22", "#ffd15a"],
    petals: ["#ffe781", "#df6430", "#e19322"],
  },
  winter: {
    wild: ["#91bad8", "#c6e6f6"],
    field: ["#edf8ff", "#d4e8fa", "#deeeff", "#f9fdff"],
    flecks: ["#ffffff", "#c5dcef", "#d7ebf9", "#a1c9e5"],
    edge: "#78a5c9",
    foliage: ["#598796", "#ceeaf8"],
    petals: ["#fff", "#fff", "#fff"],
  },
  spring: {
    wild: ["#419f70", "#94d787"],
    field: ["#8edc76", "#71cb68", "#83d479", "#a2e786"],
    flecks: ["#ceef95", "#68b855", "#85d16f", "#5fa848"],
    edge: "#509348",
    foliage: ["#317e50", "#b4ee80"],
    petals: ["#ff87b7", "#fff3e7", "#d4a1ff"],
  },
};

// Esses detalhes ficam na camada fixa, em coordenadas do mundo.
function drift(c: Context, scale: number) {
  c.scale(scale, scale);
  fill(c, "M-24 0Q-16-5-8-4Q-1-11 12-6L26-1Q8 6-24 0Z", "#7eb2da66");
  fill(c, "M-22-1Q-11-5-7-5Q1-13 13-7L23-2Q1 1-22-1Z", "#f9fdff");
  fill(c, "M-11-4Q-4-8 2-6L9-4L-8-2Z", "#ffffff");
}

function leafLitter(c: Context, i: number) {
  c.rotate(((i % 9) - 4) * 0.37);
  oval(c, 0, 1, 7, 2.8, "#8948194d");
  fill(
    c,
    "M-7 0L-4-4L-2-2L0-5L2-3L8-2Q5 5-6 1Z",
    ["#e86520", "#c54127", "#f89c1f", "#ffe05b"][i % 4],
  );
  line(c, "M-8 1Q-4-1 4-1", "#99441eaf", 0.9);
}

function blossom(c: Context, x: number, y: number, color: string) {
  for (let a = 0; a < 5; a++) {
    const angle = (a * 2 * Math.PI) / 5;
    oval(
      c,
      x + Math.cos(angle) * 3,
      y + Math.sin(angle) * 2.3,
      2.5,
      1.8,
      color,
      angle,
    );
  }
  oval(c, x, y, 2.1, 1.9, "#f49726");
  oval(c, x - 0.4, y - 0.6, 1.2, 0.9, "#ffe957");
}
function ground(
  c: Context,
  camera: Camera,
  w: number,
  h: number,
  bounds: Bounds,
) {
  const land = {
    west: bounds.minCol - 0.5,
    east: bounds.maxCol + 0.5,
    north: bounds.minRow - 0.5,
    south: bounds.maxRow + 0.5,
  };
  const x = -camera.x / camera.scale;
  const y = -camera.y / camera.scale;
  const current = season();
  const paint = meadows[current as keyof typeof meadows];
  const palette = c.createLinearGradient(0, -360, 0, 550);
  palette.addColorStop(0, paint.wild[0]);
  palette.addColorStop(1, paint.wild[1]);
  c.fillStyle = palette;
  c.fillRect(x - 1, y - 1, w / camera.scale + 2, h / camera.scale + 2);
  for (
    let gy = Math.floor(y / 50) * 50;
    gy < y + h / camera.scale + 50;
    gy += 50
  ) {
    for (
      let gx = Math.floor(x / 62) * 62;
      gx < x + w / camera.scale + 62;
      gx += 62
    ) {
      const rng = random((gx + 539) * 93611 + (gy + 318) * 13291);
      const tx = gx + rng() * 59,
        ty = gy + rng() * 43;
      oval(c, tx, ty, 4.1, 1, `${paint.edge}69`, -0.1);
      oval(c, tx + 5, ty - 2.1, 2.3, 0.9, `${paint.flecks[0]}aa`, -0.45);
      if (rng() < (current === "spring" ? 0.62 : 0.4)) {
        c.save();
        c.translate(tx, ty);
        if (current === "winter") {
          drift(c, 0.5 + rng() * 0.85);
          c.restore();
          continue;
        }
        if (current === "autumn" && rng() < 0.65) {
          leafLitter(c, Math.floor(rng() * 64));
          c.restore();
          continue;
        }
        fill(
          c,
          "M-7 1Q-9-4-12-5Q-5-6-3-1Q-4-8 0-10L1-2Q3-7 9-7Q4-3 5 0Z",
          paint.foliage[0],
        );
        fill(c, "M-5 0Q-5-4-9-5Q-4-5-3 0M-2 0Q-2-6 0-9L0 0Z", paint.foliage[1]);
        if (rng() < 0.5 || current === "spring")
          blossom(c, 5, -6, paint.petals[Math.floor(rng() * 3)]);
        if (current === "spring" && rng() < 0.4) blossom(c, -5, -10, "#fff5fc");
        c.restore();
      }
    }
  }
  c.save();
  c.translate(...pool(bounds));
  drawCreek(c);
  c.restore();
  const field = [
    project(land.west, land.north),
    project(land.east, land.north),
    project(land.east, land.south),
    project(land.west, land.south),
  ];
  poly(c, field, paint.field[0]);
  onGround(c, () => {
    c.beginPath();
    c.rect(
      land.west,
      land.north,
      land.east - land.west,
      land.south - land.north,
    );
    c.clip();
    fill(
      c,
      "M-4.4-4.2H-.8Q-1.5-1.3-1.5.6Q-2.4 2.7-1.6 5.6L-2.2 6.6H-4.4Z",
      paint.field[1],
    );
    fill(
      c,
      "M4.9-4.2H7.7V1.9Q6.95 1.25 6.55-.4Q5.3-1.25 4.9-4.2Z",
      paint.field[2],
    );
    fill(c, "M-.8 4.2Q1.8 3.5 3.5 4.7T7.7 4.45V6.6H-.5Z", paint.field[3]);
  });
  const yieldValue = random(9814);
  for (let i = 0; i < 1700; i++) {
    const [gx, gy] = project(
      land.west + yieldValue() * (land.east - land.west),
      land.north + yieldValue() * (land.south - land.north),
    );
    const size = 1.5 + yieldValue() * 3;
    const color = paint.flecks[i % 5 === 0 ? 0 : i % 3 === 0 ? 1 : 2];
    poly(
      c,
      [
        [gx - size, gy],
        [gx + 1, gy - 1.2],
        [gx + size * 1.5, gy],
        [gx, gy + 1.1],
      ],
      color,
    );
    if (i % 17 === 0) {
      c.save();
      c.translate(gx, gy);
      if (current === "autumn") leafLitter(c, i);
      if (current === "spring" || (current === "summer" && i % 4 === 0))
        blossom(c, 0, 0, paint.petals[i % 3]);
      if (current === "winter") {
        if (i % 3 === 0) drift(c, size * 0.16);
        else fill(c, "M-4 0L-1-1L0-5L1-1L4 0L1 1L0 4L-1 1Z", "#fff");
      }
      c.restore();
    } else if (i % 7 === 0 && current !== "winter") {
      poly(
        c,
        [
          [gx, gy],
          [gx - 1, gy - 4],
          [gx + 2, gy - 0.7],
          [gx + 4, gy - 3],
          [gx + 3, gy],
        ],
        paint.flecks[3],
      );
    }
  }
  onGround(c, () => {
    const border = `M${land.west} ${land.north}H${land.east}V${land.south}H${land.west}Z`;
    line(c, border, paint.edge, 0.045);
  });
}
const animals = new Set(Object.keys(animalArt));
const drawings: Record<string, (ctx: Context, ready: boolean) => void> = {
  ...buildings,
  ...decorations,

  ...orchard,
};
const sprites = new Map<string, HTMLCanvasElement>();
// Cada estação reutiliza seus próprios desenhos durante a caminhada.
function model(id: string, ready: boolean, rear = false, tower = false) {
  if (!animals.has(id) && !Object.hasOwn(drawings, id)) return;
  const key = `${season()}/${rear}/${tower}/${id}${Object.hasOwn(orchard, id) && ready ? "-frutos" : ""}`;
  let canvas = sprites.get(key);
  if (!canvas) {
    canvas = document.createElement("canvas");
    canvas.width = canvas.height = id === "curral" ? 768 : 256;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.scale(canvas.width / 100, canvas.height / 100);
    if (tower) millTower(ctx, rear);
    else if (animals.has(id))
      (rear ? rearAnimalArt : animalArt)[id as keyof typeof animalArt](ctx);
    else if (rear && id === "curral") rearPen(ctx);
    else if (rear && Object.hasOwn(rearBuildings, id)) rearBuildings[id](ctx);
    else drawings[id](ctx, ready);
    if (!Object.hasOwn(orchard, id)) drawDetails(ctx, id, animals.has(id));
    sprites.set(key, canvas);
  }
  return canvas;
}
const widths: Record<string, number> = {
  curral: 154,
  galinheiro: 99,
  estabulo: 122,
  moinho: 111,
  celeiro: 112,
  oficina: 103,
  cabana: 98,
  poco: 78,
  coqueiro: 133,
  mangueira: 115,
  macieira: 110,
  bananeira: 118,
  cerejeira: 109,
  goiabeira: 108,
  cajueiro: 117,
  cajazeira: 122,
  galinha: 36,
  "galinha-branca": 36,
  pintinho: 31,
  porco: 56,
  leitao: 37,
  carneiro: 54,
  cordeiro: 37,
  cavalo: 76,
  egua: 76,
  potro: 40,
  vaca: 73,
  boi: 73,
  holandesa: 73,
  nelore: 73,
  bezerro: 40,
  lagoa: 106,
  cerca: 90,
  feno: 66,
  fogueira: 54,
};
function paving(c: Context, variant: number) {
  const rng = random(variant * 1793 + 509);
  const stones = drawStones();
  onGround(c, () => {
    c.translate(-0.5, -0.5);
    c.fillStyle = "#886447";
    c.fillRect(0, 0, 1, 1);
    for (let row = 0; row < 3; row++) {
      const cols = row === 1 ? 3 : 2;
      let edge = 0;
      for (let col = 0; col < cols; col++) {
        const x = edge + 0.009;
        edge = col === cols - 1 ? 1 : (col + 1) / cols + (rng() - 0.5) * 0.125;
        const y = row / 3 + 0.008;
        const w = edge - x - 0.009;
        const radius = 0.045 + rng() * 0.034;
        // Uma faixa rebaixada entre as juntas dá espessura às lajes.
        c.fillStyle = "#4c322772";
        c.beginPath();
        c.roundRect(x + 0.01, y + 0.018, w, 0.3, radius);
        c.fill();
        const color = stones[Math.floor(rng() * stones.length)];
        c.fillStyle = color;
        c.beginPath();
        c.roundRect(x, y, w, 0.31, radius);
        c.fill();
        c.fillStyle = "#70332265";
        c.fill();
        c.beginPath();
        c.roundRect(x, y, w - 0.022, 0.27, radius);
        c.fillStyle = color;
        c.fill();
        c.fillStyle = "#fff8d6a3";
        c.fillRect(x + 0.047, y + 0.014, w - 0.122, 0.023);
        c.fillRect(x + 0.012, y + 0.054, 0.02, 0.13);
        c.fillStyle = "#815d4636";
        c.fillRect(x + w * 0.54, y + 0.19, w * 0.22, 0.018);
        c.fillRect(x + w * 0.36, y + 0.115, 0.024, 0.024);
      }
    }
  });
}

function landmark(
  c: Context,
  kind: string,
  ready: boolean,
  time = 0,
  rear = false,
  wide = false,
) {
  if (time && animals.has(kind)) {
    const size = widths[kind];
    shadow(c, size * 0.42);
    c.save();
    c.scale(size / 100, size / 100);
    c.translate(-50, -89.5);
    (rear ? rearAnimalArt : animalArt)[kind as keyof typeof animalArt](c, time);
    drawDetails(c, kind, true);
    c.restore();
    return;
  }
  const mill = kind === "moinho";
  const img = model(kind, ready, rear, mill);
  if (!img) return;
  if (kind === "curral") {
    const span = tile.x * (wide ? 4 : 2);
    c.drawImage(img, -span / 2, -span * 0.55, span, span);
    return;
  }
  const width = widths[kind] ?? 98;
  const base =
    Object.hasOwn(orchard, kind) || animals.has(kind)
      ? 0.895
      : kind === "cerca" || kind === "lagoa"
        ? 0.7
        : 0.795;
  shadow(c, width * 0.42);
  if (mill) {
    c.save();
    c.scale(width / 100, width / 100);
    c.translate(-50, -100 * base);
    const angle = ((time % 12000) * Math.PI) / 6000;
    if (rear) millRotor(c, angle, true);
    c.drawImage(img, 0, 0, 100, 100);
    if (!rear) millRotor(c, angle);
    c.restore();
    return;
  }
  c.drawImage(img, -width / 2, -width * base, width, width);
}
// Usa miniaturas do mesmo cache do terreno e deixa a cerca e o peitoril à frente.
function drawResidents(
  c: Context,
  home: WorldObject,
  residents: WorldObject[],
) {
  c.save();
  if (home.kind === "curral") {
    if (!home.wide) c.scale(0.5, 0.5);
    c.clip(new Path2D("M-118 -19 L0 -70 L118 -19 L0 31 Z"));
    const positions = [
      [-6, -9],
      [55, 0],
      [-43, 10],
      [12, 23],
    ];
    for (let i = 0; i < Math.min(positions.length, residents.length); i++) {
      const kind = residents[i].kind;
      const img = model(kind, false);
      if (!img) continue;
      const [x, y] = positions[i];
      const size = widths[kind] * 0.69;
      c.drawImage(img, x - size / 2, y - 0.86 * size, size, size);
    }
  } else {
    const scale = widths[home.kind] / 100;
    const rear = (home.rotation ?? 0) >= 2;
    c.scale(scale, scale);
    c.transform(1, 0.416, 0, 1, 0, 10.5);
    const stable = home.kind === "estabulo";
    const coop = home.kind === "galinheiro";
    const windows = coop
      ? [-27, -11]
      : stable
        ? [-31, -12]
        : [rear ? -13 : -24];
    for (let i = 0; i < Math.min(windows.length, residents.length); i++) {
      const img = model(residents[i].kind, false);
      if (!img) continue;
      const x = windows[i],
        y = stable ? (rear ? -18 : -21) : -22;
      c.save();
      c.fillStyle = "#3c2927";
      c.beginPath();
      if (coop) {
        // O peitoril e a caixa de ovos ficam à frente das aves.
        c.roundRect(x - 6.5, y - 8, 13, 11, [5, 5, 0, 0]);
      } else {
        c.rect(x - 7, y - 6, 14, 12);
        c.fill();
      }
      c.clip();
      c.translate(x, y);
      c.transform(1, -0.416, 0, 1, 0, 0);
      const kind = residents[i].kind;
      if (stable && (kind === "cavalo" || kind === "egua")) {
        // Enquadra a cabeça do morador atrás da cancela, sem mostrar as patas.
        c.drawImage(img, -8, -9, 22, 22);
      } else {
        c.drawImage(img, -8, coop ? -9 : -7, 17, 17);
      }
      c.restore();
    }
  }
  c.restore();
}
function annotation(c: Context, count: number) {
  const label = `×${count > 999 ? "999+" : count}`;
  c.font = "600 11px system-ui, sans-serif";
  const width = c.measureText(label).width + 12;
  c.fillStyle = "#fff5d6";
  c.beginPath();
  c.roundRect(9, 0, width, 15, 5);
  c.fill();
  c.fillStyle = "#43533a";
  c.textBaseline = "top";
  c.fillText(label, 15, 1.5);
}

export function drawWorld(
  c: Context,
  camera: Camera,
  w: number,
  h: number,
  bounds: Bounds,
) {
  c.save();
  c.translate(camera.x, camera.y);
  c.scale(camera.scale, camera.scale);
  ground(c, camera, w, h, bounds);
  c.restore();
}
function mirrored(kind: string, rotation: number) {
  // O eixo das colunas desce para a direita e o das linhas para a esquerda.
  if (isLongAnimal(kind)) return rotation === 0 || rotation === 3;
  const fourViews =
    animals.has(kind) ||
    Object.hasOwn(rearBuildings, kind) ||
    kind === "curral";
  return fourViews ? rotation === 1 || rotation === 2 : rotation % 2 === 1;
}
export function drawObject(
  c: Context,
  object: WorldObject,
  ready = false,
  time = 0,
  tiles?: TileCache,
) {
  const hen = object.kind === "galinha" || object.kind === "galinha-branca";
  const animal = animals.has(object.kind);
  c.save();
  c.save();
  const scale =
    object.kind === "caminho" || object.kind === "curral"
      ? 1
      : animal
        ? hen
          ? 1.05
          : 0.84
        : 1.22;
  c.scale(scale, scale);
  const rotation = object.rotation ?? 0;
  c.save();
  if (object.wide && object.kind !== "curral") c.scale(1.38, 1.17);
  if (mirrored(object.kind, rotation)) c.scale(-1, 1);
  if (object.kind === "caminho") {
    // Passos diferentes nos dois eixos evitam uma mesma laje na diagonal.
    const seed = ((Math.round(object.col * 5 + object.row * 2) % 12) + 12) % 12;
    if (tiles) tiles.draw(c, `path/${seed}`, (brush) => paving(brush, seed));
    else paving(c, seed);
  } else landmark(c, object.kind, ready, time, rotation >= 2, object.wide);
  if (object.residents?.length) drawResidents(c, object, object.residents);
  c.restore();
  if (object.quantity > 1) annotation(c, object.quantity);
  c.restore();
  if (ready && animal) {
    c.save();
    c.translate(0, -widths[object.kind] * scale * 0.87 - 4);
    // Prisma triangular visto de cima. A aresta mais clara fica à esquerda.
    const prism = "M-9 -13L-4 -16H9L3 -3L-2 0Z";
    line(c, prism, "#fff1fa", 3.5);
    fill(c, prism, "#ff519f");
    fill(c, "M-9 -13L-4 -16H9L4 -13Z", "#ffbee1");
    fill(c, "M4 -13L9 -16L3 -3L-2 0Z", "#b3196b");
    line(c, "M-8 -13H4L-2 -1", "#ff8cc7", 1);
    line(c, "M-6 -11L-4 -7", "#ffe2f1", 1.4);
    line(c, prism, "#7b2057", 1.2);
    c.restore();
  }
  c.restore();
}
// A mesma peça usada no mundo é centralizada pelas dimensões da sua silhueta na loja.
export function renderWorldItem(
  canvas: HTMLCanvasElement,
  id: string,
  ready = true,
  rotation = 0,
): void {
  if (isMachine(id)) {
    renderMachine(canvas, id);
    return;
  }
  const c = canvas.getContext("2d");
  if (!c) return;
  const size = 144;
  canvas.width = canvas.height = size;
  canvas.dataset.sprite = id;
  canvas.dataset.rotation = String(rotation);
  if (mirrored(id, rotation)) {
    c.translate(size, 0);
    c.scale(-1, 1);
  }
  if (id === "caminho") {
    c.translate(size / 2, size / 2);
    c.scale(0.85, 0.85);
    paving(c, 0);
  } else {
    const icon = model(id, ready, rotation >= 2);
    if (icon) c.drawImage(icon, 0, 0, size, size);
  }
}
