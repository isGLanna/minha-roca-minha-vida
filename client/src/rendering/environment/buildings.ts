import { season } from "../../engine/seasons.ts";
import { foliage, roofCover, snowPile } from "./landscape.ts";
import { line, oval, shape } from "./shapes.ts";

type Context = CanvasRenderingContext2D;
type Drawing = (c: Context) => void;

const tinta = "#55341f";
const inclinacao = 0.416;

// Luz quente no plano voltado para a esquerda e reflexos frios na sombra.
function light(
  c: Context,
  x: number,
  y: number,
  dx: number,
  dy: number,
  ...[bright, middle, dark]: [string, string, string]
) {
  const g = c.createLinearGradient(x, y, x + dx, y + dy);
  g.addColorStop(0, bright);
  g.addColorStop(0.45, middle);
  g.addColorStop(1, dark);
  return g;
}

function wall(
  c: Context,
  width: number,
  height: number,
  bright: string,
  middle: string,
  dark: string,
) {
  const x = Math.min(width, 0);
  const w = Math.abs(width);
  peca(
    c,
    `M0 0h${width}v-${height}H0Z`,
    light(c, x, -height, w * 0.6, height, bright, middle, dark),
  );
  shape(c, `M${x} -5h${w}v5h-${w}Z`, "#47243340");
  line(c, `M${x + 1} -5h${w - 2}`, "#ffe2ac88", 1.2);
  line(c, `M${x + 1} -1h${w - 2}`, "#43202d80", 2);
}

function peca(
  c: Context,
  d: string,
  cor: string | CanvasGradient,
  espessura = 2.2,
) {
  shape(c, d, cor);
  line(c, d, tinta, espessura);
}

function modelo(pintar: Drawing): Drawing {
  return (c) => {
    c.save();
    c.lineCap = "round";
    c.lineJoin = "round";
    pintar(c);
    c.restore();
  };
}

// Na fachada clara, o eixo horizontal cresce em direção à quina da frente.
function parede(c: Context, sentido: 1 | -1, pintar: Drawing) {
  c.save();
  c.transform(1, sentido * inclinacao, 0, 1, 50, 90);
  pintar(c);
  c.restore();
}

function telhado(
  c: Context,
  comprimento: number,
  largura: number,
  altura: number,
  empena: number,
  slate = false,
) {
  const beiral = 50;
  const base = 90 - altura;
  const meiaAgua = largura / 2;
  const cumeeira = base - meiaAgua * inclinacao - empena;
  const fundo = comprimento * inclinacao;
  const topo = beiral + meiaAgua;
  const ponta = beiral + largura;
  // A sombra do beiral segue o ângulo de cada parede.
  shape(
    c,
    `M${beiral - comprimento + 5} ${base - fundo + 2}L50 ${base}l${largura - 5} ${-(largura - 5) * inclinacao}v5L50 ${base + 8}L${beiral - comprimento + 5} ${base - fundo + 8}Z`,
    "#321a294f",
  );
  // A água distante passa por trás da empena e só aparece junto à cumeeira.
  peca(
    c,
    `M${topo - comprimento} ${cumeeira - fundo} L${ponta - comprimento} ${base - largura * inclinacao - fundo} L${ponta} ${base - largura * inclinacao} L${topo} ${cumeeira} Z`,
    slate ? "#254052" : "#803635",
  );
  peca(
    c,
    `M${beiral} ${base + 2} L${topo} ${cumeeira} L${ponta} ${base - largura * inclinacao + 2} Z`,
    light(c, beiral, base, largura, -empena, "#935032", "#df9a51", "#965136"),
  );
  line(c, `M${topo} ${cumeeira + 3} v${empena - 4}`, "#945937", 2);
  peca(
    c,
    `M${beiral - comprimento} ${base - fundo} L${topo - comprimento} ${cumeeira - fundo} L${topo} ${cumeeira} L${beiral} ${base} Z`,
    light(
      c,
      topo - comprimento,
      cumeeira - fundo,
      12,
      base - cumeeira + fundo,
      slate ? "#a1d9db" : "#ffac5c",
      slate ? "#497b89" : "#e4532b",
      slate ? "#293e58" : "#a32d24",
    ),
  );
  // Fileiras de telhas em coordenadas do pano inclinado.
  const ponto = (u: number, v: number) =>
    `${topo - comprimento + comprimento * u - meiaAgua * v} ${cumeeira - fundo + fundo * u + (base - cumeeira) * v}`;
  for (const v of [0.36, 0.69]) {
    shape(
      c,
      `M${ponto(0, v)} L${ponto(1, v)} L${ponto(1, v + 0.1)} L${ponto(0, v + 0.1)} Z`,
      "#49122866",
    );
    line(
      c,
      `M${ponto(0.02, v + 0.08)} L${ponto(0.98, v + 0.08)}`,
      "#572322aa",
      0.8,
    );
  }
  for (let n = 1; n < 8; n++) {
    const u = n / 8;
    line(
      c,
      `M${ponto(u, 0.04)} Q${ponto(u - 0.018, 0.51)} ${ponto(u, 0.98)}`,
      "#43172e73",
      1.4,
    );
    line(
      c,
      `M${ponto(u + 0.031, 0.09)} L${ponto(u + 0.024, 0.33)} M${ponto(u + 0.025, 0.49)} L${ponto(u + 0.022, 0.64)}`,
      slate ? "#c0f4ea" : "#ffb668",
      1.3,
    );
  }
  for (const v of [0.34, 0.67, 0.96]) {
    line(c, `M${ponto(0.02, v)}L${ponto(0.98, v)}`, "#fff2c17d", 0.9);
  }
  const testeira = `M${beiral - comprimento} ${base - fundo} L${beiral} ${base} L${topo} ${cumeeira} L${ponta} ${base - largura * inclinacao}`;
  line(c, testeira, tinta, 3.9);
  line(c, testeira, slate ? "#7596a7" : "#ff9654", 1.7);
  const espigao = `M${ponto(0, 0)} L${ponto(1, 0)}`;
  line(c, espigao, tinta, 4.4);
  line(c, espigao, slate ? "#d4e6e1" : "#ffc978", 2.4);
  roofCover(c, ponto, ponta, base - largura * inclinacao);
}

// A caixa fica presa à parede. A borda da frente cobre a base dos ovos.
function nestingBox(c: Context) {
  shape(c, "M13 65L49 79V88L13 74Z", "#36182b70");
  peca(c, "M6 61L15 57L48 71L39 76Z", "#8a4724", 1.7);
  peca(c, "M39 76L48 71V80L39 85Z", "#995127", 1.7);
  line(c, "M41 77L46 74M41 81L46 78", "#d99343", 1.2);
  shape(
    c,
    "M7 61L11 60L9 57L17 61L22 59L24 64L30 65L33 63L35 68L44 67L41 71L46 72L38 76Z",
    "#ffc34b",
  );
  for (const [x, y, angle] of [
    [15, 61, -0.32],
    [21, 63, 0.23],
    [31, 67.5, -0.28],
    [37, 70, 0.38],
  ]) {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    peca(
      c,
      "M-3.1 1C-3.1 -2 -1.5 -4.3 0 -4.3S3.1 -2 3.1 1C3.1 5 -3.1 5 -3.1 1Z",
      light(c, -2, -3, 4, 6, "#fffef4", "#fff6db", "#d99b66"),
      0.95,
    );
    c.restore();
  }
  line(
    c,
    "M7 59L14 65L21 64L18 67L27 68L25 64L32 71L40 70L37 74L46 70",
    "#ffdd72",
    1.7,
  );
  parede(c, 1, () => {
    peca(
      c,
      "M-44 -11H-11V-2H-44Z",
      light(c, -44, -11, 30, 10, "#eda24b", "#c87335", "#964426"),
      1.6,
    );
    line(c, "M-43 -10H-12", "#ffdc86", 1.6);
    line(c, "M-43 -6H-12", "#824223", 1);
    for (const x of [-42, -27, -13]) {
      line(c, `M${x} -10v7`, "#854220", 3.4);
      line(c, `M${x} -10v6`, "#ffbd67", 2);
      oval(c, x, -8, 0.65, 0.7, 0, tinta);
    }
  });
}

function coopRamp(c: Context) {
  shape(c, "M57 83L76 76L97 84L77 94Z", "#52282b4d");
  peca(c, "M58 76L75 69L94 85V88L75 96L58 79Z", "#8a482a", 1.8);
  peca(
    c,
    "M58 76L75 69L94 85L75 93Z",
    light(c, 60, 75, 26, 11, "#875132", "#d68a40", "#f1b460"),
    1.5,
  );
  line(c, "M64 74L81 90M70 72L87 87", "#995735", 0.9);
  for (let i = 0; i < 4; i++) {
    const x = 60 + i * 4.3,
      y = 78 + i * 4;
    line(c, `M${x} ${y}l17 -7`, "#713b22", 3.1);
    line(c, `M${x} ${y - 0.9}l17 -7`, "#ffe197", 1.7);
  }
}

function chickenCoop(rear: boolean) {
  return modelo((c) => {
    oval(c, 48, 80, 39, 10, 0, "#47282933");
    // As aberturas coincidem com a posição das aves em drawResidents.
    parede(c, 1, () => {
      wall(c, -38, 37, "#ef9153", "#c75432", "#892e26");
      for (const x of [-38, -21, -4]) {
        peca(c, `M${x} -36h4V0h-4Z`, "#ffcf86", 1.5);
        line(c, `M${x + 1} -33v28`, "#fff0bf", 1);
      }
      for (const x of [-27, -11]) {
        c.save();
        c.translate(x, -22);
        peca(c, "M-7.5 6V-3Q-7.5 -10 0 -10T7.5 -3V6Z", "#ffdf9c", 1.4);
        shape(
          c,
          "M-6.6 6V-3Q-6.6 -8.5 0 -8.5T6.6 -3V6Z",
          light(c, 0, -8, 0, 14, "#2f1d2d", "#482332", "#995235"),
        );
        line(c, "M-6 5l3 -2 3 2 4 -3 2 2", "#ffce66", 1.6);
        c.restore();
      }
      peca(c, "M-39 -17H0V-14H-39Z", "#ffdf9b", 1.3);
    });
    parede(c, -1, () => {
      wall(c, 36, 37, "#ea7248", "#bc4233", "#832330");
      for (let x = 5; x < 34; x += 5) {
        line(c, `M${x} -34v31`, "#822730", 1.25);
        line(c, `M${x + 1} -31v25`, "#ff996241", 1);
      }
      peca(c, "M0 -36h4V0H0ZM32 -36h4V0h-4Z", "#ffdc97", 1.5);
      if (rear) {
        rearWindow(c, 18, -21);
        line(c, "M6 -11L30 -4M6 -4L30 -11", "#f0b168", 2.3);
      } else {
        peca(c, "M7 -10V-22a10 10 0 0 1 20 0V-10Z", "#ffe3a8", 1.7);
        shape(
          c,
          "M10 -10V-22a7 7 0 0 1 14 0V-10Z",
          light(c, 0, -28, 0, 18, "#241629", "#482433", "#ad5630"),
        );
        line(c, "M11 -12l4 -2 4 2 4 -3", "#ffca59", 1.6);
        peca(c, "M6 -12H28V-9H6Z", "#ffcf79", 1.2);
      }
    });
    telhado(c, 44, 41, 36, 19);
    // Pequena veneziana sob a cumeeira.
    parede(c, -1, () => {
      peca(c, "M13 -35V-42L20 -49L27 -42V-35Z", "#ffe3a2", 1.4);
      shape(c, "M15 -37V-41L20 -46L25 -41V-37Z", "#254444");
      line(c, "M16 -39H24M18 -42H22", "#70bca0", 1.35);
    });
    if (!rear) coopRamp(c);
    nestingBox(c);
    foliage(c, 54, 91, 0.73);
  });
}

const estabulo = modelo((c) => {
  parede(c, 1, (c) => {
    wall(c, -42, 34, "#d28b4c", "#a96538", "#713829");
    shape(
      c,
      "M-40 -29 H-2 V-9 H-40 Z",
      light(c, 0, -29, 0, 18, "#291d28", "#453039", "#8f5032"),
    );
    shape(
      c,
      "M-39 -24 Q-34 -27 -28 -25 V-15 H-39 Z M-23 -24 Q-17 -27 -12 -24 V-14 H-23 Z",
      "#543735",
    );
    // As duas cancelas deixam à vista o interior de cada baia.
    for (const x of [-40, -20]) {
      c.save();
      c.translate(x, 0);

      if (x === -20)
        shape(c, "M1-14L3-19L5-16L7-20L8-16L14-19L13-13Z", "#e7b43f");
      peca(
        c,
        "M0 -14 H17 V-2 H0 Z",
        light(c, 0, -14, 0, 12, "#ffa84d", "#cf753a", "#873e24"),
        1.65,
      );
      line(c, "M0-14H17", "#ffd18c", 1.6);
      line(c, "M2-10H5M2-5H5", "#4b3936", 1.8);
      line(c, "M1 -12 H16 M1 -7 H16", "#e2ae70", 1.5);
      line(c, "M2 -3 L15 -12", "#885733", 2.4);
      line(c, "M2 -4 L15 -13", "#e3b77d", 1.7);
      c.restore();
    }
    for (const x of [-42, -23, -3]) {
      peca(c, `M${x} -33 h3.6 V0 h-3.6 Z`, "#c48b54", 1.5);
      line(c, `M${x + 1} -27 v17`, "#efbb7e", 1);
    }
    peca(c, "M-43 -34 H1 V-29 H-43 Z", "#b57843", 1.7);
    line(c, "M-40 -28 l4 5 m15 -5 l4 5 m11 -5 l-4 5", "#cc9962", 2.8);
  });
  parede(c, -1, (c) => {
    wall(c, 38, 34, "#be713d", "#945231", "#5f342c");
    line(c, "M6 -27 V-3 M29 -27 V-3 M34 -28 V-4", "#865534", 1.3);
    peca(
      c,
      "M4 -26 Q14 -30 25 -26 V-1 H4 Z",
      light(c, 4, -28, 0, 23, "#241a27", "#3d2430", "#82562d"),
    );
    shape(
      c,
      "M5 -6 Q6 -14 10 -12 Q12 -18 15 -15 Q19 -20 21 -13 Q25 -12 24 -5 L23 -2 H5 Z",
      light(c, 6, -16, 12, 11, "#fff093", "#ffba32", "#a35728"),
    );
    line(c, "M8 -6 l3 -6 m2 7 l3 -8 m1 7 l4 -5", "#f8de8a", 1.2);
    peca(c, "M2 -8 L26 -8 L24 -1 H4 Z", "#bc8250", 1.6);
    line(c, "M1 -9 H27", "#f0bd7d", 2);
    peca(c, "M28 -20 H36 V-12 H28 Z", "#785640", 1.4);
    line(c, "M29 -15 H35", "#cb945d", 1.35);
    peca(c, "M0 -34 H39 V-30 H0 Z", "#a76d40", 1.5);
  });
  telhado(c, 46, 43, 34, 16);
  line(c, "M10 43L47 58M50 58L88 42", "#4b242251", 3.5);
  peca(c, "M78 57L84 54V63L78 66Z", "#663b26", 1);
  shape(c, "M79 58L83 56V61L79 63Z", "#ffdb75");
  line(c, "M78 59L84 56M81 57V63", "#a75f2a", 0.75);
  // A cabeça passa por cima da cancela, fora da projeção plana da fachada.
  c.save();
  c.translate(19, 59);
  oval(c, -2, 4, 8, 2.4, 0.38, "#391b1e80");
  peca(
    c,
    "M5 4Q9 -6 3 -9L-4 -6L-2 1Z",
    light(c, -2, -5, 7, 5, "#ee9655", "#ac512b", "#58242a"),
    1,
  );
  shape(c, "M4 -8Q11 -6 9 2L6 -1L7 4L4 1Z", "#372334");
  peca(c, "M-4 -6Q-6 -9 -4 -12L0 -8L4 -11L3 -5Z", "#b36235", 1);
  line(c, "M-4 -10L-3 -8M2 -9L1 -7", "#ffbd86", 0.9);
  peca(
    c,
    "M4 -4Q4 -10 -3 -8Q-7 -7 -7 -2L-11 3Q-13 8 -8 9Q-5 9 -3 6L2 2Q5 0 4 -4Z",
    light(c, -6, -6, 8, 9, "#ffc37e", "#c46734", "#7b3026"),
    1.1,
  );
  shape(c, "M-4 -7Q-3 -3 -7 3L-9 2L-6 -3L-6 -6Z", "#fff3ce");
  shape(c, "M5 -5Q5 -10 -2 -9L-8 -6L-4 -6L-5 -4L1 -6L3 -3Z", "#34202b");
  line(c, "M-4 -7Q0 -9 3 -7", "#946254", 0.8);
  oval(c, -2, -2.4, 1.65, 2, 0.2, "#381d21");
  oval(c, -2.5, -3, 0.62, 0.7, 0, "#fff");
  peca(
    c,
    "M-11 2Q-7 0 -4 5Q-4 9 -9 9Q-14 7 -11 2Z",
    light(c, -9, 2, 0, 7, "#ffe1b1", "#eba77b", "#bd6952"),
    0.95,
  );
  oval(c, -8, 4.6, 1, 0.72, -0.5, "#58292a");
  oval(c, -10.8, 3.9, 0.52, 0.8, 0.3, "#58292a");
  line(c, "M-11 6Q-9 8 -7 6.5", "#72332a", 0.7);
  c.restore();
  const ferradura = "M68.5 38 Q66.5 45 71 44 Q75.5 43 74 36.5";
  line(c, ferradura, tinta, 3.2);
  line(c, ferradura, "#bac2a9", 1.5);
});

const celeiro = modelo((c) => {
  parede(c, 1, (c) => {
    wall(c, -35, 40, "#ff8550", "#dd432f", "#97252a");
    for (const x of [-30, -24, -18, -12, -6]) {
      line(c, `M${x} -38 V-2`, "#914935", 1.3);
      line(c, `M${x + 1.7} -35 v10`, "#d97b53", 1);
    }
    peca(c, "M-31 -28 H-16 V-15 H-31 Z", "#f3cf8d", 1.8);
    shape(
      c,
      "M-28 -25 H-19 V-18 H-28 Z",
      light(c, -28, -25, 6, 8, "#1c363c", "#33728a", "#bcebee"),
    );
    line(c, "M-24 -25 V-18", "#e1b379", 1.5);
    line(c, "M-29-22H-18", "#ffdea5", 1);
    line(c, "M-32-14H-15", "#592e2a", 2.5);
    line(c, "M-32-15H-15", "#f8d79a", 1.5);
    for (const x of [-12, -6]) {
      line(c, `M${x} -31v24`, "#ff9869", 0.9);
      oval(c, x, -9, 0.7, 0.7, 0, "#6a3427");
    }
    shape(c, "M-35 -4 H0 V0 H-35 Z", "#edc88e");
  });
  parede(c, -1, (c) => {
    wall(c, 36, 40, "#dc5431", "#af2726", "#77222b");
    peca(c, "M4 -31 H32 V0 H4 Z", "#ebc58a");
    peca(
      c,
      "M7 -28 H29 V-1 H7 Z",
      light(c, 7, -28, 0, 27, "#64252d", "#b32d23", "#90261f"),
      1.5,
    );
    line(c, "M10-27V-3M14-27V-3M22-27V-3M26-27V-3", "#6e282a", 1);
    line(c, "M8-24L27-3M27-24L8-3", "#481524", 4);
    line(c, "M18 -28 V-1", "#633d2a", 1.5);
    line(c, "M9 -25 L27 -4 M27 -25 L9 -4", "#e8bc80", 3.3);
    line(c, "M9 -26 H27 M8 -3 H28", "#efce94", 2.3);
    line(c, "M7-23H10M7-6H10M26-23H29M26-6H29", "#49363a", 1.75);
    line(c, "M3-32H33", "#46252a", 2.3);
    line(c, "M4-33H32", "#ffe3ad", 1.1);
    for (const x of [16, 20]) oval(c, x, -14, 1, 1.4, 0, "#ffc561");
    peca(c, "M13 -39 H23 V-34 H13 Z", "#624434", 1.4);
  });
  telhado(c, 40, 40, 40, 18, true);
  loft(c);
  peca(c, "M64 36 Q68 29 74 24 L78 29 L78 34 L64 40 Z", "#e3b980", 1.4);
  shape(c, "M68 34 L74 28 L75 32 L68 36 Z", "#644735");
});

const oficina = modelo((c) => {
  parede(c, 1, (c) => {
    wall(c, -37, 32, "#ffe593", "#e89551", "#ac502d");
    peca(
      c,
      "M-34 -27 H-8 V-3 H-34 Z",
      light(c, -34, -27, 10, 21, "#302431", "#504449", "#372334"),
    );
    shape(c, "M-32 -24 H-10 V-19 H-32 Z", "#76684d");
    line(
      c,
      "M-29 -24 v8 m-1.7 -8 h3.5 M-20 -23 v5 m-2 -4 l4 -1",
      "#c2b799",
      1.9,
    );
    peca(c, "M-35 -12 H-7 V-8 H-35 Z", "#b77947", 1.5);
    line(c, "M-32 -8 V-1 M-10 -8 V-1", "#865735", 3);
    peca(c, "M-27 -15 h12 q-1 3 -5 3 v2 h-6 l3 -2 v-1 Z", "#7e8b7d", 1.1);
    shape(c, "M-6 -8 h3 v3 h-3 Z M-5 -14 h4 v2 h-4 Z", "#c48355");
  });
  parede(c, -1, (c) => {
    wall(c, 37, 32, "#ef9956", "#bb623b", "#823734");
    peca(c, "M8 -3 V-18 Q8 -26 16 -26 Q24 -26 24 -18 V-3 Z", "#95694d");
    peca(c, "M11 -5 V-17 Q11 -22 16 -22 Q21 -22 21 -17 V-5 Z", "#5b4132", 1.3);
    shape(
      c,
      "M12 -6 Q10 -11 14 -14 Q14 -10 16 -12 Q17 -13 17 -16 Q22 -11 19 -6 Z",
      "#f4a949",
    );
    const glow = c.createRadialGradient(16, -10, 0, 16, -10, 12);
    glow.addColorStop(0, "#ffce4bce");
    glow.addColorStop(1, "#ff501200");
    shape(c, "M4-23H28V0H4Z", glow);
    line(c, "M9-20L13-18M16-25V-21M23-20L20-18", "#4c2923", 1.3);
    shape(c, "M14 -6 Q16 -8 17 -11 Q19 -8 17 -6 Z", "#ffe097");
    line(c, "M28 -24 h6 m-3 4 h5 M3 -10 h4", "#a37253", 1.4);
  });
  telhado(c, 42, 41, 32, 13, true);
  shape(c, "M28 31L39 25L53 33L47 40Z", "#361c2d65");
  chimney(c);
});

function chimney(c: Context) {
  peca(c, "M27 31 V13 L38 17 V35 Z", "#bd7751");
  peca(c, "M38 17 L44 14 V32 L38 35 Z", "#995e44");
  peca(c, "M25 11 L33 8 L46 13 L38 17 Z", "#d99361", 1.8);
  peca(c, "M25 11 L38 16 L46 13 V17 L38 20 L25 15 Z", "#b77850", 1.6);
  shape(c, "M29 11 L33 10 L41 13 L38 14 Z", "#594336");
  line(c, "M29 22 l5 2 m1 5 l3 1", "#e5a877", 1.3);
  if (season() === "winter") {
    line(c, "M26 11L33 8L45 12", "#f3fbff", 3);
    snowPile(c, 33, 14, 0.48);
  }
}

const cabana = modelo((c) => {
  parede(c, 1, (c) => {
    wall(c, -33, 29, "#fff8c4", "#ffe698", "#d69155");
    shape(c, "M-32 -28 H-1 V-23 Q-15 -25 -32 -23 Z", "#e1b782");
    peca(c, "M-29 -21 H-14 V-9 H-29 Z", "#77a597", 1.8);
    shape(c, "M-27 -19 H-16 V-11 H-27 Z", "#475e55");
    line(c, "M-21.5 -19 v8 M-27 -15 h11", "#b9c6a2", 1.3);
    line(c, "M-30 -8 H-13", "#ad7852", 2.1);
    shape(c, "M-33 -4 H0 V0 H-33 Z", "#d1b38c");
  });
  parede(c, -1, (c) => {
    wall(c, 31, 29, "#ffdf8e", "#da965f", "#a45b36");
    peca(
      c,
      "M9 0 V-20 Q16 -25 23 -20 V0 Z",
      light(c, 9, -20, 14, 18, "#153e43", "#22807b", "#11454b"),
      2,
    );
    line(c, "M12 -17 V-4 M16 -19 V-4 M20 -18 V-4", "#497465", 1.2);
    line(c, "M8-1V-20Q16-26 24-20V-2", "#fff1be", 2);
    line(c, "M9-18H21", "#43232180", 2);
    oval(c, 19.5, -10, 1.1, 1.25, 0, "#f4ce82");
  });
  telhado(c, 38, 36, 29, 16);
  peca(c, "M58 87L75 80L81 83V86L64 93L58 90Z", "#ad704a", 1.4);
  shape(c, "M59 87L75 81L80 83L64 90Z", "#ffe1a3");
  // Vaso de barro pousado junto à janela.
  peca(c, "M19 77 Q23 77 27 80 L25 85 Q22 86 19 83 Z", "#b76d46", 1.4);
  shape(
    c,
    "M21 79 Q14 78 14 72 Q21 72 22 78 Q20 71 23 68 Q27 73 24 78 Q28 72 31 74 Q31 79 24 81 Z",
    "#547952",
  );
  oval(c, 17, 73, 1.9, 1.65, 0, "#d6755e");
  oval(c, 24, 70, 1.85, 1.55, 0, "#e98866");
});

function well(c: Context, rear = false) {
  peca(
    c,
    "M21 63 Q50 49 78 64 L77 78 C76 89 42 95 24 83 Q20 80 21 75 Z",
    light(c, 20, 60, 54, 19, "#ffedbb", "#e4ae79", "#92604f"),
  );
  shape(c, "M51 70 Q68 69 77 63 V77 Q74 86 55 88 Z", "#4d303243");
  line(
    c,
    "M22 74 Q49 87 77 73 M31 71 l-1 6 m17 4 -1 7 m13 -17 1 7 m10 -1 -1 6",
    "#92765d",
    1.7,
  );
  peca(
    c,
    "M20 64 C20 51 74 50 79 62 C83 75 32 82 21 68 Z",
    light(c, 21, 54, 56, 19, "#ffefc5", "#ffe09b", "#cc8f5f"),
  );
  peca(
    c,
    "M29 64 C31 57 63 54 70 61 C73 68 40 73 31 68 Q28 67 29 64 Z",
    "#5c6656",
    1.4,
  );
  shape(
    c,
    "M31 66 Q48 60 68 63 Q58 69 36 69 Z",
    light(c, 31, 61, 0, 8, "#224969", "#2192a3", "#9af6de"),
  );
  line(c, "M23 69Q41 79 65 72", "#fff8bf", 1.9);
  line(c, "M36 56L42 60M54 70L58 74M70 63L78 64", "#a36c53", 1.3);
  line(c, "M40 66 l8 -1", "#b2c7a2", 1.1);
  peca(c, "M27 34 L32 36 V63 L27 65 Z", "#b97a4b", 1.7);
  peca(c, "M65 35 L71 32 V63 L66 66 Z", "#ad7244", 1.7);
  line(c, "M31 40 L67 49", tinta, 5);
  line(c, "M31 40 L67 49", "#c99a60", 2.6);
  line(c, "M45 44 l-1 3 m4 -2 -1 3 m4 -2 -1 3 M48 47 v11", "#e4ba78", 1.5);
  line(c, "M28 42V61M66 41V60", "#ffd587", 1.4);
  c.save();
  if (rear) {
    c.translate(98, 0);
    c.scale(-1, 1);
  }
  line(c, "M43 59 Q46 51 51 59", "#644b37", 1.4);
  peca(
    c,
    "M42 59 Q47 61 53 59 L51 66 Q47 68 43 65 Z",
    light(c, 42, 59, 10, 2, "#ebffff", "#99c1d8", "#486581"),
    1.5,
  );
  line(c, "M67 48 l6 2 v6 l4 1", tinta, 2.5);
  c.restore();
  c.save();
  c.translate(3, -15);
  telhado(c, 32, 30, 29, 12);
  c.restore();
}

const poco = modelo(well);
function loft(c: Context) {
  // Lanternim ventilado sobre a cumeeira.
  shape(c, "M37 17L52 18L59 23L46 25Z", "#33233455");
  peca(c, "M37 8L45 11L52 8V18L45 21L37 18Z", "#ffdb99", 1.2);
  shape(c, "M45 11L52 8V18L45 21Z", "#bb7444");
  line(
    c,
    "M39 12L43 13.6M39 14L43 15.6M39 16L43 17.6M47 14L50 12.6M47 16L50 14.6",
    "#563227",
    1.3,
  );
  peca(c, "M34 8L44 1.5L55 8L45 12Z", "#326070", 1.5);
  shape(c, "M36 8L44 2.5L45 11Z", "#83c6c3");
}

export function millTower(c: Context, rear = false) {
  peca(
    c,
    "M34 34 L64 33 L76 81 Q66 90 48 90 Q35 89 26 82 Z",
    light(c, 27, 60, 48, 0, "#fff7c6", "#ffd995", "#ae6944"),
  );
  shape(c, "M55 33 L64 34 L75 81 Q68 86 60 87 Z", "#75403250");
  shape(c, "M33 49 L37 44 L31 79 Q29 83 35 85 L27 82 Z", "#f3deb0");
  line(c, "M32 73 l6 2 m-3 -5 l6 2 M62 73 l7 -2 m-6 5 6 -1", "#b09373", 1.7);
  shape(c, "M33 36Q50 38 65 34L68 44Q49 49 32 41Z", "#521d2f55");
  line(c, "M28 80Q48 91 74 79", "#975034", 3);
  if (!rear) {
    peca(c, "M38 87 V73 Q39 66 44 67 Q49 67 50 74 V89 Z", "#865c3f");
    line(c, "M41 73 v11 m4 -13 v15", "#a97951", 1.2);
  } else {
    peca(c, "M39 57V49Q43 43 48 49V58Z", "#22556b", 1.5);
    line(c, "M43 48V57M39 53H48", "#ffefbe", 1.5);
    line(c, "M39 72L46 73M44 77L51 78M54 64L62 63", "#bb7953", 2);
  }
  peca(
    c,
    "M29 35 Q33 29 37 23 Q41 19 50 11 Q58 16 62 22 L69 33 Q55 43 29 35 Z",
    light(c, 34, 23, 32, 3, "#ff9c48", "#e54e28", "#9a3124"),
  );
  shape(c, "M32 34 Q40 25 49 15 L44 34 Q37 36 32 34 Z", "#e09359");
  line(c, "M51 17 Q57 25 61 33", "#985539", 1.2);
  line(c, "M32 36 Q50 40 67 34", "#8b573b", 2);
  if (season() === "winter") {
    const cap =
      "M30 33Q39 18 50 10Q59 14 68 30Q64 35 59 32Q55 34 47 31Q39 36 30 33Z";
    shape(c, cap, "#c2e0fb");
    line(c, cap, "#6589ab", 1.25);
    shape(c, "M32 32L49 10Q56 12 62 24Q52 26 50 23Q43 28 32 32Z", "#f8fdff");
  }
  if (rear) {
    line(c, "M50 32V40", "#4a3022", 5);
    oval(c, 50, 40, 4, 3, 0, "#603f2d");
    oval(c, 50, 39, 2, 1.5, 0, "#edbb7d");
    return;
  }
}

export function millRotor(c: Context, angle: number, rear = false) {
  c.save();
  c.lineJoin = c.lineCap = "round";
  c.translate(48, 41);
  c.transform(1, 0.12, 0, 0.94, 0, 0);
  c.rotate(-0.55 + (rear ? -angle : angle));
  for (let pa = 0; pa < 4; pa++) {
    peca(
      c,
      "M-1 -11 L-7 -13 L-9 -35 L-1 -36 Z",
      light(c, -8, -20, 8, 0, "#fff9c4", "#ffdf8f", "#c78243"),
      1.6,
    );
    line(c, "M-6.5 -19 l5.5 -1 m-6 -6 6 -1 m-7 -6 7 -1", "#b78956", 1.2);
    line(c, "M0 -1 V-37", tinta, 3.4);
    line(c, "M0 -4 V-37", "#b28252", 1.45);
    c.rotate(Math.PI / 2);
  }
  oval(c, 0, 0, 4.5, 4.5, 0, tinta);
  oval(c, -0.45, -0.6, 2.7, 2.7, 0, "#d7a064");
  c.restore();
}

const moinho = modelo((c) => {
  millTower(c);
  millRotor(c, 0);
});

export const buildings: Record<string, Drawing> = {
  galinheiro: chickenCoop(false),
  estabulo,
  celeiro,
  oficina,
  cabana,
  poco,
  moinho,
};

// A face de serviço usa a mesma fundação e a mesma cumeeira da fachada.
function rearWindow(c: Context, x: number, y: number) {
  c.save();
  c.translate(x, y);
  peca(c, "M-6-6H6V5H-6Z", "#fbe4ab", 1.4);
  shape(
    c,
    "M-4-4H4V3H-4Z",
    light(c, 0, -4, 0, 7, "#252538", "#3e6773", "#a0d5d7"),
  );
  line(c, "M0-4V3M-7 6H7", "#d2985b", 1.6);
  c.restore();
}

const stableBack = modelo((c) => {
  parede(c, 1, (c) => {
    wall(c, -42, 34, "#e09149", "#c5773d", "#773721");
    for (let x = -39; x < 0; x += 5) line(c, `M${x}-30V-2`, "#86412b", 1.2);
    for (const x of [-31, -12]) rearWindow(c, x, -18);
    line(c, "M-41-5H-1M-22-30V-2", "#ffca76", 2);
  });
  parede(c, -1, (c) => {
    wall(c, 38, 34, "#be713d", "#945231", "#5f342c");
    line(c, "M3-30L34-4M3-4L34-30", "#532e21", 4);
    line(c, "M3-30L34-4M3-4L34-30", "#df9651", 2.3);
    line(c, "M2-31V-2H36V-31", "#d48747", 3);
  });
  telhado(c, 46, 43, 34, 16);
});

const barnBack = modelo((c) => {
  parede(c, 1, (c) => {
    wall(c, -35, 40, "#ff8550", "#dd432f", "#97252a");
    for (let x = -29; x < 0; x += 6) line(c, `M${x}-38V-3`, "#853633", 1.3);
    line(c, "M-33-37V-2H-2V-37", "#ffdf97", 3);
    rearWindow(c, -13, -22);
  });
  parede(c, -1, (c) => {
    wall(c, 36, 40, "#dc5431", "#af2726", "#77222b");
    for (let x = 6; x < 36; x += 6) line(c, `M${x}-38V-3`, "#79242a", 1);
    line(c, "M3-33V-2H34V-33M3-17H34", "#f7bd73", 2.2);
    rearWindow(c, 18, -26);
    line(c, "M4-16L17-3L32-16", "#ebc58a", 2);
  });
  telhado(c, 40, 40, 40, 18, true);
  loft(c);
});

const forgeBack = modelo((c) => {
  parede(c, 1, (c) => {
    wall(c, -37, 32, "#ffe593", "#e89551", "#ac502d");
    line(c, "M-31-12h6m-2 5h7M-11-20h7m-11 4h4", "#bc5b36", 2.2);
    rearWindow(c, -24, -20);
  });
  parede(c, -1, (c) => {
    wall(c, 37, 32, "#ef9956", "#bb623b", "#823734");
    peca(c, "M6-3V-23H31V-3Z", "#402333");
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 3; j++) {
        const x = 11 + i * 7,
          y = -7 - j * 6;
        oval(c, x, y, 3.5, 3.1, 0, "#8a4833");
        oval(c, x - 0.5, y - 0.5, 2.5, 2, 0, "#eda65f");
      }
  });
  c.save();
  c.translate(30, 2);
  chimney(c);
  c.restore();
  telhado(c, 42, 41, 32, 13, true);
});

const houseBack = modelo((c) => {
  parede(c, 1, (c) => {
    wall(c, -33, 29, "#fff8c4", "#ffe698", "#d69155");
    rearWindow(c, -18, -16);
    line(c, "M-29-21V-12M-7-21V-12", "#20807a", 4);
  });
  parede(c, -1, (c) => {
    wall(c, 31, 29, "#ffdf8e", "#da965f", "#a45b36");
    rearWindow(c, 16, -15);
    line(c, "M8-8H24", "#17664e", 3);
    for (const x of [10, 15, 20]) oval(c, x, -9, 2, 2, 0, "#f35740");
  });
  telhado(c, 38, 36, 29, 16);
});

export const rearBuildings: Record<string, Drawing> = {
  galinheiro: chickenCoop(true),
  estabulo: stableBack,
  celeiro: barnBack,
  oficina: forgeBack,
  cabana: houseBack,
  poco: modelo((c) => well(c, true)),
  moinho: modelo((c) => {
    millRotor(c, 0, true);
    millTower(c, true);
  }),
};
