import { line, oval, shape } from "../environment/shapes.ts";

type Context = CanvasRenderingContext2D;
type Pose = {
  dip: number;
  flick: number;
  sway: number;
  sniff: number;
  blink: number;
};
const still: Pose = { dip: 0, flick: 0, sway: 0, sniff: 0, blink: 0 };

function pivot(
  ctx: Context,
  x: number,
  y: number,
  angle: number,
  dx = 0,
  dy = 0,
) {
  ctx.save();
  ctx.translate(x + dx, y + dy);
  ctx.rotate(angle);
  ctx.translate(-x, -y);
}

function animal(
  speed: number,
  paint: (ctx: Context, pose: Pose) => void,
  motion: "graze" | "hen" | "chick" = "graze",
) {
  return (ctx: Context, time = 0) => {
    ctx.save();
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    if (!time) paint(ctx, still);
    else {
      const t = (time * speed) / 1000;

      const pulse = (v: number) => Math.max(0, Math.cos(v));
      // Uma bicada curta por ciclo, com a cabeça em repouso no restante do tempo.
      const dip =
        motion === "hen"
          ? pulse(t) ** 48
          : motion === "chick"
            ? pulse(4 * t) ** 2 * Math.min(1, pulse(t - 0.785) * 2)
            : pulse(t) ** 2;
      paint(ctx, {
        dip,
        flick: Math.sin(6 * t) * pulse(t * 1.43) ** 2,
        sway: Math.sin(2 * t),
        sniff: Math.sin(t * 8) * dip,
        blink: pulse(t * 1.73 + 1) ** 70,
      });
    }
    ctx.restore();
  };
}

const outline = "#382127";

function drawShape(
  ctx: CanvasRenderingContext2D,
  d: string,
  color: string,
  width = 2.35,
) {
  shape(ctx, d, color);
  line(ctx, d, outline, width);
}

function drawEye(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius = 2.7,
  blink = 0,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, 1 - 0.93 * blink);
  ctx.translate(-x, -y);
  oval(ctx, x, y, radius, radius * 1.23, 0.03, "#392a22");
  oval(
    ctx,
    x - radius * 0.29,
    y - radius * 0.42,
    radius * 0.36,
    radius * 0.36,
    0,
    "#fff9dc",
  );
  ctx.restore();
}

function hen(white: boolean) {
  return animal(
    1,
    (ctx, { dip }) => {
      // A cauda tem três penas abertas, em contraponto à crista arredondada.
      drawShape(
        ctx,
        "M58 56 Q60 23 76 18 Q80 18 76 34 Q89 16 90 27 L84 44 Q98 34 91 49 Q87 62 72 65 Z",
        white ? "#f6f5fa" : "#86603c",
      );
      shape(
        ctx,
        "M64 52 Q68 39 74 32 Q69 44 69 52 Q77 38 85 33 Q77 46 74 54 Z",
        white ? "#ffffff" : "#e6a84f",
      );
      const feet =
        "M47 65 L44 82 L36 85 M44 82 L49 85 M60 66 L60 85 L51 88 M60 85 L65 88";
      line(ctx, feet, outline, 4.6);
      line(ctx, feet, "#e59c3f", 2.1);
      drawShape(
        ctx,
        "M25 52 Q26 32 47 37 Q54 38 58 41 Q63 47 76 44 C85 53 78 69 69 74 C60 81 43 80 34 72 Q23 63 25 52 Z",
        white ? "#fffef7" : "#c9823c",
      );
      shape(
        ctx,
        "M29 55 Q33 71 51 74 Q70 79 79 56 Q77 73 63 76 Q42 82 32 68 Z",
        white ? "#c2bfd1" : "#c47834",
      );
      ctx.save();
      ctx.translate(0, -3);
      ctx.scale(1, 0.97);
      pivot(ctx, 44, 55, -dip * 1.12, -dip * 6, dip * 14);
      drawShape(
        ctx,
        "M24 42 C23 32 29 23 40 24 C53 24 54 35 58 41 Q61 47 53 52 Q44 60 32 59 Q25 60 24 42Z",
        white ? "#fffef7" : "#c9823c",
      );
      shape(
        ctx,
        "M26 42 Q25 28 39 26 Q48 26 51 36 Q51 44 58 47 Q55 49 50 47 Q52 53 46 51 Q48 57 42 54 Q43 60 37 57 Q35 62 31 58 Q26 52 26 42 Z",
        white ? "#ffffff" : "#fff0bc",
      );
      drawShape(
        ctx,
        "M29 28 Q23 21 27 17 Q29 15 33 19 Q33 10 38 11 Q42 11 41 18 Q47 12 50 17 Q53 22 44 27 Q36 25 29 28 Z",
        "#cf5a39",
      );
      shape(
        ctx,
        "M29 19 Q30 18 33 21 L33 23 Q29 23 29 19 Z M36 14 Q40 12 38 19 Q36 19 36 14 Z",
        "#ffad78",
      );
      drawShape(
        ctx,
        "M26 46 Q32 45 34 51 Q34 58 29 59 Q23 59 24 53 Z",
        "#c95538",
        2.2,
      );
      drawShape(
        ctx,
        "M25 38 Q29 40 28 46 Q23 49 13 45 Q17 40 25 38 Z",
        "#efb343",
        2.4,
      );
      shape(ctx, "M16 44 Q20 41 25 41 L26 43 Z", "#ffe293");
      line(ctx, "M16 45L26 44", "#955120", 1.1);
      drawEye(ctx, 37, 39, 3.1);
      oval(ctx, 39, 45.5, 3.7, 1.8, -0.1, "#f3b378");
      ctx.restore();
      ctx.restore();
      for (const [x, y] of [
        [34, 65],
        [40, 69],
      ])
        oval(ctx, x, y, 1.7, 1, -0.5, white ? "#c1bbc1" : "#94522d");
      drawShape(
        ctx,
        "M46 54 Q51 47 60 49 Q69 51 75 49 Q73 59 65 65 Q55 72 48 66 Q43 62 46 54 Z",
        white ? "#ecebf5" : "#b96d34",
        2.3,
      );
      shape(
        ctx,
        "M48 56 Q51 48 61 51 Q65 53 69 52 Q64 55 58 55 Q52 54 48 59 Z",
        white ? "#ffffff" : "#f6c779",
      );
      for (const [x, y] of [
        [51, 57],
        [56, 55],
        [63, 54],
        [55, 61],
        [62, 59],
      ] as const) {
        oval(ctx, x, y, 1.7, 1, -0.5, white ? "#c1bbc1" : "#94522d");
        oval(
          ctx,
          x - 0.4,
          y - 0.6,
          1,
          0.6,
          -0.5,
          white ? "#ffffff" : "#ffe3aa",
        );
      }
      line(
        ctx,
        "M54 63 Q58 64 61 60 M61 62 Q65 61 68 57",
        white ? "#a29db2" : "#9a632f",
        1.65,
      );
    },
    "hen",
  );
}
function pig(young: boolean) {
  return animal(
    young ? 1.7 : 1.32,
    (ctx, { dip, flick, sway, blink, sniff }) => {
      ctx.translate(young ? 12 : 1, young ? 23 : -5);
      ctx.scale(young ? 0.8 : 1.03, young ? 0.75 : 1.05);
      drawShape(
        ctx,
        "M43 63 Q49 62 53 68 L50 82 Q49 85 43 83 L42 72 Z M65 65 L75 65 L73 82 Q72 85 66 83 L64 74 Z",
        "#c57e70",
      );
      const rabo = "M79 56 C92 57 94 42 87 42 C82 42 82 50 88 49 Q92 48 93 42";
      pivot(ctx, 80, 56, flick * 0.52);
      line(ctx, rabo, outline, 5.2);
      line(ctx, rabo, "#ec9c87", 2.7);
      ctx.restore();
      drawShape(
        ctx,
        "M32 43 C40 31 62 30 75 38 C88 45 88 61 81 70 L79 85 Q76 90 70 86 L68 75 Q54 81 41 75 L38 86 Q34 90 28 87 L28 72 Q19 66 23 55 Z",
        young ? "#ffb8b3" : "#ef9980",
      );
      shape(
        ctx,
        "M39 68 Q53 74 66 69 Q77 66 83 56 Q83 68 77 71 L76 84 L72 85 L70 73 Q54 79 39 72 L36 85 L32 85 L33 73 Z",
        "#d38376",
      );
      shape(ctx, "M45 39 Q59 32 71 38 Q77 40 78 44 Q65 38 54 41 Z", "#ffc6ad");
      line(ctx, "M30 84 Q33 82 37 84 M71 83 Q74 81 78 83", "#995f54", 1.7);
      if (young) {
        ctx.translate(-7, -16);
        ctx.scale(1.2, 1.24);
      } else {
        shape(ctx, "M53 35Q69 30 73 43Q75 52 65 50Q55 58 51 48Z", "#ab574d");
        line(ctx, "M29 86L37 86M71 85L78 85", outline, 4);
      }
      pivot(ctx, 41, 45, -dip * 0.53 + sway * 0.05, -dip * 8, dip * 8);
      drawShape(
        ctx,
        "M22 38 Q14 36 14 24 Q14 19 19 21 Q29 22 32 31 Z",
        "#de8a7a",
        2.5,
      );
      drawShape(
        ctx,
        "M17 43 C18 33 25 29 35 29 Q43 29 48 35 Q55 41 52 53 Q51 64 41 69 Q25 75 16 65 Q10 55 17 43 Z",
        "#f4af99",
      );
      shape(ctx, "M21 41 Q24 31 35 32 Q40 31 43 35 Q31 34 26 41 Z", "#ffcfb2");
      pivot(ctx, 43, 37, flick * 0.34);
      drawShape(
        ctx,
        "M37 35 Q40 24 51 22 Q55 22 54 28 Q53 36 47 41",
        "#f2a591",
        2.5,
      );
      shape(ctx, "M42 35 Q44 28 51 26 Q50 34 46 37 Z", "#c77268");
      ctx.restore();
      drawEye(ctx, 19.7, 46.3, 2.0, blink);
      drawEye(ctx, 35, 44.8, 2.9, blink);
      oval(ctx, 39.3, 53, 4.4, 2.5, -0.15, "#e68c7c");
      pivot(ctx, 24, 54, 0, 0, sniff * 2);
      drawShape(
        ctx,
        "M10 52 Q12 48 20 48 Q28 47 31 53 Q34 60 27 64 Q18 68 11 63 Q6 59 10 52 Z",
        "#e88f85",
        2.6,
      );
      shape(ctx, "M12 53 Q17 48 25 51 Q27 52 26 53 Q18 52 13 55 Z", "#ffc4b0");
      oval(ctx, 14.3, 57, 1.65, 2.5, 0.08, "#844e44");
      oval(ctx, 23.7, 56, 2.05, 2.9, 0.08, "#844e44");
      ctx.restore();
      line(ctx, "M30 62 Q34 64 37 60", outline, 1.7);
      ctx.restore();
    },
  );
}
function sheep(young: boolean) {
  return animal(young ? 1.45 : 1.16, (ctx, { dip, flick, sway, blink }) => {
    ctx.translate(young ? 8 : 0, young ? 16 : -5);
    ctx.scale(young ? 0.86 : 1, young ? 0.82 : 1.06);
    drawShape(
      ctx,
      "M43 66 L51 66 L50 81 Q46 85 42 81 Z M62 65 L70 66 L70 81 Q66 84 62 81 Z",
      "#ab8766",
    );
    drawShape(
      ctx,
      "M31 65 L42 66 L39 86 Q33 90 29 86 Z M69 64 L78 63 L78 85 Q74 90 68 86 Z",
      "#cfab80",
    );
    drawShape(
      ctx,
      "M30 82 Q35 80 40 82 L39 86 Q35 89 29 87 Z M69 81 Q73 80 78 81 L78 85 Q74 90 68 86 Z",
      "#755e4b",
      2,
    );
    pivot(ctx, 81, 46, flick * 0.47);
    drawShape(ctx, "M78 42 Q88 37 92 45 Q92 51 86 51 L79 56 Z", "#dfc994", 2.5);
    ctx.restore();
    drawShape(
      ctx,
      "M29 44 Q30 35 38 34 Q40 25 50 28 Q57 22 64 28 Q73 24 77 32 Q85 31 86 40 Q91 45 86 51 Q89 60 82 63 Q81 72 73 71 Q68 78 60 73 Q54 79 47 73 Q39 77 34 71 Q24 72 24 63 Q17 55 24 48 Z",
      young ? "#fffcf0" : "#fff3dd",
    );
    shape(
      ctx,
      "M28 55 Q29 62 36 62 Q39 69 45 66 Q50 72 57 68 Q62 73 67 67 Q77 70 78 62 Q83 62 85 55 Q86 61 80 63 Q79 71 72 69 Q67 76 60 71 Q53 77 47 71 Q39 75 35 69 Q27 70 26 62 Z",
      "#deca98",
    );
    line(ctx, "M49 37 Q50 32 56 33 M65 35 Q70 32 73 37", "#fff6d9", 3.1);
    line(ctx, "M54 59 Q56 61 59 57 M69 54 Q73 55 75 51", "#d0b782", 1.6);
    if (young) {
      ctx.translate(-5, -8);
      ctx.scale(1.13, 1.16);
    }
    pivot(ctx, 42, 43, -dip * 0.63 + sway * 0.07, -dip * 9, dip * 9);
    drawShape(
      ctx,
      "M21 34 Q15 35 13 30 Q9 23 15 19 Q23 15 27 22 L27 33 Z",
      "#c39557",
      2.4,
    );
    drawShape(
      ctx,
      "M18 35 Q20 28 32 27 Q44 28 47 39 Q49 49 40 58 Q34 65 25 65 Q16 66 11 59 Q8 54 12 46 Z",
      young ? "#e4bd96" : "#855843",
    );
    shape(
      ctx,
      "M12 52 Q16 56 22 58 Q30 61 39 55 Q33 65 22 63 Q12 63 12 55 Z",
      "#bb9066",
    );
    drawShape(
      ctx,
      "M13 49 Q20 47 25 52 Q25 58 18 60 Q10 59 10 54 Z",
      "#b28a66",
      2.0,
    );
    shape(ctx, "M11 52 Q14 50 17 52 Q16 55 13 55 Z", outline);
    line(ctx, "M17 58 Q20 61 24 57", outline, 1.5);
    drawEye(ctx, 24, 43, 2.7, blink);
    drawShape(
      ctx,
      "M15 35 Q13 30 18 27 Q16 21 23 20 Q26 15 32 19 Q40 16 42 23 Q46 28 42 32 Q38 35 33 32 Q29 38 24 34 Q19 39 15 35 Z",
      "#fff0c8",
      2.5,
    );
    if (young) {
      drawShape(ctx, "M38 31 Q60 25 58 43Q49 48 38 31Z", "#e6b291", 2);
      ctx.restore();
      return;
    }
    drawShape(
      ctx,
      "M39 30 Q47 25 53 31 C63 42 54 54 45 54 Q37 54 35 48 Q33 43 37 39 Q36 33 39 30 Z",
      "#d1a062",
    );
    shape(
      ctx,
      "M38 38 Q40 28 48 31 Q54 33 55 39 Q50 33 46 34 Q42 33 38 38 Z",
      "#efc586",
    );
    line(
      ctx,
      "M38 40 Q43 35 48 38 Q54 42 49 47 Q46 50 42 47 Q39 44 43 42 Q46 40 47 43",
      "#805637",
      2.1,
    );
    ctx.restore();
  });
}
// A perna de trás dobra no jarrete. A meia clara termina no casco.
function leg(
  c: Context,
  x: number,
  y: number,
  coat: string,
  rear: boolean,
  far: boolean,
) {
  c.save();
  c.translate(x, y);
  if (far) c.scale(0.87, 0.83);
  drawShape(
    c,
    rear
      ? "M-8 0Q-9 10 -2 15L1 21L-2 34L5 34L8 19L5 11L8 0Z"
      : "M-6 0L-5 15L-7 19L-6 34L1 34L3 20L5 15L7 0Z",
    coat,
    2.2,
  );
  shape(
    c,
    rear ? "M0 26L6 24L4 33H-1Z" : "M-5 23L1 26L0 34H-5Z",
    far ? "#c6babb" : "#fffbeb",
  );
  if (rear) c.translate(4, 0);
  drawShape(c, "M-7 31Q-3 34 1 31L2 37Q-2 41 -11 38L-10 35Z", "#36272a", 1.9);
  line(c, "M-8 36L-6 34", "#b4a5a1", 1.4);
  c.restore();
}

type Breed =
  | "vaca"
  | "nelore"
  | "holandesa"
  | "boi"
  | "cavalo"
  | "egua"
  | "bezerro"
  | "potro";
function herd(breed: Breed) {
  const young = breed === "potro" || breed === "bezerro";
  const horse = breed === "potro" || breed === "cavalo" || breed === "egua";
  const bull = breed === "boi",
    white = breed === "nelore";
  const coat = horse
    ? young
      ? "#df9950"
      : breed === "egua"
        ? "#ecb866"
        : "#bb6731"
    : bull
      ? "#92513c"
      : "#fff9eb";
  const dark = horse
    ? "#633421"
    : white
      ? "#eeeaf0"
      : breed === "holandesa"
        ? "#302930"
        : "#90472e";
  const shade = horse ? "#904222" : bull ? "#673730" : "#c8baba";
  return animal(
    young ? 1.38 : horse ? 0.87 : 0.96,
    (c, { dip, flick, sway, blink, sniff }) => {
      if (young) {
        c.translate(8, 16);
        c.scale(0.84, 0.82);
      }
      leg(c, 50, 50, shade, false, true);
      leg(c, 66, 49, shade, true, true);
      pivot(c, 79, 39, 0.14 + flick * 0.23);
      if (horse) {
        drawShape(
          c,
          "M75 36Q92 26 94 44C97 55 87 58 96 68Q88 68 86 62L86 69Q80 62 85 49Q88 40 77 43Z",
          "#492721",
          2,
        );
        line(c, "M82 36Q95 36 90 51Q88 55 89 60", "#96533a", 2);
      } else {
        line(c, "M78 37Q93 35 90 51T92 64", outline, 4);
        line(c, "M78 37Q93 35 90 51T92 64", coat, 1.8);
        drawShape(c, "M91 59Q98 63 92 72Q86 67 91 59", dark, 1.8);
      }
      c.restore();
      if (!horse && !young && !bull)
        drawShape(
          c,
          "M50 57Q49 66 54 67Q55 75 58 68L63 67Q66 72 67 64L69 58Z",
          "#ed9b92",
          1.7,
        );
      leg(c, 37, 51, coat, false, false);
      leg(c, 76, 50, coat, true, false);
      const torso = horse
        ? "M27 39Q31 20 42 19Q49 19 54 34Q62 38 69 34C86 27 91 46 82 56Q76 64 67 58Q56 65 42 59Q22 63 27 39Z"
        : white || bull
          ? "M25 43Q28 27 39 29Q48 15 56 32Q85 25 86 43Q88 59 76 60Q50 69 33 58Q24 58 25 43Z"
          : "M26 41Q29 29 44 31Q57 32 73 29C91 28 90 56 79 59Q68 61 64 62Q48 66 30 58Z";
      drawShape(c, torso, coat, 2.4);
      if (!horse && !white && !bull) {
        shape(
          c,
          "M45 33Q56 34 67 31Q62 35 64 40Q66 45 58 44Q55 49 51 46Q48 43 50 40Z M84 38Q88 48 81 56L74 59Q67 51 74 46Q79 45 78 40Z M35 52Q45 46 49 53Q53 55 50 61L38 59Z",
          dark,
        );
      }
      shape(
        c,
        "M32 49Q48 66 69 54Q77 58 84 46Q82 60 70 57Q53 65 37 57Z",
        "#54243836",
      );
      line(c, "M63 37Q74 31 79 36", "#fff9db94", 2);
      if (horse) {
        drawShape(
          c,
          "M34 23Q43 11 52 28L60 38L54 36L57 44Q43 39 42 29Z",
          "#502727",
          2,
        );
        line(c, "M44 22Q49 24 51 31", "#ae6242", 2);
      }
      if (young) {
        c.translate(-4, -4);
        c.scale(1.12, 1.12);
      }
      pivot(c, 39, 40, -dip * 0.69 + sway * 0.06, -dip * 7, dip * 10);
      if (!horse && !young) {
        drawShape(
          c,
          bull
            ? "M23 30Q5 30 5 12Q11 21 27 21L40 21Q50 23 56 11Q56 30 38 30Z"
            : "M22 28Q12 25 16 15Q19 22 27 21L37 21Q44 20 45 14Q49 26 40 28Z",
          "#ffdfa4",
          2,
        );
      }
      const ear = horse
        ? "M19 28Q10 18 16 8Q23 12 26 24Z M32 24Q32 12 42 7Q46 15 39 26Z"
        : white
          ? "M21 30Q-2 23 9 48Q19 44 21 30Z M39 28Q65 22 54 48Q43 46 39 28Z"
          : "M23 28Q13 23 5 30Q10 42 23 35Z M37 28Q49 22 57 30Q50 41 38 35Z";
      pivot(c, 30, 29, flick * 0.13);
      drawShape(c, ear, horse ? coat : dark, 2);
      line(
        c,
        horse
          ? "M17 14L20 20M39 13L36 19"
          : white
            ? "M9 33L11 41M51 33L52 40"
            : "M10 31L16 32M45 32L51 30",
        "#f1afa1",
        2.8,
      );
      c.restore();
      drawShape(
        c,
        horse
          ? "M14 34Q16 20 29 21Q46 20 44 37Q43 47 34 49L26 59Q13 62 9 53Z"
          : "M14 35Q16 22 27 22Q42 20 46 36Q48 48 35 55L15 53Q9 47 14 35Z",
        coat,
        2.3,
      );
      if (horse) {
        shape(c, "M18 30L26 26L23 39L18 50L13 48Z", "#fff2cd");
        drawShape(
          c,
          "M17 26Q27 15 40 23Q39 30 29 32L31 27Q22 34 14 31Z",
          "#522625",
          1.9,
        );
        line(c, "M21 26Q26 22 31 23", "#b36a42", 1.6);
      } else if (!white && !bull)
        shape(c, "M29 24Q43 23 44 39Q40 49 33 44Q26 38 32 32Z", dark);
      for (const x of [18, 35]) {
        oval(c, x, 37, 4.1, 5, 0, "#fffefa");
        drawEye(c, x - 1, 37.6, young ? 3.2 : 2.7, blink);
        line(
          c,
          x === 18 ? "M14 32Q16 29 20 31" : "M30 30Q34 27 39 31",
          "#402021",
          1.8,
        );
      }
      pivot(c, 22, 51, 0, sniff, dip + sniff);
      drawShape(
        c,
        horse
          ? "M9 47Q13 43 20 47Q31 50 29 58Q25 66 12 61Q3 57 9 47Z"
          : "M9 49Q12 44 23 46Q39 44 39 54Q40 64 23 63Q4 63 9 49Z",
        horse ? "#ffe3bf" : white ? "#71676b" : "#f2b0a3",
        2.1,
      );
      oval(c, 14, 52, 1.7, 2.3, 0.35, "#493035");
      oval(c, horse ? 23 : 30, 52, 2, 2.4, -0.4, "#493035");
      line(
        c,
        horse ? "M15 58Q20 61 24 57" : "M17 58Q24 62 30 57",
        "#633336",
        1.6,
      );
      c.restore();
      c.restore();
    },
  );
}
const chick = animal(
  1.9,
  (c, { dip, blink, flick }) => {
    line(c, "M43 67L41 84L34 86M61 68L62 83L55 87", "#c57124", 4);
    drawShape(
      c,
      "M26 47Q47 40 71 49L86 40Q91 55 82 67Q72 82 49 77Q24 74 26 47Z",
      "#ffcf41",
    );
    pivot(c, 53, 53, -flick * 0.45);
    drawShape(c, "M47 57Q59 49 74 55Q65 75 48 66Z", "#ffea86", 2);
    c.restore();
    pivot(c, 45, 50, -dip * 0.95, -dip * 6, dip * 9);
    drawShape(
      c,
      "M17 37Q18 23 33 22L28 15Q36 13 40 20Q49 11 51 19L47 23C71 30 62 62 35 60Q14 59 17 37Z",
      "#ffe968",
    );
    drawShape(c, "M20 39L7 46L22 49Z", "#f49727", 2);
    drawEye(c, 31, 37, 4, blink);
    oval(c, 36, 46, 5, 2, 0, "#ffa45a");
    c.restore();
  },
  "chick",
);

export const animalArt = {
  galinha: hen(false),
  "galinha-branca": hen(true),
  pintinho: chick,
  vaca: herd("vaca"),
  nelore: herd("nelore"),
  holandesa: herd("holandesa"),
  boi: herd("boi"),
  bezerro: herd("bezerro"),
  cavalo: herd("cavalo"),
  egua: herd("egua"),
  potro: herd("potro"),
  porco: pig(false),
  leitao: pig(true),
  carneiro: sheep(false),
  cordeiro: sheep(true),
};
