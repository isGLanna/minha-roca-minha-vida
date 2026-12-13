import { season } from "../../engine/seasons.ts";
import { roofCover, snowPile } from "./landscape.ts";
import { line, oval, shape } from "./shapes.ts";

type Context = CanvasRenderingContext2D;
type Drawing = (c: Context) => void;

const tinta = "#55341f";
const inclinacao = 0.416;

function peca(c: Context, d: string, cor: string, espessura = 2.2) {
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
) {
  const beiral = 50;
  const base = 90 - altura;
  const meiaAgua = largura / 2;
  const cumeeira = base - meiaAgua * inclinacao - empena;
  const fundo = comprimento * inclinacao;
  const topo = beiral + meiaAgua;
  const ponta = beiral + largura;
  // A água distante passa por trás da empena e só aparece junto à cumeeira.
  peca(
    c,
    `M${topo - comprimento} ${cumeeira - fundo} L${ponta - comprimento} ${base - largura * inclinacao - fundo} L${ponta} ${base - largura * inclinacao} L${topo} ${cumeeira} Z`,
    "#a85539",
  );
  peca(
    c,
    `M${beiral} ${base + 2} L${topo} ${cumeeira} L${ponta} ${base - largura * inclinacao + 2} Z`,
    "#ce9660",
  );
  line(c, `M${topo} ${cumeeira + 3} v${empena - 4}`, "#945937", 2);
  peca(
    c,
    `M${beiral - comprimento} ${base - fundo} L${topo - comprimento} ${cumeeira - fundo} L${topo} ${cumeeira} L${beiral} ${base} Z`,
    "#d97d4c",
  );
  // Fileiras de telhas em coordenadas do pano inclinado.
  const ponto = (u: number, v: number) =>
    `${topo - comprimento + comprimento * u - meiaAgua * v} ${cumeeira - fundo + fundo * u + (base - cumeeira) * v}`;
  for (const v of [0.36, 0.69]) {
    shape(
      c,
      `M${ponto(0, v)} L${ponto(1, v)} L${ponto(1, v + 0.1)} L${ponto(0, v + 0.1)} Z`,
      "#c46940",
    );
    line(
      c,
      `M${ponto(0.02, v + 0.08)} L${ponto(0.98, v + 0.08)}`,
      "#aa5938",
      0.8,
    );
  }
  for (let n = 1; n < 8; n++) {
    const u = n / 8;
    line(
      c,
      `M${ponto(u, 0.04)} Q${ponto(u - 0.018, 0.51)} ${ponto(u, 0.98)}`,
      "#b15c38",
      1.4,
    );
    line(
      c,
      `M${ponto(u + 0.031, 0.09)} L${ponto(u + 0.024, 0.33)} M${ponto(u + 0.025, 0.49)} L${ponto(u + 0.022, 0.64)}`,
      "#f3a86b",
      1.3,
    );
  }
  const testeira = `M${beiral - comprimento} ${base - fundo} L${beiral} ${base} L${topo} ${cumeeira} L${ponta} ${base - largura * inclinacao}`;
  line(c, testeira, tinta, 3.9);
  line(c, testeira, "#bf663e", 1.7);
  const espigao = `M${ponto(0, 0)} L${ponto(1, 0)}`;
  line(c, espigao, tinta, 4.4);
  line(c, espigao, "#ef9c60", 2.4);
  roofCover(c, ponto, ponta, base - largura * inclinacao);
}

const estabulo = modelo((c) => {
  parede(c, 1, (c) => {
    peca(c, "M-42 -34 H0 V0 H-42 Z", "#915e40");
    shape(c, "M-40 -29 H-2 V-9 H-40 Z", "#67472f");
    shape(
      c,
      "M-39 -24 Q-34 -27 -28 -25 V-15 H-39 Z M-23 -24 Q-17 -27 -12 -24 V-14 H-23 Z",
      "#805638",
    );
    // As duas cancelas deixam à vista o interior de cada baia.
    for (const x of [-40, -20]) {
      c.save();
      c.translate(x, 0);
      peca(c, "M0 -14 H17 V-2 H0 Z", "#bf8550", 1.65);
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
    peca(c, "M0 -34 H38 V0 H0 Z", "#a67047");
    line(c, "M6 -27 V-3 M29 -27 V-3 M34 -28 V-4", "#865534", 1.3);
    peca(c, "M4 -26 Q14 -30 25 -26 V-1 H4 Z", "#62452e");
    shape(
      c,
      "M5 -6 Q6 -14 10 -12 Q12 -18 15 -15 Q19 -20 21 -13 Q25 -12 24 -5 L23 -2 H5 Z",
      "#e7ba5c",
    );
    line(c, "M8 -6 l3 -6 m2 7 l3 -8 m1 7 l4 -5", "#f8de8a", 1.2);
    peca(c, "M2 -8 L26 -8 L24 -1 H4 Z", "#bc8250", 1.6);
    line(c, "M1 -9 H27", "#f0bd7d", 2);
    peca(c, "M28 -20 H36 V-12 H28 Z", "#785640", 1.4);
    line(c, "M29 -15 H35", "#cb945d", 1.35);
    peca(c, "M0 -34 H39 V-30 H0 Z", "#a76d40", 1.5);
  });
  telhado(c, 46, 43, 34, 16);
  const ferradura = "M68.5 38 Q66.5 45 71 44 Q75.5 43 74 36.5";
  line(c, ferradura, tinta, 3.2);
  line(c, ferradura, "#bac2a9", 1.5);
});

const celeiro = modelo((c) => {
  parede(c, 1, (c) => {
    peca(c, "M-35 -40 H0 V0 H-35 Z", "#b95741");
    for (const x of [-30, -24, -18, -12, -6]) {
      line(c, `M${x} -38 V-2`, "#914935", 1.3);
      line(c, `M${x + 1.7} -35 v10`, "#d97b53", 1);
    }
    peca(c, "M-31 -28 H-16 V-15 H-31 Z", "#f3cf8d", 1.8);
    shape(c, "M-28 -25 H-19 V-18 H-28 Z", "#4d6358");
    line(c, "M-24 -25 V-18", "#e1b379", 1.5);
    shape(c, "M-35 -4 H0 V0 H-35 Z", "#edc88e");
  });
  parede(c, -1, (c) => {
    peca(c, "M0 -40 H36 V0 H0 Z", "#a24e3b");
    peca(c, "M4 -31 H32 V0 H4 Z", "#ebc58a");
    peca(c, "M7 -28 H29 V-1 H7 Z", "#9b5337", 1.5);
    line(c, "M18 -28 V-1", "#633d2a", 1.5);
    line(c, "M9 -25 L27 -4 M27 -25 L9 -4", "#e8bc80", 3.3);
    line(c, "M9 -26 H27 M8 -3 H28", "#efce94", 2.3);
    peca(c, "M13 -39 H23 V-34 H13 Z", "#624434", 1.4);
  });
  telhado(c, 40, 40, 40, 18);
  peca(c, "M64 36 Q68 29 74 24 L78 29 L78 34 L64 40 Z", "#e3b980", 1.4);
  shape(c, "M68 34 L74 28 L75 32 L68 36 Z", "#644735");
});

const oficina = modelo((c) => {
  parede(c, 1, (c) => {
    peca(c, "M-37 -32 H0 V0 H-37 Z", "#e9b277");
    peca(c, "M-34 -27 H-8 V-3 H-34 Z", "#5c5545");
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
    peca(c, "M0 -32 H37 V0 H0 Z", "#bf895c");
    peca(c, "M8 -3 V-18 Q8 -26 16 -26 Q24 -26 24 -18 V-3 Z", "#95694d");
    peca(c, "M11 -5 V-17 Q11 -22 16 -22 Q21 -22 21 -17 V-5 Z", "#5b4132", 1.3);
    shape(
      c,
      "M12 -6 Q10 -11 14 -14 Q14 -10 16 -12 Q17 -13 17 -16 Q22 -11 19 -6 Z",
      "#f4a949",
    );
    shape(c, "M14 -6 Q16 -8 17 -11 Q19 -8 17 -6 Z", "#ffe097");
    line(c, "M28 -24 h6 m-3 4 h5 M3 -10 h4", "#a37253", 1.4);
  });
  telhado(c, 42, 41, 32, 13);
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
});

const cabana = modelo((c) => {
  parede(c, 1, (c) => {
    peca(c, "M-33 -29 H0 V0 H-33 Z", "#f2d69c");
    shape(c, "M-32 -28 H-1 V-23 Q-15 -25 -32 -23 Z", "#e1b782");
    peca(c, "M-29 -21 H-14 V-9 H-29 Z", "#77a597", 1.8);
    shape(c, "M-27 -19 H-16 V-11 H-27 Z", "#475e55");
    line(c, "M-21.5 -19 v8 M-27 -15 h11", "#b9c6a2", 1.3);
    line(c, "M-30 -8 H-13", "#ad7852", 2.1);
    shape(c, "M-33 -4 H0 V0 H-33 Z", "#d1b38c");
  });
  parede(c, -1, (c) => {
    peca(c, "M0 -29 H31 V0 H0 Z", "#d9b786");
    peca(c, "M9 0 V-20 Q16 -25 23 -20 V0 Z", "#608b7d", 2);
    line(c, "M12 -17 V-4 M16 -19 V-4 M20 -18 V-4", "#497465", 1.2);
    oval(c, 19.5, -10, 1.1, 1.25, 0, "#f4ce82");
  });
  telhado(c, 38, 36, 29, 16);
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

const poco = modelo((c) => {
  peca(
    c,
    "M21 63 Q50 49 78 64 L77 78 C76 89 42 95 24 83 Q20 80 21 75 Z",
    "#c2a07d",
  );
  shape(c, "M51 70 Q68 69 77 63 V77 Q74 86 55 88 Z", "#a5856c");
  line(
    c,
    "M22 74 Q49 87 77 73 M31 71 l-1 6 m17 4 -1 7 m13 -17 1 7 m10 -1 -1 6",
    "#92765d",
    1.7,
  );
  peca(c, "M20 64 C20 51 74 50 79 62 C83 75 32 82 21 68 Z", "#ead0a2");
  peca(
    c,
    "M29 64 C31 57 63 54 70 61 C73 68 40 73 31 68 Q28 67 29 64 Z",
    "#5c6656",
    1.4,
  );
  shape(c, "M31 66 Q48 60 68 63 Q58 69 36 69 Z", "#68958a");
  line(c, "M40 66 l8 -1", "#b2c7a2", 1.1);
  peca(c, "M27 34 L32 36 V63 L27 65 Z", "#b97a4b", 1.7);
  peca(c, "M65 35 L71 32 V63 L66 66 Z", "#ad7244", 1.7);
  line(c, "M31 40 L67 49", tinta, 5);
  line(c, "M31 40 L67 49", "#c99a60", 2.6);
  line(c, "M45 44 l-1 3 m4 -2 -1 3 m4 -2 -1 3 M48 47 v11", "#e4ba78", 1.5);
  line(c, "M43 59 Q46 51 51 59", "#644b37", 1.4);
  peca(c, "M42 59 Q47 61 53 59 L51 66 Q47 68 43 65 Z", "#9ba69a", 1.5);
  line(c, "M67 48 l6 2 v6 l4 1", tinta, 2.5);
  c.save();
  c.translate(3, -15);
  telhado(c, 32, 30, 29, 12);
  c.restore();
});

const moinho = modelo((c) => {
  peca(c, "M34 34 L64 33 L76 81 Q66 90 48 90 Q35 89 26 82 Z", "#e8ce99");
  shape(c, "M55 33 L64 34 L75 81 Q68 86 60 87 Z", "#c1a179");
  shape(c, "M33 49 L37 44 L31 79 Q29 83 35 85 L27 82 Z", "#f3deb0");
  line(c, "M32 73 l6 2 m-3 -5 l6 2 M62 73 l7 -2 m-6 5 6 -1", "#b09373", 1.7);
  peca(c, "M38 87 V73 Q39 66 44 67 Q49 67 50 74 V89 Z", "#865c3f");
  line(c, "M41 73 v11 m4 -13 v15", "#a97951", 1.2);
  peca(
    c,
    "M29 35 Q33 29 37 23 Q41 19 50 11 Q58 16 62 22 L69 33 Q55 43 29 35 Z",
    "#bb6546",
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
  c.save();
  c.translate(48, 41);
  c.transform(1, 0.12, 0, 0.94, 0, 0);
  c.rotate(-0.55);
  for (let pa = 0; pa < 4; pa++) {
    peca(c, "M-1 -11 L-7 -13 L-9 -35 L-1 -36 Z", "#f2d793", 1.6);
    line(c, "M-6.5 -19 l5.5 -1 m-6 -6 6 -1 m-7 -6 7 -1", "#b78956", 1.2);
    line(c, "M0 -1 V-37", tinta, 3.4);
    line(c, "M0 -4 V-37", "#b28252", 1.45);
    c.rotate(Math.PI / 2);
  }
  oval(c, 0, 0, 4.5, 4.5, 0, tinta);
  oval(c, -0.45, -0.6, 2.7, 2.7, 0, "#d7a064");
  c.restore();
});

export const buildings: Record<string, Drawing> = {
  estabulo,
  celeiro,
  oficina,
  cabana,
  poco,
  moinho,
};
