import { icon, type Painter } from "../canvas.ts";
import { line, oval, shape } from "./shapes.ts";

type Brush = CanvasRenderingContext2D;
const bark = "#522e25";
const green = "#254728";

function place(
  c: Brush,
  draw: Painter,
  x: number,
  y: number,
  angle: number,
  scale: number,
) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(scale, scale);
  draw(c);
  c.restore();
}

// As folhas partem da junção com o talo e giram em torno dela.
function cassavaLeaf(c: Brush) {
  for (let i = -2; i <= 2; i++) {
    c.save();
    c.rotate(i * 0.86);
    const lobe = "M0 1Q-10-8 0-25Q10-10 0 1Z";
    shape(c, lobe, i % 2 ? "#489048" : "#77b341");
    line(c, lobe, green, 1.8);
    line(c, "M0-2V-17", "#d3e573", 1.6);
    c.restore();
  }
  oval(c, 0, 0, 3, 3, 0, "#e99b49");
}

const cassava = icon((c) => {
  const trunk = "M46 87L49 63L45 44L51 30L55 33L52 45L56 62L55 87Z";
  shape(c, trunk, "#ab743f");
  line(c, trunk, bark, 2);
  line(c, "M49 77L54 75M49 66L54 64", "#ffd580", 2);
  line(c, "M51 60L25 40M51 52L75 38M51 74L60 60", "#a84130", 4);
  place(c, cassavaLeaf, 26, 42, -0.7, 0.86);
  place(c, cassavaLeaf, 74, 37, 0.7, 0.87);
  place(c, cassavaLeaf, 49, 32, -0.08, 1.03);
  place(c, cassavaLeaf, 61, 62, 0.47, 0.82);
});

function vineLeaf(c: Brush) {
  const d = "M0 0C-11 11-27-3-15-17L0-32Q6-23 15-18C28-4 11 11 0 0Z";
  shape(c, d, "#77a938");
  shape(c, "M0 0V-31Q6-23 15-18C28-4 11 11 0 0Z", "#498341");
  line(c, d, green, 2.4);
  line(c, "M0 0V-24M-12-10L0-4L12-10", "#c5df65", 2);
}

const sweetPotato = icon((c) => {
  line(c, "M10 78Q38 58 48 80Q70 65 91 78M50 80L53 50", "#8d3753", 5);
  place(c, vineLeaf, 28, 65, -0.35, 0.94);
  place(c, vineLeaf, 52, 54, 0.17, 1.1);
  place(c, vineLeaf, 71, 67, 0.65, 0.94);
  place(c, vineLeaf, 46, 79, -0.42, 0.87);
  // Flor em funil com garganta violeta.
  const bud =
    "M61 40Q49 33 57 27Q62 17 70 24Q83 21 81 32Q88 42 75 45Q67 53 61 40Z";
  shape(c, bud, "#f8ccf1");
  line(c, bud, "#6d325a", 2.4);
  shape(c, "M60 29L68 32L75 26L73 34L79 38L70 37L65 43L65 35Z", "#ba60ac");
  oval(c, 69, 34, 3.6, 4, 0, "#7b236d");
});

function taroLeaf(c: Brush) {
  const d = "M0 0Q-30 12-25-15Q-20-34 0-47Q19-35 25-14Q28 12 0 0Z";
  shape(c, d, "#498c62");
  shape(c, "M0-10L0-46Q19-35 25-14Q29 11 0 0Z", "#296a54");
  line(c, d, green, 2.8);
  line(c, "M0-10V-38M-17-20L0-10L17-20M-15-3L0-10L15-3", "#bada95", 2.5);
  oval(c, 0, -10, 3.1, 3.1, 0, "#e6ebac");
}

const taro = icon((c) => {
  line(c, "M47 85L29 58M53 85L70 62M50 84L49 40", "#764365", 7);
  line(c, "M46 83L28 58M52 83L69 62M49 82L48 40", "#ec9d9e", 2);
  place(c, taroLeaf, 51, 47, 0.03, 0.84);
  place(c, taroLeaf, 31, 63, -0.57, 0.76);
  place(c, taroLeaf, 67, 64, 0.54, 0.76);
});

function kaleLeaf(c: Brush) {
  const d =
    "M0 2Q-13-4-11-12Q-22-17-16-27Q-23-36-15-42Q-16-53-6-52Q2-63 10-52Q21-51 17-40Q24-32 16-26Q21-16 11-12Q12-5 0 2Z";
  shape(c, d, "#529c52");
  shape(
    c,
    "M0 2L0-55Q4-58 10-52Q21-51 17-40Q24-32 16-26Q21-16 11-12Q12-5 0 2Z",
    "#33744d",
  );
  line(c, d, green, 2.7);
  line(c, "M-13-35Q-15-38-10-41Q-12-47-6-46L-2-50", "#9ad55a", 3);
  line(c, "M0 16V-43M-10-33L0-23L11-33M-9-18L0-11L10-19", "#cce08a", 2.6);
}

const kale = icon((c) => {
  place(c, kaleLeaf, 50, 61, 0, 0.96);
  place(c, kaleLeaf, 42, 70, -0.75, 0.88);
  place(c, kaleLeaf, 57, 70, 0.76, 0.88);
  place(c, kaleLeaf, 50, 78, 0.1, 0.68);
});

function arrowLeaf(c: Brush) {
  const d = "M0 0Q-30 34-29 0Q-28-26 0-52Q29-23 29 0Q30 34 0 0Z";
  shape(c, d, "#76b344");
  shape(c, "M0 0V-52Q29-23 29 0Q30 34 0 0Z", "#398846");
  line(c, d, green, 2.9);
  line(
    c,
    "M0 0V-42M0-19L-13-26M0-19L13-26M-21-12L0-2L21-12M-21 9L0-2L21 9",
    "#d4ed7b",
    2.5,
  );
}

const elephantEar = icon((c) => {
  line(c, "M48 86L29 57M50 85V40M53 86L73 55", "#45723a", 7);
  line(c, "M47 85L28 58M49 86V40M52 85L72 55", "#c3de63", 3);
  place(c, arrowLeaf, 29, 57, -0.54, 0.72);
  place(c, arrowLeaf, 70, 55, 0.58, 0.7);
  place(c, arrowLeaf, 50, 49, 0, 0.82);
});

function cassavaPiece(c: Brush) {
  const d = "M-15 0Q-17-21-10-46L-3-60Q-2-66 3-61L10-46Q16-33 15 0Z";
  shape(c, d, "#9b562e");
  line(c, d, bark, 3.4);
  line(c, "M-8-12Q-10-31-4-47M-9-7V-5", "#f2ac5e", 3.7);
  line(c, "M5-10L13-12M3-27L12-30M-9-39L0-40M2-49L7-50", "#623726", 3);
  oval(c, 0, 0, 16.4, 10, 0, bark);
  oval(c, 0, 0, 13.2, 7.1, 0, "#ffc48d");
  oval(c, 0, 1, 11.2, 5.5, 0, "#fff9db");
  oval(c, 0, 1, 1.4, 1.3, 0, "#cb8659");
}

const cassavaRoots = icon((c) => {
  place(c, cassavaPiece, 26, 66, 0.22, 0.94);
  place(c, cassavaPiece, 44, 80, 0.61, 1.2);
  place(c, cassavaPiece, 69, 76, 0.82, 0.55);
});

const sweetRoots = icon((c) => {
  const d =
    "M8 71Q19 68 25 49Q30 30 55 28Q76 25 84 13Q87 23 77 35Q73 57 53 66Q33 66 23 72Q11 78 8 71Z";
  shape(c, d, "#b84260");
  shape(c, "M13 72Q52 50 78 33Q74 62 53 66Q33 66 23 72Z", "#862a52");
  line(c, d, bark, 3.6);
  line(c, "M31 49Q35 36 53 35M59 34L64 32", "#ff9983", 4);
  line(c, "M29 58L32 59M54 46L55 48M42 51L43 53", "#702841", 3);
  const half = "M44 62Q54 46 71 53Q80 55 92 50Q88 81 63 86Z";
  shape(c, half, "#ad3151");
  line(c, half, bark, 3.2);
  oval(c, 54, 74, 18, 14, 0.94, bark);
  oval(c, 54, 74, 15, 11, 0.94, "#f88356");
  oval(c, 54, 74, 12, 8.5, 0.94, "#ffc151");
  line(c, "M46 72Q44 65 50 66", "#ffeb94", 3);
});

const taroRoot = icon((c) => {
  line(c, "M37 27L30 14M45 26L45 9M51 26L58 13", "#54422a", 8);
  line(c, "M37 27L30 14M45 26L45 9M51 26L58 13", "#96b449", 3.4);
  const d =
    "M20 52Q20 40 29 27Q39 20 56 23Q82 34 77 58Q76 72 55 86Q45 94 32 80Q17 66 20 52Z";
  shape(c, d, "#bb804d");
  shape(
    c,
    "M49 24Q68 52 32 80Q43 96 55 86Q76 72 77 58Q82 34 49 24Z",
    "#89502f",
  );
  line(c, d, bark, 3.7);
  line(
    c,
    "M29 29Q43 38 63 29M23 43Q44 54 73 40M21 57Q50 71 76 55M28 72Q45 82 68 73",
    "#653b26",
    3.3,
  );
  line(c, "M30 38L41 41M27 52L36 55M32 66L40 69", "#ffd18a", 4);
  line(
    c,
    "M25 41L14 45M24 57L13 64M72 42L84 48M73 58L85 65M55 83L63 92M42 82L37 91",
    bark,
    2.6,
  );
});

const kaleBunch = icon((c) => {
  place(c, kaleLeaf, 43, 70, -0.36, 1.06);
  place(c, kaleLeaf, 53, 68, 0.52, 1.11);
  place(c, kaleLeaf, 48, 77, 0.06, 0.98);
  const tie = "M32 74Q47 79 61 74L61 82Q50 86 33 82Z";
  shape(c, tie, "#eeb552");
  line(c, tie, bark, 2.6);
});

const elephantEarLeaf = icon((c) => {
  line(c, "M47 60Q47 76 27 90", green, 10);
  line(c, "M47 60Q47 76 27 90", "#b6d95c", 5);
  place(c, arrowLeaf, 47, 61, 0.37, 1.12);
});

export function drawYoungRoots(c: Brush, key: string) {
  const blade =
    key === "mandioca"
      ? cassavaLeaf
      : key === "batata-doce"
        ? vineLeaf
        : key === "inhame"
          ? taroLeaf
          : key === "couve"
            ? kaleLeaf
            : arrowLeaf;
  const low = key === "batata-doce" || key === "couve";
  const y = low ? 80 : 62;
  line(c, "M50 85L50 63", key === "inhame" ? "#914858" : "#4d7737", 4);
  place(c, blade, 49, y, -0.68, 0.68);
  place(c, blade, 51, y, 0.54, 0.74);
}

export const rootPlants: Record<string, Painter> = {
  mandioca: cassava,
  "batata-doce": sweetPotato,
  inhame: taro,
  couve: kale,
  taioba: elephantEar,
};

export const rootProducts: Record<string, Painter> = {
  mandioca: cassavaRoots,
  "batata-doce": sweetRoots,
  inhame: taroRoot,
  couve: kaleBunch,
  taioba: elephantEarLeaf,
};
