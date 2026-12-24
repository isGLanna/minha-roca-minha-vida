import { season } from "../../engine/seasons.ts";
import { foliage, snowPile } from "./landscape.ts";
import { line, oval, shape } from "./shapes.ts";

type Context = CanvasRenderingContext2D;
type Drawing = (c: Context) => void;

const tinta = "#55341f";
const inclinacao = 0.416;

function icone(pintar: Drawing): Drawing {
  return (c) => {
    c.save();
    c.lineCap = "round";
    c.lineJoin = "round";
    pintar(c);
    c.restore();
  };
}

function peca(c: Context, d: string, cor: string, largura = 2.6) {
  shape(c, d, cor);
  line(c, d, tinta, largura);
}

const feno = icone((c) => {
  const fardo =
    "M10 37Q8 34 14 32L36 23Q41 20 46 24L86 40Q93 41 90 48L91 58L89 62Q94 74 86 76L64 85Q58 89 53 85L33 77L30 78L13 70Q7 69 10 62L9 52L11 50Z";
  shape(c, fardo, "#f6b733");
  shape(c, "M10 35Q10 33 15 32L37 23Q41 21 46 24L89 42L60 56Z", "#ffe679");
  shape(c, "M59 55L90 42L91 58L89 62Q94 74 86 76L60 87Z", "#d98a23");
  shape(
    c,
    "M10 59L15 64L15 61L35 71L34 67L54 77L59 75L60 87L34 76L30 78L11 69Z",
    "#df9323",
  );
  line(
    c,
    "M13 38L30 45M40 49L54 55M17 34L31 28M45 29L57 34M54 45L68 39",
    "#fff6ac",
    3,
  );
  line(
    c,
    "M15 46L21 49M26 54L40 60M14 56L32 64M42 69L54 74M51 61L56 63M27 34L40 39M64 46L72 42",
    "#ce7922",
    2,
  );
  line(
    c,
    "M64 58L69 54M73 56L83 50M73 62L81 57M64 69L69 66M72 73L84 65M65 78L69 75",
    "#ffd556",
    2.8,
  );
  line(c, "M60 55L89 43M60 55L60 84", "#a75d23", 1.9);
  line(c, fardo, tinta, 2.9);
  for (const x of [23, 46]) {
    c.save();
    c.translate(x, 35 + (x - 10) * inclinacao);
    peca(
      c,
      "M-2 33Q-4 17-2-1L28-14L34-12L3 1Q1 18 3 35Q1 36-2 33Z",
      "#b67842",
      2.2,
    );
    line(c, "M0 0L29-12M0 3L0 11M0 17L0 25", "#ffe1a0", 1.9);
    c.restore();
  }
  if (season() === "winter") {
    const cap =
      "M10 34Q7 29 22 25Q29 18 41 19L84 36Q92 38 90 44L65 54Q56 59 51 51L33 45Q25 47 23 42Q11 42 10 34Z";
    shape(c, cap, "#c3ddf4");
    line(c, cap, "#7594b4", 1.7);
    shape(c, "M11 33Q26 19 42 20L83 37Q65 41 57 48Q39 47 11 33Z", "#fff");
  }
  foliage(c, 19, 76, 0.87);
});

// A origem de cada mourão fica no centro de sua base.
function mourao(c: Context, x: number, y: number) {
  c.save();
  c.translate(x, y);
  peca(c, "M-5-28L0-31L5-28V0L0 2L-5 0Z", "#d99450");
  shape(c, "M0-26L4-28V-1L0 1Z", "#9f6039");
  peca(c, "M-5-28L0-31L5-28L0-25Z", "#ffdc95", 1.8);
  line(c, "M-2.5-23V-17M-2.5-13V-6", "#f7c37c", 1.6);
  oval(c, 0, -19, 1.35, 1.35, 0, tinta);
  oval(c, 0, -8, 1.35, 1.35, 0, tinta);
  if (season() === "winter") snowPile(c, 0, -28, 0.55);
  c.restore();
}

function travessas(
  c: Context,
  x: number,
  y: number,
  largura: number,
  sentido: 1 | -1,
  cancela = false,
) {
  c.save();
  c.transform(largura / 39, (sentido * inclinacao * largura) / 39, 0, 1, x, y);
  for (const h of [-22, -11]) {
    c.save();
    c.translate(0, h);
    peca(
      c,
      "M0 0H39V6H0Z",
      cancela ? "#f4c985" : sentido === 1 ? "#d99555" : "#b57845",
      2.4,
    );
    line(c, "M4 1.8H34", cancela ? "#fff1bc" : "#efbc78", 1.5);
    line(c, "M9 4H15M24 4H27", "#975632", 1);
    if (season() === "winter") {
      line(c, "M1 0H38", "#abcee5", 4);
      line(c, "M1-1H20Q23-3 29-1H38", "#fffeff", 2.8);
    }
    c.restore();
  }
  if (cancela) {
    peca(c, "M4-10L33-22L35-17L6-5Z", "#efbb74", 1.9);
    line(c, "M7-10L32-20", "#ffe2a3", 1.6);
  }
  c.restore();
}

const cerca = icone((c) => {
  const base = 85 - 74 * inclinacao;
  c.translate(13, base);
  const escala = 1.2;
  c.scale(escala, escala);
  const vao = 74 / escala;
  travessas(c, 0, 0, vao / 2, 1);
  travessas(c, vao / 2, (vao / 2) * inclinacao, vao / 2, 1);
  for (const x of [0, vao / 2, vao]) {
    mourao(c, x, x * inclinacao);
    foliage(c, x, x * inclinacao + 2, 0.67);
  }
});

// Cada lado tem quatro vãos. A porteira ocupa os dois vãos centrais.
function railSide(
  c: Context,
  x: number,
  y: number,
  direction: 1 | -1,
  gate: boolean,
) {
  const step = 36;
  const rise = step * inclinacao * direction;
  for (let i = 0; i < 4; i++) {
    if (gate && (i === 1 || i === 2)) continue;
    travessas(c, x + i * step, y + i * rise, step, direction);
  }
  if (gate) {
    c.save();
    c.transform(1, direction * inclinacao, 0, 1, x + step, y + rise);
    for (const h of [-25, -16, -7]) {
      c.save();
      c.translate(0, h);
      peca(c, "M4 0H68V5H4Z", "#dea05a", 1.7);
      line(c, "M6 1H66", "#ffdf91", 1.3);
      c.restore();
    }
    peca(c, "M8-6L62-25 65-21 11-2Z", "#ffcd79", 1.6);
    for (const shift of [4, 62]) {
      c.save();
      c.translate(shift, 0);
      peca(c, "M0-27H6V0H0Z", "#c78247", 1.6);
      line(c, "M1-25V-3", "#f7bb72", 1.2);
      c.restore();
    }
    for (const h of [-22, -5]) {
      c.save();
      c.translate(0, h);
      peca(c, "M1-2H16L18 0L16 2H1Z", "#586269", 1.2);
      oval(c, 14, 0, 1, 1, 0, "#ced6cb");
      c.restore();
    }
    peca(c, "M58-17H72V-13H58Z", "#49535c", 1.3);
    line(c, "M61-16H69", "#d3dbd7", 1);
    c.restore();
  }
  for (const i of [1, 2, 3]) {
    if (gate && i === 2) continue;
    mourao(c, x + i * step, y + i * rise);
  }
}

function trough(c: Context) {
  c.save();
  c.translate(52, -18);
  oval(c, 0, 4, 32, 8, -0.36, "#58291844");
  peca(c, "M-30-5L9-21L29-13L25-1L-8 13L-26 6Z", "#79533a", 1.8);
  shape(c, "M-9 3L28-12L25-1L-8 12Z", "#a56d40");
  line(c, "M-6 5L24-7M-5 9L22-2", "#dca869", 1.6);
  peca(c, "M-30-5L9-21L29-13L-10 3Z", "#ebbe81", 1.6);
  shape(c, "M-24-5L9-18L23-13L-10 0Z", "#285162");
  shape(c, "M-20-4L13-17L23-13L-10 0Z", "#56bcce");
  line(c, "M-11-5L-3-8M5-10L14-14", "#d9fffa", 1.8);
  line(c, "M-3 2V9M20-8L18-1", "#4f4542", 3);
  c.restore();
}

function pen(c: Context, rear: boolean) {
  // A base do desenho coincide com o centro dos quatro quadrados do mapa.
  c.translate(50, 55);
  c.scale(100 / 308, 100 / 308);
  const depth = 144 * inclinacao;
  shape(c, "M-147 1L0-61L147 1L0 63Z", "#866238");
  const ground = c.createLinearGradient(0, -60, 0, 60);
  ground.addColorStop(0, "#ba844d");
  ground.addColorStop(0.55, "#e5b86c");
  ground.addColorStop(1, "#bc8349");
  shape(c, "M-144 0L0-60L144 0L0 60Z", ground);
  shape(
    c,
    "M-115 0Q-38-37 18-35L86-8Q111-1 62 14L7 38Q-9 40-53 24Z",
    "#edc47c",
  );
  for (let i = 0; i < 96; i++) {
    const x = ((i * 73) % 245) - 122;
    const y = (((i * 31) % 89) / 89 - 0.5) * (132 - Math.abs(x)) * 0.78;
    oval(
      c,
      x,
      y,
      1 + (i % 5),
      0.6 + (i % 2) * 0.45,
      i % 2 ? 0.38 : -0.38,
      i % 3 ? "#93603955" : "#fff0a7b0",
    );
  }
  shape(c, "M-144 0L0-60L144 0L128 6L0-48L-131 6Z", "#52281044");
  railSide(c, -144, 0, -1, rear);
  railSide(c, 0, -depth, 1, false);
  mourao(c, 0, -depth);
  trough(c);
  c.save();
  c.translate(-62, -47);
  c.scale(0.49, 0.49);
  feno(c);
  c.restore();
  for (let i = 0; i < 18; i++)
    oval(c, -65 + ((i * 19) % 43), -5 + (i % 8), 4, 0.9, i * 0.7, "#e3a62c");
  for (const x of [-120, -91, 108, 126])
    foliage(c, x, (144 - Math.abs(x)) * inclinacao - 2, 0.8);
  railSide(c, -144, 0, 1, !rear);
  railSide(c, 0, depth, -1, false);
  mourao(c, -144, 0);
  mourao(c, 144, 0);
  mourao(c, 0, depth);
  for (const x of [-142, -109, -12, 7, 72, 141])
    foliage(c, x, (144 - Math.abs(x)) * inclinacao + 1, 0.56);
}
const curral = icone((c) => pen(c, false));
export const rearPen = icone((c) => pen(c, true));

function pedra(c: Context, x: number, y: number, escala: number) {
  c.save();
  c.translate(x, y);
  c.scale(escala, escala);
  peca(c, "M-8 0Q-7-6-2-6Q6-8 8 0Q8 5 0 5Q-8 5-8 0Z", "#918780", 2.2);
  shape(c, "M-6-1Q-4-7 2-5L5-2L1 1H-5Z", "#c8bfa9");
  line(c, "M-4-2L-1-3", "#f1e3c7", 1.7);
  if (season() === "winter") snowPile(c, 0, -3, 0.7);
  c.restore();
}

function lenha(c: Context, sentido: 1 | -1) {
  c.save();
  c.translate(50, 69);
  c.scale(sentido, 1);
  peca(c, "M-29-6Q-35-13-25-19L30 4L24 16Z", "#985432");
  line(c, "M-16-9L15 4M1 2L9 5", "#cd7840", 2);
  peca(c, "M29 3C37 6 32 20 24 16C16 13 21 0 29 3Z", "#eeb979", 2.4);
  line(c, "M28 7Q24 8 26 12", "#a56a39", 2);
  c.restore();
}

const fogueira = icone((c) => {
  pedra(c, 16, 66, 1.03);
  pedra(c, 84, 66, 1.05);
  pedra(c, 30, 56, 0.92);
  pedra(c, 70, 56, 1.12);
  lenha(c, -1);
  lenha(c, 1);
  pedra(c, 42, 83, 0.83);
  pedra(c, 56, 83, 1.05);
  c.translate(0, -2);
  const chama =
    "M47 71C25 69 19 52 30 33Q31 42 36 43C32 28 48 23 45 9Q63 21 59 39Q66 35 67 27C83 49 74 72 47 71Z";
  peca(c, chama, "#ec5422", 2.9);
  shape(
    c,
    "M47 69Q26 65 31 47L39 53Q36 41 46 31L50 22Q58 33 54 49Q64 46 68 39Q74 66 51 69Z",
    "#ff9d18",
  );
  shape(
    c,
    "M47 69Q35 64 38 55L43 58Q42 49 50 40L56 56L62 51Q63 65 53 69Z",
    "#ffdf3f",
  );
  shape(c, "M47 68Q43 64 50 54Q58 63 53 68Z", "#fffac1");
  line(c, "M42 41Q42 38 46 34", "#ffe861", 2.4);
  peca(c, "M32 26Q25 22 31 14Q38 22 32 26Z", "#ffb723", 2);
  oval(c, 67, 18, 2.5, 3.5, 0.3, "#ff8726");
});

const lagoa = icone((c) => {
  const margem =
    "M8 64C6 53 21 51 29 46Q48 34 68 47C75 52 94 52 92 66Q91 77 71 81Q53 91 32 84Q9 80 8 64Z";
  const frozen = season() === "winter";
  const dry = season() === "autumn";
  peca(c, margem, frozen ? "#85a9cc" : "#bd8548", 2.6);
  shape(
    c,
    "M10 65Q7 55 29 48Q48 36 68 49Q92 55 90 65Q83 79 56 81Q18 83 10 65Z",
    frozen ? "#f6fcff" : dry ? "#e8aa39" : "#accc54",
  );
  peca(
    c,
    "M15 64C14 55 28 55 39 48Q49 43 64 52C73 56 89 55 85 67Q77 77 55 78Q23 79 15 64Z",
    "#258ba0",
    2.1,
  );
  shape(
    c,
    "M17 65Q18 58 33 57Q51 47 66 57Q80 58 84 65Q78 76 55 77Q25 78 17 65Z",
    "#46c5d4",
  );
  shape(c, "M26 70C48 76 56 56 81 66Q71 76 47 76Q34 76 26 70Z", "#82e5df");
  line(c, "M34 65Q41 67 48 65M51 72H58M60 61H65M69 69H75", "#e3fff1", 2.2);
  if (frozen) {
    shape(
      c,
      "M15 64C14 55 28 55 39 48Q49 43 64 52C73 56 89 55 85 67Q77 77 55 78Q23 79 15 64Z",
      "#c6eaffde",
    );
    shape(
      c,
      "M22 69L52 48L64 53L32 74Z M41 76L71 55L75 56L47 77Z",
      "#ffffff87",
    );
    line(c, "M64 66l8-5M68 68l9-6M38 62l4-3", "#fff", 2);
  }
  line(c, "M29 54L22 27M31 54L33 34", "#455428", 2.3);
  for (const d of ["M22 29L19 20", "M33 36L34 28"]) {
    line(c, d, tinta, 6.4);
    line(c, d, "#b36b32", 3.1);
  }
  peca(
    c,
    "M22 56Q21 44 11 37Q22 37 28 50Q30 42 42 37Q34 46 33 56Z",
    dry ? "#cb7129" : frozen ? "#a09387" : "#79b837",
    2,
  );
  pedra(c, 21, 54, 0.91);
  pedra(c, 31, 55, 0.68);
  pedra(c, 80, 76, 0.86);
  pedra(c, 70, 80, 0.72);
  if (frozen) {
    snowPile(c, 47, 82, 1.65);
    snowPile(c, 70, 55, 1.15);
    return;
  }
  if (dry) {
    foliage(c, 47, 62, 0.7);
    foliage(c, 64, 74, 0.75);
    return;
  }
  peca(c, "M62 57L50 58C48 49 78 46 77 55Q75 61 54 61Z", "#7bc838", 1.9);
  peca(c, "M28 70L21 67Q19 72 31 74C44 74 44 65 27 66Z", "#99db46", 1.8);
  peca(c, "M63 54Q54 47 62 35Q72 45 63 54Z", "#ffb4cd", 2);
  peca(
    c,
    "M63 54Q51 55 49 42Q60 43 63 50Q66 43 76 42Q74 54 63 54Z",
    "#f4789d",
    2,
  );
  line(c, "M54 46L58 48M68 48L72 46", "#ffe1db", 2.3);
  oval(c, 63, 52, 4, 2.6, 0, "#ffda51");
});

const adubo = icone((c) => {
  peca(
    c,
    "M39 29Q30 25 28 14Q31 8 41 13Q50 5 58 12Q67 9 72 15L61 29Z",
    "#efc280",
  );
  line(c, "M41 14L46 23M60 15L55 23", "#ac683a", 2.8);
  const saco =
    "M39 28H60C77 40 85 61 80 75Q87 89 72 85Q50 92 28 85Q12 89 20 75C14 58 23 41 39 28Z";
  shape(c, saco, "#f5d38f");
  shape(
    c,
    "M60 29Q86 58 80 75Q87 89 72 85Q50 92 28 85Q12 89 20 75Q39 89 65 76Q78 61 60 29Z",
    "#c0844f",
  );
  shape(c, "M19 69Q15 51 40 29Q30 45 31 64Z", "#ffe9b7");
  line(c, "M20 75L29 71M80 75L73 72M49 29L45 36M56 29L59 34", "#a36038", 2.2);
  line(c, saco, tinta, 3);
  peca(c, "M37 23Q50 25 62 23Q68 26 62 30Q50 32 37 30Q32 27 37 23Z", "#a65735");
  line(c, "M40 26L52 27", "#f19c63", 1.9);
  oval(c, 49, 58, 21, 20, 0, "#fff3c6");
  line(c, "M49 69Q49 50 60 48M50 62L41 55", "#485023", 3);
  peca(c, "M50 57Q47 44 64 44Q66 58 50 57Z", "#69b636", 2.2);
  peca(c, "M49 62Q34 64 33 51Q48 49 49 62Z", "#94cf40", 2.2);
  line(c, "M54 52L59 48M38 54L42 56", "#d9f774", 2);
  shape(c, "M36 71Q48 59 62 71Q50 81 36 71Z", "#995833");
  line(c, "M42 70L46 69", "#e6ad64", 2);
});

const gasolina = icone((c) => {
  peca(
    c,
    "M36 31L46 16Q49 12 55 13L74 14Q83 15 83 23V39L74 35V25Q74 23 71 23L55 22Q53 22 52 25L47 33Z",
    "#d94431",
    3,
  );
  line(c, "M49 18Q51 15 57 16L72 17", "#ff9570", 2.6);
  peca(c, "M23 35L17 24L31 17L39 30Z", "#ae3624");
  peca(c, "M16 28L12 20Q12 17 16 16L27 10Q30 9 32 12L36 19Z", "#50515a", 2.8);
  line(c, "M17 20L19 23M22 17L24 20M27 14L29 17", "#acb3ac", 2);
  const galao =
    "M15 40Q15 36 20 33L35 26L78 30Q86 30 86 38L85 76Q85 81 80 82L69 87Q66 88 61 88L22 85Q15 84 15 78Z";
  shape(c, galao, "#ef4931");
  shape(c, "M16 38L35 26L80 30L67 38Z", "#ff7953");
  shape(c, "M68 38L83 32Q86 34 86 39L85 77Q85 81 80 82L68 87Z", "#a42c27");
  shape(c, "M16 73L22 79L68 82V87L21 84Q16 83 16 78Z", "#cb3327");
  line(c, "M20 42Q20 38 27 38L60 40M20 48V57", "#ff9e71", 3);
  line(c, "M67 85L68 42Q68 37 74 35L81 32M77 46V72", "#862f25", 2.4);
  line(c, "M25 46L57 77M25 75L57 48", "#b42b26", 5);
  line(c, "M25 44L57 75M25 73L57 46", "#ff8051", 2.4);
  line(c, galao, tinta, 3);
  peca(c, "M42 45C39 53 30 58 30 64C30 79 54 80 54 64Q54 57 42 45Z", "#ffcc35");
  line(c, "M35 64Q35 62 39 58", "#fff8b1", 3);
});

export const decorations: Record<string, Drawing> = {
  feno,
  cerca,
  fogueira,
  lagoa,
  curral,
  adubo,
  gasolina,
};
