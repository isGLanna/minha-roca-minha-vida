import { season } from "../../engine/seasons.js";

// Coordenadas projetadas relativas ao poço da cachoeira.
type Context = CanvasRenderingContext2D;
type Point = readonly [number, number];

function paint(c: Context, color: string | CanvasGradient, shape: string) {
  c.fillStyle = color;
  c.fill(new Path2D(shape));
}

function stroke(
  c: Context,
  color: string,
  width: number,
  shape: Path2D | string,
) {
  c.strokeStyle = color;
  c.lineWidth = width;
  c.stroke(typeof shape === "string" ? new Path2D(shape) : shape);
}

function ellipse(
  c: Context,
  color: string,
  x: number,
  y: number,
  rx: number,
  ry: number,
) {
  c.fillStyle = color;
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  c.fill();
}

function rock(c: Context, x: number, y: number, scale: number) {
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  ellipse(c, "#294c454d", 4, 0, 26, 7);
  paint(c, "#4c6260", "M-22-3L-17-19 -2-26 16-20 22-4 12 2 -9 3Z");
  paint(c, "#79847a", "M-22-3L-17-19 3-14 -2 1 -11 1Z");
  paint(c, "#adb09a", "M-17-19L-2-26 14-20 3-13 -8-14Z");
  paint(c, "#c9c7a9", "M-17-19L-2-26 8-22 -4-22 -11-17Z");
  if (season() === "winter") {
    paint(
      c,
      "#add3ed",
      "M-20-19Q-3-37 16-22L19-14Q15-13 11-16Q7-17 5-9Q-1-6-4-14L-19-15Z",
    );
    paint(
      c,
      "#fff",
      "M-21-19Q-15-27-9-26Q-6-31 9-27L18-21Q16-17 10-18Q5-18 4-14Q2-11-2-15Q-6-18-16-17Z",
    );
  }
  c.restore();
}

function reeds(c: Context, x: number, y: number, size: number) {
  const winter = season() === "winter";
  const autumn = season() === "autumn";
  c.save();
  c.translate(x, y);
  c.scale(size, size);
  ellipse(c, "#3a634e59", 1, 0, 19, 5);
  paint(
    c,
    winter ? "#4d6a78" : autumn ? "#9f5327" : "#3e7245",
    "M-9 0Q-11-14-21-17Q-8-17-4-6L-5-24 2-7Q8-23 19-21Q10-16 7 0Z",
  );
  paint(
    c,
    winter ? "#a2cdda" : autumn ? "#f0ae32" : "#88ad38",
    "M-6 1Q-9-8-15-9Q-3-8 0-4Q1-18 8-24L4-4Q11-15 19-11Q12-9 9 0Z",
  );
  stroke(
    c,
    winter || autumn ? "#8f613b" : "#537132",
    2,
    "M-3 0L-10-26 M4-1L8-33",
  );
  stroke(c, "#8c4b25", 4, "M-10-26L-12-32 M8-33L9-40");
  if (winter) {
    ellipse(c, "#eafaff", 1, -1, 16, 4);
    ellipse(c, "#ffffff", -12, -32, 3, 2);
    ellipse(c, "#ffffff", 9, -40, 3, 2);
  } else if (season() === "spring") {
    for (const [fx, fy] of [
      [-7, -10],
      [10, -14],
      [3, -6],
    ]) {
      ellipse(c, "#f681b8", fx, fy, 5, 3);
      ellipse(c, "#ffcee3", fx - 1, fy - 2, 3.5, 3);
      ellipse(c, "#ffdc51", fx - 1, fy, 2, 1.5);
    }
  }
  c.restore();
}

function waterfall(c: Context) {
  const winter = season() === "winter";
  const autumn = season() === "autumn";
  ellipse(c, "#476f4c73", 3, -12, 125, 41);
  paint(
    c,
    winter ? "#37749d" : "#208da4",
    "M-104 0Q-110-35 2-38Q101-42 92 7Q88 41 4 44Q-58 71-115 70Z",
  );
  paint(
    c,
    winter ? "#5da6d6" : "#44bbbe",
    "M-125 21Q-102 19-86-12Q-34-53 62-29Q139 32-10 40Q-77 69-125 70Z",
  );
  paint(
    c,
    winter ? "#84c9eb" : "#68cdca",
    "M-144 36Q-85 28-47 8L-3 12Q-66 53-144 62Z",
  );
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, side === 1 ? 1 : 1.08);
    paint(c, "#495d54", "M30-89L68-96 96-78 98-46 110-19 84 1 34-10Z");
    paint(c, "#7a8069", "M51-73L88-82 71-66 78-27 53-11Z");
    paint(
      c,
      winter ? "#749db6" : autumn ? "#a65522" : "#417842",
      "M29-83L44-103 83-99 109-86 99-75 90-76 78-64 70-70 53-64 47-75Z",
    );
    paint(
      c,
      winter ? "#c8eafb" : autumn ? "#e98927" : "#88b547",
      "M34-87L44-103 83-99 109-86 90-82 67-74 46-80Z",
    );
    paint(
      c,
      winter ? "#fff" : autumn ? "#ffd165" : "#b3cc61",
      "M44-97L74-99 96-91 71-92 56-85Z",
    );
    if (winter) {
      paint(c, "#defaff", "M48-83L54-50L59-83L66-64L71-84L76-53L81-78L96-85Z");
      paint(
        c,
        "#fff",
        "M36-89Q39-106 51-107L80-103Q104-101 110-87L98-82Q91-89 79-80Q71-83 61-79Q56-86 45-82Z",
      );
    }
    rock(c, 98, -38, 1.08);
    rock(c, 72, -19, 1.5);
    rock(c, 105, -9, side === 1 ? 1 : 0.69);
    rock(c, 81, 3, 0.66);
    reeds(c, 104, -36, side === 1 ? 0.85 : 0.56);
    c.restore();
  }
  const chute = c.createLinearGradient(0, -88, 0, 3);
  chute.addColorStop(0, "#c6ffef");
  chute.addColorStop(0.23, winter ? "#b2e9ff" : "#5ad8e4");
  chute.addColorStop(0.74, winter ? "#5796d5" : "#299fc7");
  chute.addColorStop(1, "#98ebef");
  paint(
    c,
    chute,
    "M-49-3Q-41-37-44-78Q-42-96-23-90Q-5-94 9-88Q34-94 44-80Q40-40 53-2Q4 26-49-3Z",
  );
  paint(
    c,
    "#e2ffffb5",
    "M-49-5Q-40-59-44-77Q-38-86-34-86Q-35-40-42-9ZM-11-9Q-4-48-12-89L-6-89Q2-63-5-11ZM34-87Q36-38 44-5L50-5Q41-51 42-81Z",
  );
  stroke(c, "#f1fffa", 3.5, "M-43-80Q-39-92-23-87Q-4-91 8-85Q30-91 42-80");
  ellipse(c, "#8af0eb", 0, 4, 71, 20);
  for (let i = 0; i < 16; i++) {
    const x = -57 + i * 7.5,
      y = 3 - 5 * Math.cos(i * 2.5),
      size = 9 + 4 * Math.sin(i * 2.1);
    ellipse(c, "#bdfff7", x, y, size + 3, size);
    ellipse(c, "#effffb", x - 1, y - 4, size, 0.72 * size);
  }
  rock(c, 68, 18, 0.67);
  reeds(c, 89, 16, 0.8);
  reeds(c, -111, -4, 1);
}

function bridge(c: Context) {
  const winter = season() === "winter";
  c.save();
  c.translate(-259, 87);
  paint(c, "#153e3e5e", "M-110-11L-62-32 114 42 70 64Z");
  // O arco do tabuleiro é compartilhado pelas tábuas, vigas e corrimões.
  const point = (t: number, side: number): Point => [
    85 * t + 24 * side,
    38 * t - 12 * side - 15 * (1 - t * t),
  ];
  const beam = (side: number, height: number, width: number, color: string) => {
    const [x, y] = point(-1, side),
      [endX, endY] = point(1, side);
    stroke(
      c,
      color,
      width,
      `M${x} ${y - height}Q${24 * side} ${-30 - 12 * side - height} ${endX} ${endY - height}`,
    );
  };
  const rail = (side: number) => {
    beam(side, 19, 6, "#68391f");
    beam(side, 21, 3, "#ecae5d");
    if (winter) beam(side, 23, 4, "#f7fdff");
    for (const t of [-1, -0.5, 0, 0.5, 1]) {
      const [x, y] = point(t, side);
      c.fillStyle = "#69402a";
      c.fillRect(x - 4, y - 29, 8, 38);
      c.fillStyle = "#b46d37";
      c.fillRect(x - 4, y - 29, 4, 36);
      ellipse(c, "#64391c", x, y - 29, 5.8, 3.5);
      ellipse(c, "#f1c77d", x, y - 30, 4.8, 2.4);
      if (winter) {
        ellipse(c, "#a6cee6", x, y - 30, 6.9, 3.8);
        ellipse(c, "#fff", x - 0.4, y - 32, 6.5, 3.6);
      }
    }
  };
  rail(1);
  beam(-1, -5, 11, "#69381e");
  beam(-1, -3, 5, "#9d572a");
  for (let i = 0; i < 13; i++) {
    const t = (2 * i) / 13 - 1;
    const [x, y] = point(t, -1);
    const [x2, y2] = point(t + 2 / 13, -1);
    const board = new Path2D(`M${x} ${y}l48-24L${x2 + 48} ${y2 - 24}l-48 24Z`);
    c.fillStyle = ["#d58c40", "#e5a34e", "#ce7937"][i % 3];
    c.fill(board);
    stroke(c, "#834826", 1.6, board);
    stroke(c, "#fbd18a", 1.8, `M${x + 3} ${y}l43-21.5`);
    ellipse(c, "#804323", x + 14, y - 3 + (y2 - y) / 2, 1.6, 1.1);
    if (winter) {
      c.fillStyle = "#e3f7ffaf";
      c.fill(board);
      stroke(
        c,
        "#fff",
        3,
        `M${x + 3} ${y}l${7 + (i % 5)} -4 M${x + 42} ${y - 20}l6 -3`,
      );
    }
  }
  rail(-1);
  c.restore();
}

// As curvas também orientam os seixos e os reflexos. Os pontos ficam
// no mundo e não mudam quando a câmera amplia ou arrasta o terreno.
const bends = [
  [-20, -420, -14, -205, 142, -178, 0, -77],
  [0, 0, -95, 61, -139, 30, -259, 87],
  [-259, 87, -379, 144, -460, 132, -564, 215],
  [-564, 215, -668, 298, -765, 205, -986, 284],
  [-986, 284, -1286, 339, -1586, 394, -1886, 449],
] as const;

function lily(c: Context, x: number, y: number, flower: boolean) {
  c.save();
  c.translate(x, y);
  ellipse(c, "#124d6666", 1, 3, 12, 5);
  paint(c, "#31764e", "M0 0L10-3C2-10-15-5-11 1S7 8 11 0Z");
  paint(c, "#94d444", "M0-1L8-4C1-9-12-5-10 0S7 5 10 0Z");
  stroke(c, "#c5f077", 1.3, "M-7-3Q-5-5 0-5");
  if (flower) {
    paint(c, "#cd427b", "M-1 1Q-8 1-9-6L-4-4Q-4-9-1-11L3-5L7-7Q7 1-1 1");
    paint(c, "#ffbddf", "M-1 0L-7-6L-3-4L-1-10L1-4L6-6Q4-1-1 0");
    ellipse(c, "#ffe375", -1, -2, 2.4, 1.4);
  }
  c.restore();
}

function streamDetails(c: Context, winter: boolean) {
  const shore = winter ? "#e9fcff" : "#fce19b";
  for (const [b, [x0, y0, x1, y1, x2, y2, x3, y3]] of bends.entries()) {
    const n = b === 4 ? 48 : 19;
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n,
        u = 1 - t;
      const x =
        u ** 3 * x0 + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t ** 3 * x3;
      const y =
        u ** 3 * y0 + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t ** 3 * y3;
      const a = Math.atan2(
        u * u * (y1 - y0) + 2 * u * t * (y2 - y1) + t * t * (y3 - y2),
        u * u * (x1 - x0) + 2 * u * t * (x2 - x1) + t * t * (x3 - x2),
      );
      const j = i + 31 * b,
        side = j % 2 ? 1 : -1;
      c.save();
      c.translate(x, y);
      c.rotate(a);
      const offset = 18 * Math.sin(j * 4.7);
      c.translate(0, offset);
      c.scale(0.6 + 0.5 * Math.cos(j * 1.3) ** 2, 1);
      stroke(c, j % 3 ? "#d6fff592" : "#127d9d77", 1.7, "M-12 0Q-6-2 0 0T14 0");
      if (j % 4 === 0) stroke(c, "#ffffffad", 1.4, "M-3 4Q2 3 5 4M9 4h2");
      c.restore();
      for (const bank of [-1, 1]) {
        c.save();
        c.translate(x, y);
        c.rotate(a);
        c.scale(1, bank);
        const depth = 31 + Math.sin(j * 2.1 + bank) * 2;
        ellipse(c, "#11486340", 0, depth, 12, 3.6);
        ellipse(c, "#acfff463", 2, depth - 3, 8, 1.4);
        ellipse(c, shore, 0, 39, 10, 2.3);
        if (bank === side) {
          for (let k = 0; k < 4; k++) {
            const px = k * 4 - 8,
              py = 33 + 6 * Math.cos(j * 4 + k * 1.4),
              r = 1.9 + 1.5 * Math.sin(k * 2 + j);
            ellipse(
              c,
              py < 33 ? "#235e76a1" : "#6e573fcc",
              px,
              py,
              r + 1,
              r * 0.7,
            );
            ellipse(
              c,
              py < 33 ? "#9cd7dca3" : shore,
              px - 0.6,
              py - 0.8,
              r,
              r * 0.46,
            );
          }
        }
        c.restore();
      }
      if (j % 5 === 1) {
        const dx = x - 45 * side * Math.sin(a),
          dy = y + 45 * side * Math.cos(a);
        if (j % 3) rock(c, dx, dy, 0.34 + (j % 4) * 0.105);
        else reeds(c, dx, dy, 0.57 + (j % 4) * 0.08);
      }
    }
  }
}

const pads: Point[] = [
  [-135, 34],
  [-355, 132],
  [-503, 161],
  [-628, 226],
  [-796, 259],
  [80, -185],
];
function waterLilies(c: Context) {
  for (const [x, y] of pads) {
    lily(c, x, y, true);
    lily(c, x - 16, y + 6, false);
  }
}

export function drawCreek(c: Context) {
  const winter = season() === "winter",
    autumn = season() === "autumn";
  c.lineCap = "round";
  c.lineJoin = "round";
  const course = new Path2D(
    "M-320-12000 L-20-420 " +
      bends
        .map(
          ([x, y, ...points], i) =>
            `${i === 1 ? `M${x} ${y} ` : ""}C${points.join(" ")}`,
        )
        .join(" ") +
      " L-12000 2300",
  );
  for (const [color, width] of [
    [winter ? "#bce1f9" : autumn ? "#ae6e37" : "#7b9a58", 96],
    [winter ? "#f3fdff" : autumn ? "#d89047" : "#b1bc65", 90],
    [winter ? "#fff" : "#e1c077", 82],
    [winter ? "#8abddf" : "#ad8557", 74],
    [winter ? "#37749d" : "#237d90", 68],
    [winter ? "#438cb5" : "#319eae", 61],
    [winter ? "#5da6d6" : "#44bbbe", 51],
    [winter ? "#84c9eb" : "#68cdca", 26],
  ] as const)
    stroke(c, color, width, course);
  streamDetails(c, winter);
  waterfall(c);
  if (!winter) waterLilies(c);
  stroke(
    c,
    "#e4fffcaa",
    1.7,
    "M-75 13Q-60 28-12 25M22 23Q43 24 58 16M-49 30Q-30 35-17 32",
  );
  stroke(
    c,
    "#dafef6aa",
    1.6,
    "M-32-77Q-26-48-32-17M13-82Q20-66 16-41M25-44L29-17",
  );
  for (let j = 0; j < 14; j++) {
    ellipse(
      c,
      "#eeffffb3",
      j * 8 - 53,
      18 + Math.sin(j * 8) * 4,
      1.2 + (j % 3),
      1.1,
    );
  }
  if (winter) {
    for (const [x, y] of [
      [-113, 72],
      [-217, 57],
      [-321, 80],
      [-428, 161],
      [-479, 141],
      [-559, 187],
      [-599, 255],
    ]) {
      c.save();
      c.translate(x, y);
      paint(c, "#bbdef6", "M-26 5L-16-5L8-10L28-7L19 3L-6 9Z");
      paint(c, "#f6ffff", "M-26 2L-14-6L9-12L28-8L14-1L-6 5Z");
      stroke(c, "#92c4ec", 1.2, "M-9-7L-4-4L1-6L8-4");
      c.restore();
    }
  }
  for (const [x, y, size] of [
    [-155, 91, 0.83],
    [-185, 99, 0.48],
    [-373, 67, 0.8],
    [-396, 71, 0.48],
    [-388, 157, 0.82],
    [-488, 202, 0.58],
  ]) {
    rock(c, x, y, size);
  }
  reeds(c, -178, 93, 0.72);
  reeds(c, -405, 74, 0.9);
  reeds(c, -363, 163, 1.1);
  reeds(c, -470, 200, 0.8);
  bridge(c);
}

// As partículas usam o relógio da cena. Não há temporizadores nem estado por partícula.
export function drawCurrent(c: Context, ms: number) {
  const current = season();
  if (current === "winter") ms *= 0.68;
  c.lineCap = "round";
  c.strokeStyle = "#edffffbf";
  c.lineWidth = 2.6;
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const fraction = (ms / 630 + i * 0.37) % 1;
    const x = (i - 4.5) * 7.8,
      y = -82 + fraction * 77;
    c.moveTo(x, y);
    c.lineTo(x, Math.min(-3, y + 5 + (i % 3) * 6));
  }
  c.stroke();
  for (let i = 0; i < 13; i++) {
    const t = (ms / 790 + i * 0.39) % 1;
    const x = (i - 6) * 8 * (1 + t * 0.45);
    ellipse(
      c,
      "#f4ffff",
      x,
      -4 - (45 + (i % 4) * 13) * t * (1 - t),
      2.8 - t,
      2.9 - t,
    );
  }
  // Correntezas só nos trechos abertos, longe da ponte e das margens.
  c.clip(openWater);
  if (current !== "winter") c.clip(aroundLilies, "evenodd");
  for (let i = 0; i < 3; i++) {
    const t = (ms / 9400 + i * 0.07) % 1;
    const x = -462 + 128 * t,
      y = 149 - 39 * t + i * 6 + 3 * Math.sin(t * 14 + i);
    c.globalAlpha = 0.58 * Math.sin(t * Math.PI);
    c.save();
    c.translate(x, y);
    c.rotate(-0.3);
    ellipse(c, "#16677b", 0, 0, 6, 2.3);
    c.translate(-5, Math.sin(ms / 95 + i) * 1.1);
    c.fillStyle = "#16677b";
    c.fill(tail);
    c.restore();
  }
  c.lineWidth = 2.2;
  for (const [i, [x, y]] of ripples.entries()) {
    const t = (ms / 1830 + i * 0.39) % 1;
    c.globalAlpha = Math.sin(t * Math.PI);
    c.beginPath();
    c.ellipse(x - 32 * t, y + 10 * t, 7 + 10 * t, 2 + 3 * t, -0.12, 0.25, 2.9);
    c.stroke();
  }
  if (current === "autumn" || current === "spring") {
    for (let i = 0; i < 7; i++) {
      const t = (ms / 7100 + i * 0.73) % 1;
      const x = (i % 2 ? -71 : -337) - t * 132;
      const y = (i % 2 ? 26 : 105) + t * 40 + 8 * Math.sin(i * 16 + t * 9);
      c.globalAlpha = Math.sin(t * Math.PI);
      c.save();
      c.translate(x, y);
      c.rotate(Math.sin(t * 7 + i) * 0.5);
      ellipse(c, "#14526360", 0, 1.5, 6, 2.5);
      ellipse(c, current === "autumn" ? "#f58c30" : "#ffb7d2", 0, 0, 5, 2.2);
      ellipse(
        c,
        current === "autumn" ? "#ffde5c" : "#fff3f8",
        -1,
        -0.6,
        3.5,
        1,
      );
      c.restore();
    }
  }
}

const aroundLilies = new Path2D();
aroundLilies.rect(-560, 0, 640, 220);
for (const [x, y] of pads) {
  aroundLilies.moveTo(x + 14, y);
  aroundLilies.ellipse(x - 8, y, 22, 12, -0.22, 0, Math.PI * 2);
  aroundLilies.closePath();
}
const tail = new Path2D("M0 0L-5-2.6L-4 0L-5 2.6Z");
const openWater = new Path2D(
  "M-188 42Q-106 15-51 8H58L64 30Q-10 45-185 80Z M-305 103Q-442 118-550 186L-526 210Q-450 165-314 135Z",
);

const ripples = [
  [51, 14],
  [3, 20],
  [-44, 15],
  [-65, 39],
  [-109, 24],
  [-123, 53],
  [-159, 43],
  [-139, 61],
  [-315, 111],
  [-352, 98],
  [-388, 113],
  [-408, 140],
  [-460, 141],
  [-502, 181],
];
