import { season } from "../../engine/seasons.ts";
import type { Farm } from "../../entities/model.ts";

const earth = new Path2D("M-74 0L0-31L74 0L0 31Z");
const cracks = new Path2D(
  "M-64-6L-42-3 -29 6 -14 4 -8 10 9 15 16 26 M-29 6L-31 20 M-14 4L-17-4 -8-9 -13-17 -4-30 M-17-4L-32-9 -31-17 M-8-9L7-5 25-10 27-23 M7-5L4 1 15 6 9 15 M15 6L34 4 40-3 61-7 M34 4L44 14",
);

const bank = new Path2D("M-74 0L0 31L74 0L73 5L0 37L-73 5Z");
const right = new Path2D("M0 31L74 0L73 5L0 37Z");
function base(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = "#864322";
  ctx.fill(bank);
  ctx.fillStyle = "#693717";
  ctx.fill(right);
  ctx.lineJoin = "round";
  ctx.lineWidth = 2.6;
  ctx.strokeStyle = "#693715";
  ctx.stroke(bank);
  ctx.fillStyle = "#c87f42";
  ctx.fill(earth);
  ctx.stroke(earth);
}

function drySoil(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = "#edbc7cdb";
  ctx.fill(earth);
  ctx.save();
  ctx.clip(earth);
  ctx.lineJoin = "round";
  ctx.translate(0, 1.4);
  ctx.lineWidth = 2.4;
  ctx.strokeStyle = "#ffe3a1";
  ctx.stroke(cracks);
  ctx.translate(0, -1.4);
  ctx.lineWidth = 2;
  ctx.strokeStyle = "#985c35";
  ctx.stroke(cracks);
  ctx.restore();
}

function furrows(ctx: CanvasRenderingContext2D, rich: boolean) {
  ctx.fillStyle = rich ? "#724024" : "#b66430";
  ctx.fill(earth);
  ctx.save();
  ctx.clip(earth);
  ctx.lineCap = "round";
  for (let i = 0; i < 6; i++) {
    const x = -68 + i * 13,
      y = -3 - i * 5.35;
    for (const [dy, tint, weight] of [
      [0, rich ? "#4b2717" : "#8f421e", 5],
      [2, rich ? "#9a5f2e" : "#e39951", 2.4],
    ] as const) {
      ctx.strokeStyle = tint;
      ctx.lineWidth = weight;
      ctx.beginPath();
      ctx.moveTo(x, y + dy);
      ctx.bezierCurveTo(
        x + 21,
        y + 8 + dy,
        x + 41,
        y + 19 + dy,
        x + 66,
        y + 27 + dy,
      );
      ctx.stroke();
    }
  }
  ctx.strokeStyle = rich ? "#b5793b" : "#edac66";
  ctx.lineWidth = 3;
  ctx.stroke(earth);
  ctx.restore();
}

const snowbank = new Path2D(
  "M-75 0L-54-10Q-42-17-35-15L-5-31Q0-34 7-30L41-14Q36-11 30-13L7-22Q-3-20-11-22L-35-11Q-44-5-50-6L-68 3ZM-12 28L11 21Q19 16 30 16L66-1Q76-5 75 1L7 31Q-4 33-12 28Z",
);
const frost = new Path2D(
  "M-74 0L-57-10Q-45-17-34-16L-6-30Q1-34 9-30L36-16L14-22Q3-28-12-23L-37-13Q-50-10-53-7ZM20 19L32 13L48 8L68-2L73 0L37 15Z",
);
const woodLeaf = new Path2D("M-8 1L-5-3L-2-2L0-5L1-2L8-1Q3 5-8 1Z");
const petal = new Path2D("M-4 0Q-1-5 4-2Q3 3-4 0Z");

function soilEdge(ctx: CanvasRenderingContext2D, id: number) {
  const weather = season();
  if (weather === "summer") return;
  ctx.save();
  if (id % 2 === 0) ctx.scale(-1, 1);
  if (weather === "winter") {
    ctx.fillStyle = "#bad9ee";
    ctx.fill(snowbank);
    ctx.fillStyle = "#fff";
    ctx.fill(frost);
  } else {
    const fall = weather === "autumn";
    ctx.translate(-57 + (id % 5) * 8, -4 - (id % 5) * 3.2);
    ctx.rotate(((id % 7) - 3) * 0.31);
    ctx.fillStyle = fall ? "#ffad32" : "#ffcedf";
    ctx.fill(fall ? woodLeaf : petal);
    if (id % 3 === 0) {
      ctx.translate(-7, 4);
      ctx.rotate(-1);
      ctx.fillStyle = fall ? "#c63f14" : "#fff";
      ctx.fill(fall ? woodLeaf : petal);
    }
  }
  ctx.restore();
}

export function drawSoil(
  ctx: CanvasRenderingContext2D,
  plot: Pick<Farm["plots"][number], "id" | "needsTilling" | "fertilized">,
  highlighted: boolean,
) {
  base(ctx);
  if (plot.needsTilling) drySoil(ctx);
  else furrows(ctx, plot.fertilized);
  for (let i = 0; i < 24; i++) {
    const a = ((i * 97 + plot.id * 41) % 101) / 101 - 0.5,
      b = ((i * 31 + plot.id * 37) % 89) / 89 - 0.5;
    ctx.fillStyle = i % 3 ? "#642f1877" : "#ffd59499";
    ctx.fillRect((a - b) * 63, (a + b) * 25, 2.7, 1.25);
  }
  soilEdge(ctx, plot.id);
  if (highlighted) {
    ctx.strokeStyle = "#ffdf83";
    ctx.lineWidth = 3;
    ctx.stroke(earth);
  }
}

// Um cursor por ação, com coordenadas da ponta em pixels da imagem.
function cursor(body: string, x: number, y: number, fallback = "pointer") {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 36 36">
  <g stroke="#412716" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${body}</g></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}") ${x} ${y}, ${fallback}`;
}

const shovel = `
  <path fill="#e08c32" d="M11 22L23 10Q20 4 26 2L34 10Q32 16 26 13L14 25Z"/>
  <path fill="#ffec97" stroke="none" d="M25 6L30 11Q25 12 25 6"/>
  <path fill="#9cc5df" d="M2 34Q0 21 11 15L21 25Q13 36 2 34Z"/>
  <path fill="#f5ffff" stroke="none" d="M4 32Q3 22 11 18L13 20Z"/>
  <path d="M14 22L10 26" stroke="#586775"/>`;
const sprout = `
  <path fill="#94e736" d="M16 22Q13 7 31 3Q33 17 16 22ZM15 21Q3 20 2 8Q14 7 15 21Z"/>
  <path d="M15 29Q14 19 23 11M15 22L9 15" fill="none" stroke="#42671b"/>`;

const cursors: Record<string, string> = {
  harvest: cursor(
    `
    <path fill="#e58724" d="M15 18L19 14L34 29Q35 35 29 34Z"/>
    <path fill="#c3e9f6" d="M20 20Q33 4 15 2Q7 2 2 12Q15 1 18 12L14 17Z"/>
    <path d="M12 5Q23 1 23 10" fill="none" stroke="white"/>
    <path fill="#ffcc40" d="M13 18L19 13L23 17L17 23Z"/>
    <path d="M23 21L31 29" stroke="#ffcb5b"/>`,
    2,
    12,
  ),
  till: cursor(shovel, 2, 34),
  clear: cursor(
    `${shovel}
    <circle fill="#e34736" cx="27" cy="27" r="8"/>
    <path d="M24 24L30 30M24 30L30 24" stroke="#fff"/>`,
    2,
    34,
  ),
  seed: cursor(
    `
    <path fill="#e48429" d="M5 4C21 2 23 14 15 17Q5 18 5 4Z"/>
    <path fill="#ffdc36" d="M3 32Q5 17 15 20C23 26 18 34 3 32Z"/>
    <path fill="#ffb92b" d="M33 11Q19 11 21 22C27 31 35 23 33 11Z"/>
    <path stroke="#fff7b4" fill="none" d="M9 7Q14 7 15 10M8 27Q10 22 14 23M24 20Q25 16 29 15"/>`,
    4,
    31,
    "copy",
  ),
  grow: cursor(
    `${sprout}
    <circle cx="24" cy="24" r="10" fill="#ffc832"/>
    <circle cx="24" cy="24" r="7" stroke="none" fill="#fffbeb"/>
    <path d="M24 19V24L28 26" fill="none"/>`,
    15,
    21,
    "help",
  ),
  fertilize: cursor(
    `
    <path fill="#f1ad46" d="M12 11L8 3Q17 7 27 2L23 11Q38 25 28 32Q17 36 6 32Q0 25 12 11Z"/>
    <path fill="#ffe599" stroke="none" d="M12 13H21Q26 20 20 31H7Q4 24 12 13Z"/>
    <path fill="#84d434" d="M12 28Q8 19 24 16Q23 30 12 28Z"/>
    <path d="M10 30L18 22M11 10H24" fill="none"/>`,
    17,
    23,
    "copy",
  ),
  inspect: cursor(
    `
    <path fill="#e37927" d="M18 22L23 17L34 29L29 34Z"/>
    <circle fill="#ffc441" cx="14" cy="14" r="12"/>
    <circle fill="#77d7fa" cx="14" cy="14" r="8.5" stroke="#85532c" stroke-width="1.5"/>
    <path fill="none" stroke="#fff" stroke-width="3" d="M9 15Q9 9 15 9"/>`,
    14,
    14,
    "help",
  ),
  move: cursor(
    `
    <path fill="#ffcf35" d="M18 2L25 9H21V15H27V11L34 18L27 25V21H21V27H25L18 34L11 27H15V21H9V25L2 18L9 11V15H15V9H11Z"/>
    <circle cx="18" cy="18" r="3" fill="#fff7c9" stroke="none"/>`,
    18,
    18,
    "move",
  ),
};

export function cursorFor(action: string) {
  return Object.hasOwn(cursors, action) ? cursors[action] : "default";
}
