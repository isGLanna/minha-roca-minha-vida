import { context2D } from "../canvas.ts";
import { line, oval, shape } from "./shapes.ts";

export const earlyFruitScale = 0.7;

type Brush = CanvasRenderingContext2D;
type Vine = "uva" | "maracuja" | "kiwi" | "feijao";

export function usesTrellis(key: string): key is Vine {
  return (
    key === "uva" || key === "maracuja" || key === "kiwi" || key === "feijao"
  );
}

function stake(c: Brush, x: number, y: number) {
  c.save();
  c.translate(x, y);
  oval(c, 1, 0, 9, 3, 0, "#552b1b99");
  const post = "M-4 0L-5-55 0-58 5-56 4-1 1 1Z";
  shape(c, post, "#914b27");
  shape(c, "M-4-55L1-53 1 0-4 0Z", "#d7863e");
  shape(c, "M-5-55L0-58 5-56 1-52Z", "#ffda83");
  line(c, post, "#502b1b", 2.8);
  line(c, "M-2-51L-2-36M-1-14L-1-8", "#ffc769", 1.6);
  line(c, "M-6-44L6-47M-6-48L6-44", "#61301a", 4.5);
  line(c, "M-6-44L6-47M-6-48L6-44", "#ffe699", 2);
  c.restore();
}

function support(c: Brush) {
  // A fileira acompanha o sulco. As bases permanecem no mesmo ponto nas cinco fases.
  const wires = "M16 45Q49 37 84 19M16 67Q49 59 84 41";
  line(c, wires, "#53392d", 4);
  line(c, wires, "#eed79a", 1.6);
  stake(c, 84, 65);
  stake(c, 16, 91);
}

const leaves = {
  uva: "M0 0Q-12 3-16-8L-10-9-15-19-6-16 0-26 6-16 15-19 11-9 17-7Q11 2 0 0Z",
  maracuja: "M0 0Q-16-3-18-18L-6-10Q-7-22 0-28Q7-22 6-10L18-18Q16-3 0 0Z",
  kiwi: "M0 0C-18 0-18-19 0-24C20-20 17 0 0 0Z",
  feijao: "M0 0Q-17-7-8-17L0-23 9-17Q15-8 0 0Z",
};

function leaf(
  c: Brush,
  key: Vine,
  x: number,
  y: number,
  angle: number,
  dry = false,
) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  const blade = leaves[key];
  shape(c, blade, dry ? "#986037" : "#367937");
  shape(c, "M0-1Q-10-8-7-14L-3-12 0-22Z", dry ? "#d79847" : "#9dd13e");
  line(c, blade, dry ? "#67351e" : "#284c27", 2.5);
  line(c, "M0-2V-17M0-6L7-11", dry ? "#eab670" : "#dded78", 1.6);
  c.restore();
}

function bunch(c: Brush) {
  for (const [x, y] of [
    [0, 26],
    [-5, 17],
    [5, 17],
    [-10, 7],
    [10, 7],
    [0, 6],
  ]) {
    oval(c, x, y, 6.8, 7, 0, "#44223f");
    oval(c, x, y - 0.7, 5.2, 5.6, 0, "#8126a7");
    oval(c, x - 0.7, y - 2, 4.5, 3.8, 0, "#b351dd");
    oval(c, x - 2.1, y - 3.5, 2.1, 1.4, -0.48, "#ffceff");
  }
}

function fruit(c: Brush, key: Vine, x: number, y: number, scale: number) {
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  line(c, "M-3-8Q2-5 0 6", "#466022", 4);
  if (key === "uva") bunch(c);
  else if (key === "feijao") {
    const pod = "M0 0Q-2 17-14 30Q1 27 6 6Q12 20 4 33Q21 20 9 1Z";
    shape(c, pod, "#a9d42e");
    line(c, pod, "#354b1a", 2.6);
    line(c, "M2 4Q0 14-5 19M9 5Q13 12 11 19", "#efff82", 2.5);
  } else {
    const kiwi = key === "kiwi";
    oval(c, 0, 14, kiwi ? 11 : 14, 16, 0.2, "#613514");
    oval(c, 0, 14, kiwi ? 9 : 12, 14, 0.2, kiwi ? "#984921" : "#e5860e");
    oval(c, -1, 11, kiwi ? 8 : 11, 11, 0.2, kiwi ? "#d79543" : "#ffd51b");
    oval(c, -5, 8, 2.5, 5, 0.55, kiwi ? "#ffd77d" : "#fffba0");
    if (kiwi) line(c, "M4 8L3 11M-2 16L-3 19M-5 25L-1 26", "#7f431e", 2);
  }
  c.restore();
}

function vine(c: Brush, key: Vine, phase: string) {
  support(c);
  oval(c, 49, 82, 16, 5, -0.2, "#67361f");
  if (key === "uva") {
    // A muda de videira é uma estaca curta presa ao primeiro fio.
    const cutting = "M47 81Q53 70 48 51M50 67L57 62";
    line(c, cutting, "#4c2817", 8);
    line(c, cutting, "#b87230", 4);
    oval(c, 48, 50, 3.4, 2, 0.25, "#ffdd8b");
    line(c, "M44 56L54 55", "#ffdf87", 2.5);
  }
  if (phase === "seed") {
    if (key === "feijao") {
      shape(c, "M40 81C26 65 61 61 57 75Q55 81 49 77Q46 86 40 81Z", "#802a22");
      line(c, "M40 74Q43 70 50 71", "#ffb598", 3.5);
    } else if (key !== "uva") {
      for (const x of [41, 50, 59]) {
        oval(c, x, 78, 4.6, 5, 0.5, key === "kiwi" ? "#b4d141" : "#ffb826");
        oval(c, x, 78, 2.3, 3, 0.5, "#382019");
      }
    }
    return;
  }
  const sprout = phase === "growing1";
  const dry = phase === "rotten";
  const branch = sprout
    ? "M47 81Q55 72 48 58"
    : "M47 81Q53 70 48 51Q44 39 53 32Q32 33 17 47M53 32Q74 13 87 20";
  line(c, branch, "#532f1e", 7);
  line(c, branch, dry ? "#ae7843" : "#84ad31", 3.4);
  if (sprout) {
    leaf(c, key, 49, 65, -0.95);
    leaf(c, key, 49, 60, 0.78);
    return;
  }
  if (dry) {
    leaf(c, key, 25, 40, -2.9, true);
    leaf(c, key, 71, 22, 2.75, true);
    line(c, "M49 36Q60 47 50 60M77 24L85 36", "#714126", 3);
    return;
  }
  line(c, "M15 46C0 43 6 61 12 55M77 21C98 17 97 36 88 30", "#396127", 2.8);
  leaf(c, key, 24, 40, -0.4);
  leaf(c, key, 43, 34, -0.28);
  leaf(c, key, 59, 29, 0.65);
  leaf(c, key, 77, 21, 1.81);
  leaf(c, key, 47, 59, -1.02);
  if (phase === "early" || phase === "ready") {
    const scale = phase === "early" ? earlyFruitScale : 1;
    fruit(c, key, 26, 47, 0.96 * scale);
    fruit(c, key, 75, 29, 0.86 * scale);
    if (phase === "ready") fruit(c, key, 51, 40, 1.08);
  } else {
    for (const [x, y] of [
      [29, 44],
      [53, 36],
      [72, 28],
    ]) {
      oval(c, x, y, 6, 3, 0.45, "#fff6d2");
      oval(c, x, y, 3, 6, 0.45, "#fff6d2");
      oval(c, x, y, 2.5, 2.5, 0, key === "maracuja" ? "#844396" : "#f99c17");
    }
  }
}

// Uma textura por fase, compartilhada entre canteiros e cursor.
const sprites = new Map<string, HTMLCanvasElement>();
export function drawTrellis(c: Brush, key: Vine, phase: string) {
  if (
    phase !== "seed" &&
    phase !== "growing1" &&
    phase !== "growing2" &&
    phase !== "early" &&
    phase !== "ready" &&
    phase !== "rotten"
  )
    return;
  const id = `${key}/${phase}`;
  let sprite = sprites.get(id);
  if (!sprite) {
    sprite = document.createElement("canvas");
    sprite.width = sprite.height = 180;
    const brush = context2D(sprite);
    brush.scale(1.8, 1.8);
    brush.lineCap = brush.lineJoin = "round";
    vine(brush, key, phase);
    sprites.set(id, sprite);
  }
  c.drawImage(sprite, 0, 0, 100, 100);
}
