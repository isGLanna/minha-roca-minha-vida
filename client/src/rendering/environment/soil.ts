import { season } from "../../engine/seasons.ts";
import type { Plot } from "../../entities/model.ts";

import { itemSvg } from "../characters/work-items.ts";

const earth = new Path2D("M-74 0L0-31L74 0L0 31Z");
const cracks = new Path2D(
  "M-64-6L-42-3 -29 6 -14 4 -8 10 9 15 16 26 M-29 6L-31 20 M-14 4L-17-4 -8-9 -13-17 -4-30 M-17-4L-32-9 -31-17 M-8-9L7-5 25-10 27-23 M7-5L4 1 15 6 9 15 M15 6L34 4 40-3 61-7 M34 4L44 14",
);

const bank = new Path2D("M-74 0L0 31L74 0L73 5L0 37L-73 5Z");
const right = new Path2D("M0 31L74 0L73 5L0 37Z");
const bankSeams = new Path2D(
  "M-68 4l8 4M-47 14l15 6M-24 23l11 5M5 32l19 -8M29 22l11 -5M57 10l8 -3",
);
function base(ctx: CanvasRenderingContext2D) {
  ctx.save();
  ctx.translate(1, 2);
  ctx.fillStyle = "#45522151";
  ctx.fill(bank);
  ctx.restore();
  ctx.fillStyle = "#864322";
  ctx.fill(bank);
  ctx.fillStyle = "#693717";
  ctx.fill(right);
  ctx.lineJoin = "round";
  ctx.lineWidth = 2.6;
  ctx.strokeStyle = "#693715";
  ctx.stroke(bank);
  ctx.stroke(earth);
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = "#e096526e";
  ctx.stroke(bankSeams);
}

function drySoil(ctx: CanvasRenderingContext2D, variant: number) {
  const clay = ctx.createLinearGradient(-22, -23, 18, 29);
  clay.addColorStop(0, "#edc083");
  clay.addColorStop(0.6, "#e4af71");
  clay.addColorStop(1, "#ca8648");
  ctx.fillStyle = clay;
  ctx.fill(earth);
  ctx.save();
  ctx.clip(earth);
  ctx.lineJoin = "round";
  ctx.scale(variant % 2 ? -1.14 : 1.14, 1.15);
  ctx.translate((variant - 2) * 2, ((variant % 3) - 1) * 2);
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

// Seis desenhos determinísticos, três estados e dois realces deixam
// doze vagas do cache para as pedras, mesmo em fazendas expandidas.
const ridges = Array.from({ length: 6 }, (_, variant) => {
  const path = new Path2D();
  for (let i = 0; i < 6; i++) {
    const x = -68 + i * 13,
      y = -3 - i * 5.35;
    const offset = (((i * 5 + variant * 3) % 7) - 3) * 0.6;
    path.moveTo(x, y);
    path.bezierCurveTo(
      x + 16,
      y + 5 + offset,
      x + 19,
      y + 9 - offset,
      x + 34,
      y + 14,
    );
    path.bezierCurveTo(
      x + 42,
      y + 17 + offset,
      x + 55,
      y + 24 - offset,
      x + 66,
      y + 27,
    );
  }
  return path;
});

function furrows(
  ctx: CanvasRenderingContext2D,
  rich: boolean,
  variant: number,
) {
  const soil = ctx.createLinearGradient(-18, -23, 12, 28);
  soil.addColorStop(0, rich ? "#94603a" : "#d18447");
  soil.addColorStop(1, rich ? "#6b3821" : "#a64e24");
  ctx.fillStyle = soil;
  ctx.fill(earth);
  ctx.save();
  ctx.clip(earth);
  ctx.lineCap = "round";
  ctx.strokeStyle = rich ? "#542c20" : "#90401d";
  ctx.lineWidth = 6;
  ctx.stroke(ridges[variant]);
  ctx.strokeStyle = rich ? "#3e201b" : "#733318";
  ctx.lineWidth = 2;
  ctx.stroke(ridges[variant]);
  ctx.translate(0, 2.8);
  ctx.strokeStyle = rich ? "#ae713c" : "#ef9d50";
  ctx.lineWidth = 2.5;
  ctx.stroke(ridges[variant]);
  ctx.translate(0, -2.8);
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
  plot: Plot,
  highlighted: boolean,
  variant: number,
) {
  base(ctx);
  if (plot.needsTilling) drySoil(ctx, variant);
  else furrows(ctx, plot.fertilized, variant);
  for (let i = 0; i < 22; i++) {
    const a = ((i * 97 + variant * 41) % 101) / 101 - 0.5,
      b = ((i * 31 + variant * 37) % 89) / 89 - 0.5;
    const x = (a - b) * 63,
      y = (a + b) * 25;
    if (i % 4 === 0) {
      ctx.fillStyle = "#4a1b1399";
      ctx.beginPath();
      ctx.ellipse(x, y + 0.6, 2.9, 1.6, 0.28, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = plot.needsTilling ? "#ffdaa4" : "#efae67";
      ctx.fillRect(x - 1.8, y - 0.9, 2.6, 1.2);
    } else {
      ctx.fillStyle = i % 3 ? "#642f18a0" : "#ffd594ab";
      ctx.fillRect(x, y, 1.8, 1.15);
    }
  }
  soilEdge(ctx, variant);
  if (highlighted) {
    // O fundo escuro separa a seleção da argila clara e da neve.
    ctx.strokeStyle = "#693715";
    ctx.lineWidth = 6;
    ctx.stroke(earth);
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

const sprout = `
  <path fill="#94e736" d="M16 22Q13 7 31 3Q33 17 16 22ZM15 21Q3 20 2 8Q14 7 15 21Z"/>
  <path d="M15 29Q14 19 23 11M15 22L9 15" fill="none" stroke="#42671b"/>`;

const cursors: Record<string, string> = {
  harvest: cursor(itemSvg("harvest"), 2, 12),
  milk: cursor(itemSvg("milk"), 17, 3),
  eggs: cursor(itemSvg("eggs"), 18, 3),
  wool: cursor(itemSvg("wool"), 10, 5),
  freight: cursor(itemSvg("freight"), 2, 11),
  truffle: cursor(itemSvg("truffle"), 18, 3),
  fruit: cursor(itemSvg("fruit"), 18, 3),
  till: cursor(itemSvg("till"), 2, 34),
  clear: cursor(
    `${itemSvg("clear")}
    <circle fill="#e34736" cx="27" cy="27" r="8"/>
    <path d="M24 24L30 30M24 30L30 24" stroke="#fff"/>`,
    1,
    24,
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
