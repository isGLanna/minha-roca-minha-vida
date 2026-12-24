import type { Painter } from "../canvas.ts";
import { context2D } from "../canvas.ts";
import { line, oval, shape } from "./shapes.ts";

type Brush = CanvasRenderingContext2D;

// O brilho fica na borda voltada para o céu. A parte inferior reflete o chão.
function enamel(
  c: Brush,
  y: number,
  height: number,
  light: string,
  paint: string,
  shade: string,
) {
  const ramp = c.createLinearGradient(0, y, 0, y + height);
  ramp.addColorStop(0, light);
  ramp.addColorStop(0.37, paint);
  ramp.addColorStop(1, shade);
  return ramp;
}

function tire(c: Brush, x: number, y: number, r: number, hub: string) {
  c.save();
  c.translate(x, y);
  c.scale(r / 28, r / 28);
  oval(c, 6, -2, 25, 28, 0, "#161b28");
  oval(c, 0, 0, 24, 28, 0, "#363844");
  for (let i = 0; i < 14; i++) {
    c.save();
    c.scale(0.86, 1);
    c.rotate((i * Math.PI) / 7);
    shape(c, "M-5-24L-6-29L2-30L6-25L3-22Z", "#1c202c");
    line(c, "M-4-28L2-28L4-25", i < 4 || i >= 10 ? "#727782" : "#454757", 2);
    c.restore();
  }
  shape(c, "M-21 4C-24-29 10-34 20-10Q-7-27-21 4Z", "#808597");
  oval(c, -1, 0, 17, 20, 0, "#111522");
  c.save();
  c.translate(-2, -1);
  c.scale(0.86, 1);
  shape(
    c,
    "M-18 0A18 18 0 1 1 18 0A18 18 0 1 1-18 0",
    enamel(c, -18, 36, "#fff4ba", hub, "#703921"),
  );
  oval(c, 0, 1, 13, 13, 0, "#753d2e");
  oval(c, 1, 2, 12, 12, 0, hub);
  line(c, "M-11 7Q1 20 11 7", "#fff5b5", 1.7);
  for (let i = 0; i < 6; i++) {
    c.rotate(Math.PI / 3);
    oval(c, 9, 0, 1.65, 1.65, 0, "#513a39");
    oval(c, 9, 0, 0.9, 0.9, 0, "#faf4ce");
  }
  oval(c, 0, 1, 6, 6, 0, "#363847");
  oval(c, 0, -0.4, 4.6, 4.6, 0, "#bfcadb");
  oval(c, -1.4, -2, 2.4, 1.5, -0.3, "#ffffff");
  c.restore();
  c.restore();
}

function lamp(c: Brush, x: number, y: number, r: number) {
  oval(c, x, y, r + 1.2, r + 1.2, 0, "#483538");
  oval(c, x, y, r, r, 0, "#f8ae23");
  oval(c, x - 0.4, y - 0.8, r * 0.82, r * 0.75, 0, "#fffad1");
  oval(c, x - 1, y - 1.5, r * 0.45, r * 0.4, 0, "#ffffff");
}

function cab(ctx: CanvasRenderingContext2D, roof: string, shade: string) {
  shape(ctx, "M34 74L40 27 86 22 98 61 76 77Z", "#273841");
  shape(
    ctx,
    "M41 59L45 31 62 34 63 63Z",
    enamel(ctx, 31, 30, "#c4f6ff", "#63cedc", "#25658a"),
  );
  shape(
    ctx,
    "M68 35L84 30 92 58 70 64Z",
    enamel(ctx, 31, 33, "#7dd9fc", "#418eb6", "#233c62"),
  );
  shape(ctx, "M45 32L60 35 42 50ZM70 36L84 33 70 49Z", "#d1f8ff");
  shape(ctx, "M46 58L55 45L59 44L62 60ZM70 60L74 52L89 46L92 57Z", "#17374574");
  line(ctx, "M43 61L64 65L92 58", "#80989c", 2);
  line(ctx, "M72 59L84 51", "#294456", 1.8);
  shape(ctx, "M30 29L41 18 79 14 95 22V30L63 36 30 33Z", shade);
  shape(
    ctx,
    "M30 28L40 19 80 15 95 22 63 29Z",
    enamel(ctx, 14, 15, "#fff6c1", roof, roof),
  );
  line(ctx, "M36 26L62 28 89 22", "#ffe698", 3);
  shape(ctx, "M32 29L63 30L63 35L32 32Z", "#ffffff41");
  line(ctx, "M53 23L76 19M62 25L84 21", "#ffffff80", 1.8);
  shape(ctx, "M47 18V9L53 6 58 9V17Z", "#bd5a18");
  shape(ctx, "M49 15V10L55 9V15Z", "#ffcf3f");
  line(ctx, "M46 48L50 44M53 41L56 38", "#efffff", 2);
}

function plough(ctx: CanvasRenderingContext2D) {
  tire(ctx, 72, 83, 23, "#e3841e");
  tire(ctx, 134, 92, 17, "#e3841e");
  shape(ctx, "M38 83L5 95 4 103 48 94Z", "#543020");
  shape(ctx, "M32 87L6 95 7 98 40 90Z", "#df9947");
  shape(
    ctx,
    "M9 98L17 98 8 112 15 117 2 116ZM22 95L30 94 20 107 26 111 14 111Z",
    "#354356",
  );
  line(ctx, "M4 114L13 114M17 109L24 109", "#9cbaca", 2.5);
  cab(ctx, "#ff6e39", "#8f2920");
  shape(ctx, "M103 61V32L109 26 114 30 111 36V63Z", "#31363d");
  line(ctx, "M106 49V34L109 31", "#899f9d", 2.4);
  shape(
    ctx,
    "M27 74L44 58 76 62 106 54 139 59 147 70V96L111 106 44 97Z",
    "#7a221b",
  );
  shape(
    ctx,
    "M62 65L103 71 104 92 60 86Z",
    enamel(ctx, 67, 24, "#ff8143", "#ed3021", "#891727"),
  );
  shape(
    ctx,
    "M73 64L107 55 137 60 145 67 108 74Z",
    enamel(ctx, 55, 19, "#ffcb70", "#ff6139", "#f33420"),
  );
  line(ctx, "M72 65L108 74 143 67", "#ffa35e", 3);
  shape(ctx, "M111 76L143 70V90L112 97Z", "#343040");
  line(ctx, "M118 82V91M124 81V90M130 80V89M136 79V87", "#8293a3", 2.5);
  line(ctx, "M110 99L149 91", "#5a5050", 8);
  line(ctx, "M110 97L149 89", "#d6dfdd", 3);
  line(ctx, "M78 78L94 81", "#ffcc45", 5);
  line(ctx, "M93 62L108 59M100 65L119 61M111 67L128 64", "#a43620", 1.8);
  lamp(ctx, 111, 76, 5);
  lamp(ctx, 142, 70, 4);
  shape(ctx, "M14 80Q31 43 61 65L78 88 69 94Q52 64 20 87Z", "#9e211c");
  shape(ctx, "M14 79Q32 43 61 65L69 75Q41 58 14 79Z", "#ff6043");
  tire(ctx, 43, 94, 28, "#f09d23");
  tire(ctx, 103, 105, 18, "#f48425");
}

function combine(ctx: CanvasRenderingContext2D) {
  tire(ctx, 98, 85, 21, "#febc29");
  shape(ctx, "M9 42L68 31 80 62 71 84 22 89 8 68Z", "#a35620");
  shape(
    ctx,
    "M9 42L67 33 47 74 14 68Z",
    enamel(ctx, 42, 29, "#ffed74", "#ffaf16", "#c96409"),
  );
  shape(ctx, "M8 41L33 31 72 32 51 46Z", "#ffe366");
  shape(ctx, "M14 41L35 34L63 34L50 43Z", "#9f5320");
  shape(ctx, "M20 41L34 37L56 37L49 42Z", "#e99928");
  line(ctx, "M14 47L46 51", "#ffda4d", 3);
  line(ctx, "M20 57L36 59M22 63L34 64", "#754223", 3);
  ctx.save();
  ctx.translate(21, -6);
  cab(ctx, "#ffcf3a", "#a96115");
  ctx.restore();
  shape(ctx, "M34 75L61 53 96 59 119 53 127 70 103 96 44 99Z", "#73421e");
  shape(ctx, "M40 74L62 54 96 61 99 80Z", "#ffba1a");
  shape(ctx, "M63 59L80 63 77 69 58 65Z", "#ce442a");
  line(ctx, "M65 56L94 61 116 55", "#fff080", 3);
  tire(ctx, 31, 89, 16, "#f48e22");
  tire(ctx, 75, 99, 24, "#f49b25");
  // O molinete acompanha a perspectiva da plataforma de corte.
  shape(ctx, "M88 83L144 68 159 90 110 122 89 112Z", "#4d3931");
  shape(ctx, "M89 98L144 79 159 92 110 120 92 111Z", "#efa425");
  for (let i = 0; i < 6; i++) {
    ctx.save();
    ctx.translate(101 + i * 9, 110 - i * 4.75);
    shape(ctx, "M0 0L10 7 8-4Z", "#472c24");
    shape(ctx, "M2 0L9 4 7-3Z", "#fff3aa");
    ctx.restore();
  }
  shape(
    ctx,
    "M96 80L139 63L150 70L147 91L102 106Z",
    enamel(ctx, 69, 33, "#ffee94", "#df7630", "#712628"),
  );
  for (let i = 0; i < 7; i++) {
    ctx.save();
    ctx.translate(99 + i * 6.7, 79 - i * 2.62);
    line(ctx, "M0 0L10 10L6 25", "#6b2b26", 3.2);
    line(ctx, "M1 0L10 9L7 19", "#ffd890", 1.7);
    ctx.restore();
  }
  for (const [x, y] of [
    [141, 77],
    [98, 94],
  ]) {
    ctx.save();
    ctx.translate(x, y);
    oval(ctx, 0, 0, 12, 15, -0.2, "#8c3322");
    for (let i = 0; i < 3; i++) {
      ctx.rotate(Math.PI / 3);
      line(ctx, "M-11 0H11", "#ff9948", 3);
    }
    oval(ctx, 0, 0, 4, 4, 0, "#ffdf56");
    ctx.restore();
  }
  line(ctx, "M95 80L139 63M109 90L153 73M102 106L145 87", "#463635", 4);
  line(ctx, "M95 79L139 62M109 89L153 72M102 105L145 86", "#e6b369", 1.7);
}

// Uma textura por modelo evita recalcular pneus e reflexos a cada movimento do ponteiro.
const textures = new Map<string, HTMLCanvasElement>();
function texture(id: string) {
  let sprite = textures.get(id);
  if (!sprite) {
    sprite = document.createElement("canvas");
    sprite.width = 320;
    sprite.height = 256;
    const c = context2D(sprite);
    c.scale(2, 2);
    c.lineJoin = c.lineCap = "round";
    oval(c, 79, 109, 73, 14, -0.02, "#17252146");
    oval(c, 82, 108, 58, 10, 0.03, "#28203745");
    machines[id](c);
    textures.set(id, sprite);
  }
  return sprite;
}

// O ponto (x, y) fica sob a máquina. O sinal de facing escolhe o lado da frente.
export function drawMachine(
  ctx: CanvasRenderingContext2D,
  id: string,
  x = 0,
  y = 0,
  size = 144,
  facing = 1,
) {
  if (!Object.hasOwn(machines, id)) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale((facing < 0 ? -size : size) / 160, size / 160);
  ctx.drawImage(texture(id), -80, -122, 160, 128);
  ctx.restore();
}

export function renderMachine(canvas: HTMLCanvasElement, id: string) {
  canvas.dataset.sprite = id;
  canvas.width = canvas.height = 144;
  const ctx = context2D(canvas);
  drawMachine(ctx, id, 72, 120, 135);
}

// Veículos pequenos usam banco aberto e volante em vez de cabine fechada.
function seat(c: CanvasRenderingContext2D, x: number, y: number) {
  c.save();
  c.translate(x, y);
  shape(c, "M0 0L13 1L15 20L28 23L26 30L4 27Z", "#302936");
  shape(
    c,
    "M3 3L10 4L12 19L6 19Z M7 21L25 24L24 26L8 25Z",
    enamel(c, 2, 20, "#ffca70", "#9e5232", "#633022"),
  );
  line(c, "M5 6L7 15M10 22L21 24", "#ffbc71", 1.6);
  line(c, "M33 30L25 10", "#353843", 4);
  oval(c, 25, 10, 10, 4, -0.45, "#222838");
  oval(c, 25, 10, 6, 1.6, -0.45, "#9caeae");
  c.restore();
}

function compactPlough(c: CanvasRenderingContext2D) {
  tire(c, 85, 80, 20, "#fca847");
  tire(c, 137, 90, 14, "#fca847");
  // Grade de discos de aço na traseira.
  line(c, "M6 96L62 73M8 96L37 95", "#333540", 8);
  line(c, "M7 94L45 78", "#ffd450", 4);
  for (let i = 0; i < 3; i++) {
    c.save();
    c.translate(11 + i * 13, 106 - i * 5);
    oval(c, 0, 0, 8, 13, 0.42, "#323a51");
    oval(c, 1, -1, 6, 11, 0.42, "#9eb9ce");
    oval(c, 2, -3, 4, 8, 0.42, "#495475");
    oval(c, 2, -3, 2, 3, 0.42, "#e6eff7");
    c.restore();
  }
  line(c, "M57 80L54 29M79 73L80 27", "#1c3c5b", 6);
  shape(c, "M34 26L52 15L94 19L102 27L84 35L34 32Z", "#173657");
  shape(
    c,
    "M34 25L54 15L93 19L101 25L82 30Z",
    enamel(c, 15, 15, "#c4f7ff", "#51d2ff", "#117dc8"),
  );
  line(c, "M53 22L65 18M65 23L77 19M77 24L87 21", "#bdedff", 1.7);
  line(c, "M42 24L81 28L95 24", "#b2f5ff", 2.5);
  seat(c, 56, 39);
  shape(
    c,
    "M39 68L88 72L111 55L146 61L151 83L145 97L103 106L38 92Z",
    "#193558",
  );
  shape(
    c,
    "M81 74L109 77L110 99L73 93Z",
    enamel(c, 74, 26, "#54cafa", "#1279dd", "#1e398c"),
  );
  shape(
    c,
    "M80 72L100 57Q107 52 140 58L149 63L110 75Z",
    enamel(c, 55, 20, "#c0f7ff", "#42c4ff", "#0e74d9"),
  );
  line(c, "M84 71L110 74L148 63", "#85ebff", 3);
  shape(c, "M115 78L148 68V85L115 94Z", "#152032");
  line(c, "M120 83L145 76M121 88L146 81", "#91a8b7", 2);
  line(c, "M112 97L153 86", "#dbd5ae", 5);
  line(c, "M115 56V39L119 36", "#383749", 6);
  line(c, "M93 71L109 65M101 72L117 66M110 72L126 66", "#1178b7", 2);
  line(c, "M80 79L99 82", "#f7c53f", 4);
  lamp(c, 114, 75, 5);
  lamp(c, 147, 66, 4);
  shape(c, "M27 79Q39 43 78 67L85 83L70 85Q48 68 27 79Z", "#14519e");
  line(c, "M29 74Q46 48 75 66", "#46c7ff", 5);
  tire(c, 56, 94, 27, "#ffb124");
  tire(c, 118, 105, 16, "#fda427");
}

function compactCombine(c: CanvasRenderingContext2D) {
  // Esteiras baixas, depósito aberto e dentes de corte em leque.
  shape(c, "M6 44L27 32L71 37L65 83L30 99L12 76Z", "#164733");
  shape(
    c,
    "M9 47L45 51L43 80L15 73Z",
    enamel(c, 48, 29, "#d5ff71", "#6ec120", "#226e33"),
  );
  shape(c, "M6 44L26 32L67 38L44 52Z", "#d1ef56");
  shape(c, "M13 43L28 35L59 39L43 47Z", "#6b4521");
  shape(c, "M16 42Q30 24 54 41L43 46Z", "#fdae22");
  line(c, "M19 40Q29 30 43 37", "#ffe769", 3);
  line(c, "M17 56L37 61M18 63L36 68", "#287036", 3);
  seat(c, 55, 38);
  line(c, "M52 73V24M97 55V23", "#234334", 5);
  shape(c, "M35 27L53 16L92 12L110 21V28L80 35L36 33Z", "#19643e");
  shape(
    c,
    "M35 26L54 16L93 13L110 21L79 29Z",
    enamel(c, 13, 16, "#ffffed", "#fff6c5", "#ffe083"),
  );
  line(c, "M54 22L87 17M62 24L94 19", "#fffef4", 2);
  line(c, "M38 30L78 32", "#749936", 2);
  line(c, "M41 26L77 28L104 22", "#ffe06d", 3);
  shape(c, "M36 68L80 67L108 53L127 65L111 92L39 94Z", "#174b32");
  shape(c, "M45 69L69 61L97 66L110 81L51 82Z", "#77c922");
  line(c, "M50 69L93 72", "#ddf55a", 4);
  shape(
    c,
    "M24 80L81 86Q106 91 93 116Q89 123 75 122L25 114Q-1 105 15 85Z",
    "#242734",
  );
  line(c, "M22 84L80 91M20 108L80 117", "#5d6672", 4);
  for (let i = 0; i < 8; i++) {
    c.save();
    c.translate(22 + i * 8.5, 83 + i * 0.94);
    line(c, "M-2 2L1-2L4-1M-3 30L0 26L3 27", "#8d99a4", 2);
    c.restore();
  }
  for (let i = 0; i < 4; i++) {
    const x = 26 + 17 * i,
      y = 97 + 2 * i;
    oval(c, x, y, 8, 10, 0, "#121b29");
    oval(c, x, y, 6, 7, 0, "#e9ae24");
    oval(c, x - 1, y - 1, 3, 4, 0, "#fff3a3");
    oval(c, x, y, 1.9, 2.4, 0, "#915325");
  }
  shape(c, "M77 79L127 56L145 76L93 108Z", "#704120");
  line(c, "M83 78L130 58", "#ffae30", 6);
  for (let i = 0; i < 5; i++) {
    c.save();
    c.translate(85 + 12 * i, 91 - 6 * i);
    shape(c, "M-4-3L6-7L24 21L16 20Z", "#a23916");
    shape(
      c,
      "M-2-3L5-5L21 17Z",
      enamel(c, -5, 22, "#ffed85", "#ff941d", "#e25114"),
    );
    line(c, "M-1-2L17 14", "#ffe37a", 2.7);
    c.restore();
  }
  line(c, "M78 90L137 61", "#263c32", 6);
  line(c, "M78 88L137 59", "#9bde37", 3);
}

function leaf(c: CanvasRenderingContext2D, x: number, y: number) {
  c.save();
  c.translate(x, y);
  shape(c, "M0 7Q-14 8-14-5Q-5-6 0 1Q3-9 14-10Q15 2 3 6V12H-1Z", "#0b633b");
  line(c, "M-9-2L0 5L9-5", "#a5f054", 2);
  c.restore();
}

function spreader(c: CanvasRenderingContext2D) {
  // Distribuidor de adubo granulado, com funil e disco centrífugo.
  tire(c, 129, 86, 18, "#a56ce5");
  seat(c, 75, 38);
  shape(c, "M38 74L96 66L120 50L145 61L153 92L114 105L44 96Z", "#3e215d");
  shape(
    c,
    "M90 70L119 53L146 61L124 77Z",
    enamel(c, 54, 23, "#fee5ff", "#da9bff", "#9954e1"),
  );
  shape(
    c,
    "M80 71L124 78L126 96L78 93Z",
    enamel(c, 72, 23, "#d994ff", "#944ce1", "#4d2398"),
  );
  line(c, "M89 70L124 76L146 62", "#f2d5ff", 3);
  line(c, "M131 80L148 70M132 86L149 76", "#c79ffa", 3);
  lamp(c, 146, 67, 4);
  line(c, "M98 81L114 84", "#ffd364", 3);
  tire(c, 73, 96, 26, "#b15afa");
  tire(c, 128, 104, 17, "#bb72f2");
  shape(c, "M11 39L84 34L64 73L43 86L31 83Z", "#5f2d88");
  shape(
    c,
    "M14 40L66 46L48 81L33 80Z",
    enamel(c, 41, 40, "#bc4e0c", "#ffda31", "#f2800c"),
  );
  shape(c, "M66 46L82 37L63 71L48 81Z", "#ed872a");
  shape(c, "M5 30L32 18L83 24L87 36L63 48L7 42Z", "#613184");
  shape(c, "M5 30L33 17L84 24L63 38Z", "#b573ff");
  shape(c, "M13 30L34 21L75 25L61 34Z", "#482466");
  shape(
    c,
    "M16 30Q34 9 72 26L61 33Z",
    enamel(c, 18, 15, "#fffbd3", "#ffdf82", "#b9753c"),
  );
  for (const [x, y] of [
    [22, 28],
    [31, 24],
    [41, 22],
    [51, 23],
    [60, 25],
    [33, 29],
    [45, 28],
    [55, 30],
  ]) {
    oval(c, x, y, 3.8, 2.7, 0, "#dc964a");
    oval(c, x - 0.7, y - 1, 3.3, 2.3, 0, "#fff6bd");
  }
  line(c, "M20 46L62 51L81 41", "#47194155", 4);
  line(c, "M15 33L60 40L83 27", "#f4c9ff", 2.3);
  line(c, "M23 49L34 73", "#ffef98", 3);
  leaf(c, 42, 58);
  oval(c, 32, 85, 18, 6, 0, "#3f2758");
  oval(c, 31, 83, 17, 4, 0, "#c08af0");
  for (let i = 0; i < 12; i++) {
    const x = 5 + ((i * 13) % 38),
      y = 91 + ((i * 7) % 25);
    oval(c, x, y, 3, 3, 0, "#865121");
    oval(c, x, y - 1, 2.3, 2.3, 0, "#ffe97e");
  }
}

function sprayer(c: CanvasRenderingContext2D) {
  // Pulverizador de tanque horizontal, barras laterais e três eixos.
  tire(c, 138, 86, 16, "#72c231");
  line(c, "M105 57L156 36V51", "#224640", 6);
  line(c, "M104 55L155 35", "#a9db35", 3);
  c.save();
  c.translate(57, 2);
  c.scale(0.92, 0.92);
  cab(c, "#9ee446", "#245e3c");
  c.restore();
  shape(c, "M22 70L77 58L140 62L150 85L105 105L18 88Z", "#114142");
  shape(c, "M71 78L105 67L140 62L149 75L114 89Z", "#43bb8e");
  line(c, "M101 87L147 75", "#c2f357", 5);
  lamp(c, 143, 72, 4);
  line(c, "M103 76L126 71M109 80L129 75", "#135657", 2.7);
  shape(c, "M32 25L74 30C100 34 93 91 62 84L26 78Z", "#14605e");
  shape(
    c,
    "M32 27L72 32C89 32 91 72 73 79L32 75Z",
    enamel(c, 29, 48, "#64dcce", "#54f8e6", "#09606b"),
  );
  line(c, "M34 32L71 37", "#b4fff4", 5);
  line(c, "M64 31Q78 50 62 81", "#086264", 6);
  line(c, "M65 32Q79 50 63 80", "#98ccbe", 2);
  line(c, "M73 38Q77 42 77 51", "#ebfff8", 2.4);
  oval(c, 34, 52, 25, 29, 0.12, "#105252");
  oval(c, 34, 51, 21, 25, 0.12, "#9ad82b");
  oval(c, 33, 49, 17, 20, 0.12, "#edffc8");
  shape(c, "M16 48Q25 24 46 38Q31 21 16 48Z", "#ffffff");
  line(c, "M17 59Q31 86 51 58", "#487c24", 3);
  leaf(c, 33, 49);
  shape(c, "M44 27V20L55 17L64 20V29Z", "#284b48");
  line(c, "M45 21L62 22", "#b7e64f", 4);
  tire(c, 42, 95, 17, "#9bcc34");
  tire(c, 74, 100, 17, "#9bcc34");
  tire(c, 122, 102, 21, "#9bcc34");
  line(c, "M36 71L4 87V93M6 88L5 78L32 72", "#1d4843", 5);
  line(c, "M4 86L36 70", "#cced39", 3);
  for (let i = 0; i < 3; i++) {
    const x = 6 + i * 11,
      y = 91 - i * 5;
    oval(c, x, y, 4, 3, 0, "#ee9827");
    for (let j = 0; j < 3; j++)
      oval(c, x + (j - 1) * 3, y + 6 + (j % 2) * 4, 1.8, 3, 0, "#70f7ff");
  }
}
const machines: Record<string, Painter> = {
  arador: plough,
  colheitadeira: combine,
  fertilizador: sprayer,
  "arador-4": compactPlough,
  "colheitadeira-4": compactCombine,
  "fertilizador-4": spreader,
};
const pointers = new Map<string, string>();
export function machineCursor(id: string) {
  if (!Object.hasOwn(machines, id)) return "default";
  if (!pointers.has(id)) {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 48;
    const ctx = context2D(canvas);
    drawMachine(ctx, id, 27, 46, 41);
    const pointer = "M2 2L5 26 11 19 17 29 22 26 16 16 26 14Z";
    shape(ctx, pointer, "white");
    line(ctx, pointer, "#54311b", 2);
    pointers.set(id, `url("${canvas.toDataURL()}") 2 2, crosshair`);
  }
  return pointers.get(id) ?? "default";
}
