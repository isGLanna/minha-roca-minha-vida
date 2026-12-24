import type { Collection, WorkAction } from "../../engine/scene/types.ts";
import { line, shape } from "../environment/shapes.ts";

// Uma matriz de 36 × 36 serve ao ponteiro, ao HUD e à mão no mapa.
type Layer = [color: string, path: string, outline?: number];
type Item = Collection | "harvest" | "till" | "clear";
const ink = "#4d3020";

function basket(...contents: Layer[]): Layer[] {
  return [
    ["#95502b", "M3 18Q18 9 33 18L30 28H7Z", 2],
    ...contents,
    ["#da8635", "M4 19Q18 23 32 19L29 30Q18 35 7 30Z", 2],
    ["#ae562a", "M7 26Q16 31 29 26L28 29Q18 33 8 29Z"],
    [
      "#ffca61",
      "M9 22L12 23L13 29L11 28ZM16 23H19V30H17ZM24 23L27 22L25 28L23 29Z",
    ],
    ["#ffc15b", "M2 17Q18 21 34 17L33 21Q18 25 3 21Z", 1.7],
    ["#f5b44e", "M6 18C5-3 31-3 30 18L27 19C27 2 9 2 9 19Z", 1.6],
  ];
}

const shaft: Layer[] = [
  [
    "#c47b35",
    "M10 23L23 10Q20 5 26 2L34 10Q31 16 26 13L14 26ZM25 6Q24 12 30 11Z",
    1.8,
  ],
  ["#ffce73", "M14 21L23 11L24 12L15 22Z"],
  ["#d24b2b", "M24 4L27 1L35 9L32 12Z", 1.6],
];
const socket: Layer = ["#a8cbce", "M13 16L20 22L17 24L10 25Z", 1.4];

const art: Record<Item, Layer[]> = {
  harvest: [
    ["#ab5429", "M14 19L19 14L34 28Q36 35 29 34Z", 2],
    ["#f79e43", "M21 19L33 29L31 31L20 21Z"],
    ["#93b9c5", "M19 21C36 4 13-8 2 13C12 6 24 9 14 17Z", 2],
    ["#f0ffff", "M5 10Q18-4 23 10Q16 4 5 10Z"],
    ["#ffca41", "M13 18L19 13L23 17L17 23Z", 1.6],
    ["#ffdb6b", "M26 29a2 2 0 1 0 4 0a2 2 0 1 0-4 0", 1],
  ],
  till: [
    ...shaft,
    ["#89b5c1", "M2 34Q0 21 11 15L21 25Q13 36 2 34Z", 2],
    ["#e1f9f4", "M4 31Q4 22 11 18L14 21Z"],
    ["#528196", "M5 32L16 22L19 25Q13 32 5 32Z"],
    socket,
  ],
  clear: [
    ...shaft,
    ["#678592", "M1 24L10 14L22 26L12 35Z", 2],
    ["#b9d4cc", "M3 24L10 16L14 20L6 27Z"],
    ["#edf4dc", "M2 24L4 22L14 32L12 34Z"],
    socket,
  ],
  eggs: basket(
    ["#f8b06b", "M11 19C7 5 23 5 21 20Z", 1.4],
    ["#fff2ca", "M5 19C3 7 16 7 15 21ZM17 20C16 6 30 9 28 20Z", 1.5],
  ),
  fruit: basket(
    ["#77b541", "M16 15Q9 13 12 7Q18 8 18 12Q20 6 25 8Q25 14 16 15Z", 1.2],
    ["#f25432", "M6 19Q4 9 13 12Q21 10 19 21Z", 1.5],
    ["#ffba2c", "M17 21C15 8 31 8 29 19Z", 1.5],
  ),
  truffle: basket(
    ["#573226", "M6 18L8 12L13 10L19 14L22 11L27 13L30 19L16 22Z", 1.5],
    ["#ae795c", "M9 16L10 13L14 12L15 14ZM20 16L24 13L26 15L22 17Z"],
  ),
  milk: [
    [
      "#91b0bd",
      "M5 14C5-2 31-2 31 14H28C27 3 9 3 8 14ZM4 14L8 31Q18 36 28 31L32 14Z",
      2,
    ],
    ["#496c80", "M21 17L30 15L27 30L21 32Z"],
    ["#e8fffb", "M8 17L12 18L14 31L11 30Z"],
    ["#bde6ec", "M3 14C3 7 33 7 33 14C33 21 3 21 3 14Z", 1.8],
    ["#fffbe7", "M6 15Q11 10 17 13Q26 10 30 15Q17 19 6 15Z"],
    ["#ffac42", "M12 2Q18 0 24 2V6H12Z", 1.6],
  ],
  wool: [
    [
      "#eabf90",
      "M3 19C0 1 28-3 30 16Q30 25 22 29Q25 32 33 27Q36 29 34 31Q26 36 18 31Q4 32 3 19Z",
      2,
    ],
    [
      "#fff6d6",
      "M5 15Q7 2 20 5L25 8Q9 8 6 22ZM8 25Q10 10 25 10Q13 15 11 27ZM14 28Q23 26 28 16Q28 26 14 28Z",
    ],
    ["#fff6d6", "M12 22Q22 19 25 11L28 14Q24 24 12 26Z", 1.1],
  ],
  freight: [
    ["#f4a434", "M2 11L29 3L31 9Q26 13 33 15L35 22L7 31L5 24Q11 20 3 18Z", 2],
    ["#fff0ad", "M5 12L21 7L25 22L10 27Z"],
    [
      "#9d5429",
      "M23 7L25 6L26 10L24 11ZM25 13L27 12L28 16L26 17ZM27 19L29 18L30 22L28 23Z",
    ],
    [
      "#bd5332",
      "M9 15L13 14Q13 22 17 20Q20 19 16 13L20 12C29 25 11 31 9 15Z",
      1,
    ],
  ],
};

export function itemSvg(item: Item) {
  return art[item]
    .map(
      ([color, d, width]) =>
        `<path fill="${color}" d="${d}" stroke="${width ? ink : "none"}" stroke-width="${width ?? 0}"/>`,
    )
    .join("");
}

export function drawWorkItem(
  ctx: CanvasRenderingContext2D,
  action: WorkAction,
  reach: number,
) {
  if (!Object.hasOwn(art, action)) return;
  ctx.save();
  if (action === "harvest") {
    ctx.rotate(2.12 + 1.26 * reach);
    ctx.scale(0.8, 0.8);
    ctx.translate(-28, -28);
  } else if (action === "till" || action === "clear") {
    ctx.rotate(-2.62 + 1.24 * reach);
    ctx.scale(0.78, 0.78);
    ctx.translate(-27, -9);
  } else {
    ctx.scale(0.56, 0.56);
    ctx.translate(-18, action === "freight" || action === "wool" ? -16 : -4);
  }
  for (const [color, d, width] of art[action as Item]) {
    shape(ctx, d, color);
    if (width) line(ctx, d, ink, width);
  }
  ctx.restore();
}
