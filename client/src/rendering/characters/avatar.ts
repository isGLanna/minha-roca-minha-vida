import type { Avatar } from "../../entities/model.ts";
import { context2D } from "../canvas.ts";
import { line, oval, path, shape } from "../environment/shapes.ts";
// Retrato original em camadas. A área lógica é de 96 × 96 unidades.
export const avatarPalettes: Record<
  "pele" | "roupa",
  Record<string, string>
> = {
  pele: {
    porcelana: "#ffdfc7",
    clara: "#dba37a",
    mel: "#c78954",
    media: "#ac6945",
    escura: "#6d402d",
    cafe: "#47291d",
    branca: "#ffffff",
    preta: "#191721",
    azul: "#53b8f8",
    rosa: "#ff91c4",
    vermelha: "#ec5144",
    verde: "#72cf5a",
  },
  roupa: { verde: "#42765a", azul: "#3f6d8b", terracota: "#a9543d" },
};
const outline = "#432b28";

export function avatarColor(part: "pele" | "roupa", value?: string) {
  const palette = avatarPalettes[part];
  if (value && Object.hasOwn(palette, value)) return palette[value];
  if (value && /^#[\da-f]{6}$/i.test(value)) return value;
  return part === "pele" ? palette.media : palette.verde;
}

export function rgbChannels(hex: string) {
  const rgb = Number.parseInt(hex.slice(1), 16);
  return [rgb >> 16, (rgb >> 8) & 255, rgb & 255];
}

export function faceInk(skin: string) {
  const [red, green, blue] = rgbChannels(skin);
  return red * 299 + green * 587 + blue * 114 < 115000 ? "#ffe5bd" : "#392021";
}

const haircuts = {
  masculino: [
    [
      "M25 46 Q21 42 23 34 Q19 31 23 26 Q20 20 27 20 Q27 13 34 15 Q38 8 45 13 Q51 8 57 13 Q63 9 67 16 Q76 15 75 23 Q81 29 75 35 Q76 43 70 46 L67 35 Q62 32 61 28 Q54 31 49 26 Q41 32 38 28 Q33 35 29 33 L29 44 Z",
      "#49392d",
    ],
    [
      "M24 47Q16 27 28 23Q21 11 39 14Q55 17 65 6Q79 11 70 25Q79 32 69 46L65 30Q51 40 32 31L28 46Z",
      "#b45124",
    ],
    [
      "M24 45Q17 12 45 13Q78 10 70 47L65 35L58 31Q45 40 29 37L27 46Z",
      "#292535",
    ],
    [
      "M23 48Q11 46 16 36Q7 28 18 22Q17 10 29 12Q34 1 44 8Q55 0 62 10Q75 5 76 19Q89 24 80 35Q84 48 69 48L65 37Q58 40 53 35Q47 40 40 35Q32 41 27 36Z",
      "#432523",
    ],
  ],
  feminino: [
    [
      "M21 48Q13 22 32 14Q45 8 49 15Q72 6 75 36L71 49Q63 38 49 27Q44 36 27 40Z",
      "#754024",
    ],
    [
      "M17 62Q12 14 42 12Q82 7 78 62L65 63L66 37L55 38L52 30L51 38H29L30 62Z",
      "#362639",
    ],
    [
      "M23 61Q10 60 16 44Q10 20 32 14Q70 0 79 34Q86 50 73 65L66 54L67 37Q52 36 44 27Q42 37 28 43Z",
      "#b74a21",
    ],
    [
      "M24 48Q14 26 34 17C24-1 69-3 60 17Q81 23 70 49L64 37Q50 34 44 24Q41 36 29 39Z",
      "#80472e",
    ],
  ],
} as const;
export function hairStyle(avatar: Partial<Avatar>): readonly [string, string] {
  const styles =
    avatar?.sexo === "feminino" ? haircuts.feminino : haircuts.masculino;
  return styles[Number(avatar?.cabelo) - 1] ?? styles[0];
}

type Brush = CanvasRenderingContext2D;
export type View = "front" | "angled" | "profile" | "back";
function paint(c: Brush, d: string, color: string, width = 1.65) {
  shape(c, d, color);
  if (width) line(c, d, outline, width);
}
function shade(c: Brush, d: string, x: number, y: number, r: number) {
  const light = c.createRadialGradient(x, y, 0, x, y, r);
  light.addColorStop(0, "#ffebbc40");
  light.addColorStop(0.54, "#ffbc8400");
  light.addColorStop(1, "#51172d64");
  shape(c, d, light);
}

function eye(
  c: Brush,
  x: number,
  face: string,
  right: boolean,
  ink: string,
  blink: boolean,
  fine: boolean,
) {
  c.save();
  c.translate(x, 46);
  if (right) c.scale(-1, 1);
  line(
    c,
    fine ? "M-5.8-6Q-2.5-9.2 3.5-6.7" : "M-6-6Q-2-9 4-6",
    ink,
    fine ? 1.25 : 2,
  );
  if (blink || face === "alegre" || (face === "piscada" && right)) {
    line(c, "M-5 1Q0-4 4 1", ink, 2);
  } else {
    shape(c, "M-5.4 0C-5-6.4 4-6.4 5.4 0Q1 8-5.4 0Z", "#fff8ea");
    oval(c, 0, 0, 3.85, 4.55, 0, "#4e2419");
    oval(c, 0, -0.4, 2.75, 3.6, 0, "#211c24");
    oval(c, right ? 1 : -1, -1.7, 1.28, 1.28, 0, "white");
    line(c, "M-5.6 0Q-1-6 5-.4", "#382322", 1.55);
    if (fine) shape(c, "M-4.3.4Q-6.2-.6-7.2-3.2Q-5.5-2-2.4-2.6Z", "#382322");
  }
  if (face === "oculos") {
    paint(c, "M-8-4Q-6-6 7-4Q9 6 0 6Q-7 6-8-4Z", "#a0e6ff39", 1.9);
    line(c, "M-5-2L-4 1", "#fffc", 1.4);
  }
  oval(c, -2, 7, 5, 2.5, 0, "#e55b484b");
  for (const i of [-4, -1, 2])
    oval(c, i, 7 + (i === -1 ? -1 : 0), 0.64, 0.63, 0, "#77382296");
  c.restore();
}

function hat(c: Brush, kind: string, back: boolean) {
  if (kind === "palha") {
    const crown = "M17 32L23 12Q26 4 37 6Q48 10 60 5Q72 3 75 15L80 31Z";
    paint(c, crown, "#eda544");
    shade(c, crown, 32, 12, 43);
    shape(c, "M24 19L27 10Q35 7 43 12Q30 11 32 20Z", "#ffe384");
    line(c, "M28 13L30 14M36 17L39 18M58 12L63 11M65 16L69 15", "#ac642b", 1.2);
    paint(c, "M20 20Q49 26 77 19L79 29Q49 37 18 29Z", "#ae372a", 1.2);
    line(c, "M24 23Q40 27 53 25", "#ff8850", 1.4);
    const brim = back
      ? "M4 30Q44 23 92 30Q79 44 48 41Q15 43 4 30Z"
      : "M4 30C9 25 21 29 29 28Q53 31 71 26Q101 20 90 31C79 40 14 41 4 30Z";
    paint(c, brim, "#f8c25c", 2);
    line(c, "M11 30Q34 35 55 32", "#fff1a1", 1.9);
    if (!back) {
      paint(c, "M63 26Q66 16 78 14Q77 24 63 26Z", "#74a73e", 1.3);
      line(c, "M64 25L73 19", "#c9df73", 1.1);
    }
  } else if (kind === "pano") {
    paint(c, "M25 30Q6 24 11 42L19 37L15 52Q32 46 25 30Z", "#b7352c");
    const cloth = "M20 35C17 3 66-7 76 27L77 37Q51 25 20 35Z";
    paint(c, cloth, "#de4638");
    shade(c, cloth, 35, 14, 40);
    line(c, "M24 29Q45 19 71 29", "#ff9269", 2);
    for (const [x, y] of [
      [32, 20],
      [43, 12],
      [53, 19],
      [63, 15],
      [22, 36],
    ])
      oval(c, x, y, 1.7, 1.7, 0, "#fff0c6");
  }
}

// Cada contorno encontra as mesmas âncoras de cabelo, orelhas e pescoço.
function contour(a: Partial<Avatar>, profile: boolean, fine: boolean) {
  if (a.formato === "redondo") {
    if (profile)
      return fine
        ? "M25 43Q21 15 49 17Q72 19 70 44L75 51L70 54Q72 70 53 69Q32 66 25 43Z"
        : "M24 43Q21 15 49 17Q74 19 71 43L77 51L72 54Q74 72 51 70Q31 66 24 43Z";
    return fine
      ? "M24 39C24 7 72 7 72 39L72 51C72 76 24 76 24 51Z"
      : "M23 39C23 7 73 7 73 39L74 51C75 78 21 78 22 51Z";
  }
  if (a.formato === "marcado") {
    if (profile)
      return fine
        ? "M26 44Q23 16 48 17Q74 18 69 43L75 51L69 54C68 62 68 69 58 69Q46 69 36 58Z"
        : "M24 44Q22 14 48 17Q73 18 71 43L78 53L71 55L71 66Q70 72 65 72L44 69L32 57Z";
    return fine
      ? "M23 38C24 9 72 9 73 38L70 51C69 56 62 63 56 67Q48 72 40 67C34 63 27 56 26 51Z"
      : "M23 39C23 7 73 7 73 39L71 59Q71 65 59 71L37 71Q25 65 25 59Z";
  }
  return fine
    ? profile
      ? "M26 43Q24 17 48 17Q72 19 69 44L73.8 51Q74 53 69 54L68 60Q66 70 55 69L39 60Z"
      : "M25 38C25 8 71 8 71 39L68.5 51C67 60 54 71 48 71C42 71 29 60 27.5 51Z"
    : profile
      ? "M25 43Q23 17 48 17Q73 19 70 44L76 52Q76 54 70 55L69 61Q67 72 53 69L35 61Z"
      : "M24 38C24 7 72 7 72 39L70 53C68 65 56 71 48 71C37 71 27 63 26 53Z";
}

// A nuca e a costeleta ficam do lado da orelha visível.
const sideHair = {
  masculino: [
    "M24 50Q17 47 19 39Q13 34 19 28Q15 20 23 19Q24 11 32 14Q37 6 45 12Q53 6 58 13Q69 10 70 18Q80 17 75 27Q71 33 62 26Q57 32 51 28Q48 36 39 35L35 47L31 41Q23 37 24 50Z",
    "M21 51Q12 30 24 23Q18 12 39 14Q56 17 69 6Q81 20 67 28Q56 35 41 32L34 46Q28 36 22 45Z",
    "M22 52Q9 12 46 12Q70 10 74 30Q62 35 51 30L39 37L35 47Q25 34 22 52Z",
    "M23 54Q11 54 14 43Q3 37 14 27Q9 15 23 15Q28 2 41 8Q53 0 62 11Q78 6 77 21Q86 38 65 33Q57 40 50 33Q44 41 38 37L34 46Q26 36 23 54Z",
  ],
  feminino: [
    "M23 53Q4 22 36 13Q48 8 58 14Q73 13 74 31Q60 32 52 23Q46 36 35 41Q25 36 23 53Z",
    "M13 64Q5 13 41 12Q73 8 75 36L63 35L58 28L56 36L39 36L34 61Z",
    "M19 63Q7 63 12 45Q5 18 35 12Q67 4 74 30Q61 35 51 25Q46 38 36 39Q40 60 31 65Z",
    "M21 54Q11 35 24 21C4 7 38 -4 47 13Q72 11 74 31Q58 30 50 22Q45 36 35 40Q27 36 21 54Z",
  ],
};
function drawHead(c: Brush, a: Partial<Avatar>, view: View, blink: boolean) {
  const skin = avatarColor("pele", a.pele),
    [frontHair, hair] = hairStyle(a);
  const back = view === "back",
    profile = view === "profile",
    kind = a.chapeu ?? "palha";
  const styles = sideHair[a.sexo === "feminino" ? "feminino" : "masculino"];
  const fringe = profile
    ? (styles[Number(a.cabelo) - 1] ?? styles[0])
    : frontHair;
  const dx = profile ? 14 : view === "angled" ? 6 : 0;
  const ink = faceInk(skin);
  c.lineCap = c.lineJoin = "round";
  if (kind === "palha") oval(c, 48, 32, 43, 9, 0, "#96502a");
  const fine = a.sexo === "feminino" && !back;
  const face = contour(a, profile, fine);
  paint(c, face, back ? hair : skin, 2);
  shade(c, face, 40, 44, 33);
  for (const x of dx ? [27] : [26, 70]) {
    c.save();
    c.translate(x, 48);
    if (x > 48) c.scale(-1, 1);
    paint(c, "M1-4C-7-11-10 6 1 7", skin);
    line(c, "M-4-1Q-1-3-2 3", "#943f335c", 1.7);
    c.restore();
  }
  if (!back) {
    c.save();
    c.clip(path(face));
    shape(c, "M19 13H77V45Q51 35 21 43Z", "#6e32272c");
    c.restore();
    if (!profile) eye(c, 38 + dx, a.rosto ?? "", false, ink, blink, fine);
    eye(c, profile ? 63 : 58 + dx, a.rosto ?? "", true, ink, blink, fine);
    if (a.rosto === "oculos" && !profile)
      line(c, dx ? "M50 45Q54 43 58 45" : "M44 45Q48 43 52 45", outline, 1.65);
    c.save();
    c.translate(48 + dx, 54);
    if (profile) c.scale(0.65, 1);
    if (fine) c.scale(0.86, 0.92);
    if (!profile) {
      shape(c, "M0-7L-3 1Q1 5 4 0Z", "#9a453447");
      line(c, "M-1-2L-2 1Q0 3 2 1", ink, 1.15);
    }
    if (a.rosto === "alegre") {
      paint(c, "M-7 4Q0 7 7 4C4 14-5 14-7 4Z", "#873736", 1);
      shape(c, "M-5 5Q0 7 5 5L4 7Q0 9-4 7Z", "white");
    } else {
      if (fine) shape(c, "M-5 5Q0 7 6 4.7Q.8 12-5 5Z", "#c45152");
      line(c, "M-6 5Q0 10 7 4", ink, fine ? 1.2 : 1.6);
      line(c, "M-2 9H2", "#ffe6cd87", 1);
    }
    c.restore();
  }
  c.save();
  if (view === "angled") c.transform(0.96, 0, -0.12, 1, 4, 0);
  if (kind !== "nenhum") c.clip(path("M4 34Q45 13 90 31V75H4Z"));
  paint(c, fringe, hair);
  shade(c, fringe, 37, 15, 39);
  if (back)
    paint(
      c,
      "M24 35Q48 13 72 35L70 53L64 63L58 61L54 65L45 62L40 65Q24 61 24 35Z",
      hair,
      0,
    );
  c.clip(path(fringe));
  line(
    c,
    "M24 29Q32 14 42 16M32 26Q41 16 49 18M52 17Q64 12 71 23",
    "#ffe6b33d",
    2.5,
  );
  c.restore();
}

function accessories(c: Brush, a: Partial<Avatar>, view: View, sway: number) {
  const back = view === "back";
  const angled = view === "angled" || view === "profile";
  const kind = a.chapeu ?? "palha";
  if (a.sexo === "feminino" && (a.cabelo ?? "1") === "1") {
    const [, hair] = hairStyle(a);
    for (const x of angled ? [25] : [25, 71]) {
      c.save();
      c.translate(x, 49);
      c.rotate(sway * (x === 25 ? 1 : 0.73));
      paint(
        c,
        "M-3 0Q-8 5-4 10Q-8 15-4 19Q-7 24 0 30Q5 24 3 19Q7 14 3 10Q7 4 3 0Z",
        hair,
      );
      line(c, "M-4 6L2 11M-4 14L2 19", "#ffc78a69", 2);
      paint(c, "M0 22L-7 20L-6 26L0 24L6 27L7 20Z", "#e34831", 1);
      c.restore();
    }
  }
  c.save();
  c.translate(48, 30);
  c.rotate(-sway * 0.29);
  c.translate(-48, -30);
  hat(c, kind, back);
  c.restore();
}

// A mesma pintura atende ao retrato e às direções do mapa. O limite evita acumular cores do seletor.
const heads = new Map<string, HTMLCanvasElement>();
function headImage(a: Partial<Avatar>, view: View, blink: boolean) {
  const key = [
    view,
    blink,
    a.pele,
    a.sexo,
    a.cabelo,
    a.chapeu,
    a.rosto,
    a.formato,
  ].join("/");
  let canvas = heads.get(key);
  if (!canvas) {
    canvas = document.createElement("canvas");
    canvas.width = 288;
    canvas.height = 240;
    const c = context2D(canvas);
    c.scale(3, 3);
    drawHead(c, a, view, blink);
    if (heads.size >= 16) heads.delete(heads.keys().next().value as string);
    heads.set(key, canvas);
  }
  return canvas;
}

export function drawHeadPose(
  c: Brush,
  a: Partial<Avatar>,
  view: View,
  blink = false,
  sway = 0,
) {
  c.drawImage(headImage(a, view, blink), 0, 0, 96, 80);
  accessories(c, a, view, sway);
}

export function drawAvatar(canvas: HTMLCanvasElement, a: Partial<Avatar> = {}) {
  if (!canvas.width || !canvas.height) return;
  const c = context2D(canvas),
    scale = Math.min(canvas.width, canvas.height) / 96;
  c.save();
  c.resetTransform();
  c.clearRect(0, 0, canvas.width, canvas.height);
  c.translate(
    (canvas.width - 96 * scale) / 2,
    (canvas.height - 96 * scale) / 2,
  );
  c.scale(scale, scale);
  c.lineJoin = c.lineCap = "round";
  const shirt = "M11 96Q12 80 25 76L41 69H55L71 76Q84 79 85 96Z";
  paint(c, shirt, avatarColor("roupa", a.roupa));
  shade(c, shirt, 32, 78, 42);
  paint(c, "M39 59L38 73L48 83L58 73L57 59Z", avatarColor("pele", a.pele));
  shape(c, "M39 64H57L57 72Q49 79 38 73Z", "#60252066");
  paint(c, "M34 71L48 81L61 71L65 76L48 88L31 76Z", "#cf4d2b");
  line(c, "M36 76L47 83L56 78", "#ffad64", 1.5);
  paint(c, "M24 76L30 73L37 88H59L66 73L72 76L66 96H30Z", "#31618a");
  for (const x of [34, 62]) oval(c, x, 88, 2, 2, 0, "#ffd776");
  drawHeadPose(c, a, "front");
  c.restore();
}
