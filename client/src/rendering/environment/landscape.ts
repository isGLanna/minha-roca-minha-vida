import { season } from "../../engine/seasons.js";
import { line, oval, shape } from "./shapes.js";

type Context = CanvasRenderingContext2D;
const gelo = "#75a2c4";
const sombra = "#b7d9f2";
const neve = "#f8fdff";

export function snowPile(c: Context, x: number, y: number, escala = 1) {
  c.save();
  c.translate(x, y);
  c.scale(escala, escala);
  const d = "M-11 0Q-11-4-6-4C-5-9 3-9 5-5Q11-6 11 0Q5 4-7 2Q-11 2-11 0Z";
  shape(c, d, sombra);
  line(c, d, gelo, 1.25);
  shape(c, "M-10 0Q-9-4-5-3Q-2-10 5-4Q9-5 10-1Q6-3 2-1Q-5 1-10 0Z", neve);
  c.restore();
}

export function foliage(c: Context, x: number, y: number, tamanho = 1) {
  const clima = season();
  if (clima === "winter") return snowPile(c, x, y, tamanho);
  c.save();
  c.translate(x, y);
  c.scale(tamanho, tamanho);
  oval(c, 0, 0, 10, 2.5, 0, "#5a361a32");
  if (clima === "autumn") {
    shape(c, "M-10 0Q-9-6-4-6Q-3 0-10 0 M-5-2Q-2-7 3-6Q3 0-5-2", "#a74824");
    shape(c, "M-7 1Q-4-5 2-3Q0 3-7 1 M2 0Q3-6 10-4Q9 1 2 0", "#fdad30");
    line(c, "M-7 1L-2-2M2 0L7-3", "#d1651b", 1);
    oval(c, 7, 1, 3.5, 1.45, 0.28, "#c05724");
  } else {
    shape(
      c,
      "M-8 0Q-8-6-11-7Q-6-8-5-4Q-6-9-3-12L0-4Q3-10 7-9L5-3Q8-6 11-5Q6 5-8 0Z",
      "#477931",
    );
    shape(c, "M-7 0L-9-5L-4-2L-4-9L-1-1L5-7L3 0L9-4Q6 3-7 0", "#a2ca42");
    if (clima === "spring") {
      for (const [a, b] of [
        [-4, -8],
        [4, -5],
      ]) {
        for (let i = 0; i < 5; i++) {
          const f = (2 * Math.PI * i) / 5;
          oval(
            c,
            a + 2 * Math.sin(f),
            b + 2 * Math.cos(f),
            1.9,
            2,
            0,
            a < 0 ? "#fff9e5" : "#ff97b4",
          );
        }
        oval(c, a, b, 1.7, 1.7, 0, "#ffb419");
      }
    }
  }
  c.restore();
}

// O desenho usa as coordenadas da própria água do telhado, inclusive no poço.
export function roofCover(
  c: Context,
  ponto: (u: number, v: number) => string,
  ponta: number,
  fim: number,
) {
  const clima = season();
  const face = `M${ponto(0, 0)}L${ponto(1, 0)}L${ponto(1, 1)}L${ponto(0, 1)}Z`;
  if (clima !== "winter") {
    shape(
      c,
      face,
      clima === "autumn"
        ? "#b7351040"
        : clima === "spring"
          ? "#f7506138"
          : "#ffb42a33",
    );
    if (clima === "autumn") {
      for (const [u, v] of [
        [0.18, 0.67],
        [0.72, 0.5],
        [0.56, 0.85],
      ]) {
        const [x, y] = ponto(u, v).split(" ").map(Number);
        oval(c, x, y + 0.5, 3.6, 1.9, -u, "#9a4023");
        oval(c, x, y - 0.5, 3.6, 1.65, -u, "#ffbf3e");
      }
    }
    return;
  }
  const beiral = `M${ponto(0, 1)}L${ponto(1, 1)}`;
  const fundo = `M${ponto(0, 0)}L${ponto(1, 0)}L${ponta} ${fim}`;
  for (const u of [0.12, 0.18, 0.68, 0.84]) {
    shape(c, `M${ponto(u, 1)}l2 ${u === 0.68 ? 10 : 6} l1 -7Z`, "#b6e2ff");
  }
  line(c, beiral, gelo, 5.5);
  line(c, fundo, gelo, 6);
  line(c, fundo, sombra, 4.5);
  shape(c, face, sombra);
  const topo = `M${ponto(0, 0)}L${ponto(1, 0)}L${ponto(1, 0.68)} Q${ponto(0.87, 0.91)} ${ponto(0.63, 0.76)} T${ponto(0.36, 0.8)} Q${ponto(0.18, 0.72)} ${ponto(0, 0.88)}Z`;
  shape(c, topo, neve);
  line(c, `M${ponto(0, 0)}L${ponto(1, 0)}L${ponta} ${fim - 1}`, neve, 3.4);
  line(c, beiral, sombra, 3.75);
  line(
    c,
    `M${ponto(0, 0.95)}L${ponto(0.31, 0.95)}M${ponto(0.65, 0.95)}L${ponto(0.98, 0.95)}`,
    neve,
    2.9,
  );
  for (const [u, v] of [
    [0.32, 0.22],
    [0.37, 0.31],
    [0.86, 0.5],
  ]) {
    line(c, `M${ponto(u, v)}l-3 3`, "#e1f2ff", 2.25);
  }
}

export function drawDetails(c: Context, id: string, animal: boolean) {
  c.save();
  c.lineCap = "round";
  c.lineJoin = "round";
  if (animal) {
    foliage(c, 84, 86, 0.78);
    if (season() === "winter") {
      // Marcas junto aos cascos e vapor da respiração.
      snowPile(c, id === "galinha" ? 40 : 30, 89, 0.55);
      for (const [x, y, r] of [
        [11, 61, 3],
        [7, 57, 3.7],
        [6, 51, 2.4],
      ]) {
        oval(c, x, y, r, r * 0.85, 0, "#ffffffbd");
      }
    }
  } else if (
    ["celeiro", "cabana", "moinho", "poco", "estabulo", "oficina"].includes(id)
  ) {
    const x = id === "moinho" || id === "poco" ? 26 : 14;
    foliage(c, x, 79, 1.04);
    foliage(c, 100 - x, 78, 0.8);
    if (season() === "winter") snowPile(c, 48, 91, 1.1);
  }
  c.restore();
}

export function drawStones() {
  switch (season()) {
    case "winter":
      return ["#a2b8ca", "#c6dcea", "#e9f6ff", "#d7eaf6"];
    case "autumn":
      return ["#e4a66b", "#d99160", "#efbc84", "#cd8852"];
    case "spring":
      return ["#ebc9a3", "#e2ba95", "#fbe1c2", "#ffd3b8"];
    default:
      return ["#e4c397", "#dcb888", "#efcf9f", "#dfc19e"];
  }
}
