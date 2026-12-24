import { context2D, type Painter } from "../canvas.ts";
import { line, oval, shape } from "../environment/shapes.ts";

type Context = CanvasRenderingContext2D;
type Pose = {
  dip: number;
  flick: number;
  sway: number;
  sniff: number;
  blink: number;
  tail: number;
};
const still: Pose = { dip: 0, flick: 0, sway: 0, sniff: 0, blink: 0, tail: 0 };

// Cada pelagem compartilha três texturas entre todos os exemplares animados.
// Na feira e nas poses estáticas o mapa já guarda o desenho vetorial completo.
function layer(x: number, y: number, w: number, h: number, paint: Painter) {
  let image: HTMLCanvasElement | undefined;
  return (ctx: Context, pose: Pose) => {
    if (pose === still) return paint(ctx);
    if (!image) {
      image = document.createElement("canvas");
      image.width = w * 3;
      image.height = h * 3;
      const brush = context2D(image);
      brush.setTransform(3, 0, 0, 3, -x * 3, -y * 3);
      brush.lineJoin = "round";
      brush.lineCap = "round";
      paint(brush);
    }
    ctx.drawImage(image, x, y, w, h);
  };
}

function fur(
  ctx: Context,
  x: number,
  y: number,
  radius: number,
  light: string,
  coat: string,
  shade: string,
) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
  gradient.addColorStop(0, light);
  gradient.addColorStop(0.58, coat);
  gradient.addColorStop(1, shade);
  return gradient;
}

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
  motion: "graze" | "chick" = "graze",
) {
  return (ctx: Context, time = 0) => {
    ctx.save();
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    if (!time) paint(ctx, still);
    else {
      const t = ((time - 1400) * speed) / 1000;
      const blend = Math.min(1, time / 350, (2800 - time) / 350);

      const pulse = (v: number) => Math.max(0, Math.cos(v));
      // Uma bicada curta por ciclo, com a cabeça em repouso no restante do tempo.
      const dip =
        motion === "chick"
          ? pulse(4 * t) ** 2 * Math.min(1, pulse(t - 0.785) * 2)
          : pulse(t) ** 2;
      paint(ctx, {
        dip: dip * blend,
        flick: blend * Math.sin(6 * t) * pulse(t * 1.43) ** 2,
        sway: blend * Math.sin(2 * t),
        sniff: blend * Math.sin(t * 8) * dip,
        blink: blend * pulse(t * 1.73 + 1) ** 70,
        tail: blend * Math.sin(t * 3.7) * (0.35 + pulse(t - 2) * 0.65),
      });
    }
    ctx.restore();
  };
}

const outline = "#382127";

function drawShape(
  ctx: CanvasRenderingContext2D,
  d: string,
  color: string | CanvasGradient,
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
  const open = 1 - 0.93 * blink;
  oval(ctx, x, y, radius, radius * 1.23 * open, 0.03, "#392a22");
  oval(
    ctx,
    x - radius * 0.29,
    y - radius * 0.42 * open,
    radius * 0.36,
    radius * 0.36 * open,
    0,
    "#fff9dc",
  );
}

// A pata avança levantada e volta rente ao chão. O corpo permanece no mesmo espaço.
export function henPose(time: number) {
  const pulse = (center: number, radius: number) =>
    Math.abs(time - center) >= radius
      ? 0
      : Math.cos((((time - center) / radius) * Math.PI) / 2) ** 2;
  const step = time >= 150 && time < 1190 ? ((time - 150) % 520) / 520 : 0;
  const lift = step < 0.38 ? Math.sin((Math.PI * step) / 0.38) : 0;
  const reach =
    step < 0.38
      ? (-12 * step) / 0.38
      : step < 0.72
        ? -12 + (32 * (step - 0.38)) / 0.34
        : (20 * (1 - step)) / 0.28;
  const dip = pulse(1580, 340) + pulse(2150, 300);
  const dust = time >= 430 && time < 1470 ? ((time - 430) % 520) / 520 : 0;
  return {
    lift,
    reach,
    dip,
    dust,
    tilt: pulse(750, 740) * 0.19 + dip * 0.22,
    blink: pulse(2580, 100),
  };
}

function hen(white: boolean, rear = false) {
  const breast = white ? "#fffdf0" : "#dc7631";
  const highlight = white ? "#ffffff" : "#ffb84f";
  const shade = white ? "#b7adca" : "#954328";
  const tailColor = white ? "#d3cdea" : "#4b3445";
  const body = layer(16, 27, 75, 57, (c) => {
    drawShape(
      c,
      "M22 56Q23 32 44 36Q61 46 79 38C94 51 81 77 59 79Q23 84 22 56Z",
      fur(c, 39, 43, 42, highlight, breast, shade),
      2.9,
    );
    shape(c, "M27 62Q42 84 70 68Q45 88 27 62Z", shade);
    oval(c, 39, 52, 10, 6, -0.4, white ? "#ffffff" : "#ffca62");
  });
  const tail = layer(53, 11, 47, 56, (c) => {
    drawShape(
      c,
      "M59 48Q60 22 72 16Q82 12 77 35Q87 18 93 24Q99 28 85 46Q96 38 96 46Q93 61 70 62Z",
      tailColor,
      2.9,
    );
    shape(
      c,
      "M64 47Q68 23 74 20Q70 34 70 47Q81 28 90 27Q80 38 75 51Z",
      white ? "#fff" : "#92617a",
    );
    line(c, "M78 54L89 48", white ? "#fff" : "#cc8a5a", 2.3);
  });
  const wing = layer(36, 39, 47, 37, (c) => {
    drawShape(
      c,
      "M40 58C41 39 61 54 77 44Q80 52 72 57Q78 64 65 65Q60 73 48 69Q39 67 40 58Z",
      white ? "#ede9fb" : "#b85427",
      2.4,
    );
    shape(
      c,
      "M43 57Q46 48 57 51Q67 52 74 48Q65 64 57 58Q50 64 43 57Z",
      highlight,
    );
    line(c, "M48 64Q53 68 58 63M60 62L67 59", white ? "#afa6c8" : "#f08a37", 2);
  });
  const face = layer(1, 2, 58, 63, (c) => {
    drawShape(c, "M18 44Q30 43 30 55C27 67 12 58 18 44Z", "#d62e29", 2.5);
    drawShape(
      c,
      "M17 38C15 16 46 13 51 33L56 51L49 49Q52 57 45 54Q43 62 37 56C23 59 14 50 17 38Z",
      white ? "#fffdf6" : "#ffb644",
      2.7,
    );
    shape(c, "M20 32Q27 18 42 26Q30 25 25 34Z", white ? "#fff" : "#ffe697");
    drawShape(
      c,
      "M19 26Q8 18 15 13Q19 11 23 16Q23 4 30 5Q37 6 35 15Q43 7 47 15Q49 21 41 25Q30 20 19 26Z",
      "#e6372e",
      2.7,
    );
    line(c, "M27 13Q27 8 30 9M17 16L20 19M39 17L42 15", "#ff9880", 2.5);
    drawShape(c, "M19 36Q11 36 5 43L20 47Q25 43 19 36Z", "#ffb822", 2.3);
    shape(c, "M9 42Q15 37 19 39L20 41Z", "#fff299");
    line(c, "M8 43L20 43", "#a75822", 1.4);
    oval(c, 37, 46, 5, 2.9, -0.15, white ? "#ffac91" : "#ee7840");
  });
  return (c: Context, time = 0) => {
    const { dip, tilt, lift, reach, dust, blink } = henPose(time);
    const pose = time ? { ...still, dip } : still;
    c.save();
    c.lineCap = "round";
    c.lineJoin = "round";
    if (dust) {
      c.save();
      c.globalAlpha *= 1 - dust;
      for (let i = 0; i < 4; i++)
        oval(
          c,
          70 + dust * (19 + 6 * i),
          88 - Math.sin(dust * Math.PI) * (7 + i * 4),
          3.8 - i * 0.38,
          2.4,
          dust + i,
          i % 2 ? "#ad7037" : "#ffe5a2",
        );
      c.restore();
    }
    for (const front of [false, true]) {
      c.save();
      c.translate(front ? 58 : 43, 70);
      if (front) {
        c.translate(reach * 0.33, -lift * 5);
        c.rotate(-reach * 0.031);
      }
      const foot = front
        ? "M0 0L0 16L-10 19M0 16L6 19M0 16L-4 21"
        : "M0 0L-2 13L-11 16M-2 13L3 16";
      line(c, foot, outline, 5.4);
      line(c, foot, "#ffac25", 2.8);
      c.restore();
    }
    const drawHead = () => {
      pivot(
        c,
        38,
        54,
        -dip * 1.2 - tilt * 0.26,
        -dip * 1.8,
        9.5 * dip + tilt * 10,
      );
      face(c, pose);
      drawEye(c, rear ? 27 : 31, 37, 4.4, blink);
      c.restore();
    };
    if (rear) drawHead();
    pivot(c, 52, 63, -tilt, 0, -lift * 2);
    const drawTail = () => {
      pivot(c, 69, 54, -tilt * 0.55, rear ? -9 : 0);
      tail(c, pose);
      c.restore();
    };
    if (!rear) drawTail();
    body(c, pose);
    pivot(c, 49, 57, -lift * 0.25 + dip * 0.09, rear ? -13 : 0);
    wing(c, pose);
    c.restore();
    if (rear) drawTail();
    c.restore();
    if (!rear) drawHead();
    c.restore();
  };
}
function pig(young: boolean) {
  const body = layer(19, 28, 71, 64, (c) => {
    // Os dois cascos distantes ficam recuados, na sombra da barriga.
    drawShape(
      c,
      "M43 64H53L51 81Q47 85 43 82Z M63 64H73L71 81Q67 84 64 81Z",
      "#b15a59",
    );
    shape(c, "M43 77H51V82H43Z M64 77H71V82H64Z", "#543039");
    drawShape(
      c,
      "M28 48C36 30 65 27 78 39Q94 53 81 70L79 85Q75 90 69 86L67 75Q54 81 41 75L38 86Q34 90 28 87L28 72Q17 61 28 48Z",
      fur(c, 54, 38, 42, "#ffe6c1", young ? "#ffb4ac" : "#fa9c83", "#ca6665"),
    );
    if (young) {
      shape(
        c,
        "M52 36Q62 33 69 36L67 43Q62 52 59 42Z M73 38Q81 41 82 48Q76 52 73 46Z",
        "#dc7564",
      );
    } else {
      shape(
        c,
        "M47 35Q61 31 71 36Q74 43 68 48C65 52 61 46 59 52Q51 58 49 48Z",
        "#9b473e",
      );
      oval(c, 74, 51, 3.1, 3.6, -0.3, "#b45849");
    }
    shape(
      c,
      "M33 59Q52 77 69 67Q79 62 84 53Q84 65 79 69L77 83H72L69 72Q52 81 39 73L36 84H31Z",
      "#84284859",
    );
    shape(c, "M26 54Q47 46 55 51Q57 71 36 74L31 68Z", "#87303b42");
    line(c, "M51 38Q63 34 72 40", "#ffdfa781", 2.6);
    shape(
      c,
      "M29 82Q33 81 38 83L37 86Q33 89 29 86Z M70 82Q74 80 79 82L78 85Q74 88 70 85Z",
      "#58323b",
    );
    line(c, "M33 83L32 86M74 82L73 85", "#c58072", 1.3);
  });
  const face = layer(10, 17, 46, 57, (c) => {
    drawShape(c, "M22 38Q12 33 14 21Q16 18 22 21Q31 24 32 31Z", "#ea8b78");
    shape(c, "M17 24Q24 25 26 31L20 34Z", "#af4951");
    drawShape(
      c,
      "M17 43C18 33 25 29 35 29Q48 29 52 43Q57 58 43 68Q27 76 16 65Q10 55 17 43Z",
      fur(c, 28, 37, 34, "#ffdfb8", "#ffb298", "#d06e6a"),
    );
    shape(c, "M21 41Q24 31 35 32Q41 31 43 35Q30 34 26 41Z", "#fff1c6");
    shape(c, "M19 65Q42 71 51 52Q50 63 40 68Q28 72 19 65Z", "#b746513f");
    oval(c, 41, 52, 5.8, 3, -0.28, "#f48479");
    shape(c, "M37 35Q38 41 45 46Q50 45 50 40Z", "#923e4540");
    line(c, "M30 62Q34 64 37 60", outline, 1.7);
  });
  const muzzle = layer(5, 44, 32, 26, (c) => {
    drawShape(
      c,
      "M10 52Q12 48 20 48Q28 47 31 53Q34 60 27 64Q18 68 11 63Q6 59 10 52Z",
      "#f58f86",
      2.6,
    );
    shape(c, "M12 53Q17 48 25 51Q27 52 26 53Q18 52 13 55Z", "#ffcead");
    shape(c, "M11 60Q19 66 30 57Q28 66 17 64Z", "#ca5d60");
    oval(c, 14.3, 57, 1.65, 2.5, 0.08, "#6e3638");
    oval(c, 23.7, 56, 2.05, 2.9, 0.08, "#6e3638");
  });
  return animal(young ? 1.7 : 1.32, (c, pose) => {
    const { dip, flick, sway, blink, sniff, tail } = pose;
    c.translate(young ? 12 : 1, young ? 23 : -5);
    c.scale(young ? 0.8 : 1, young ? 0.75 : 1.05);
    const curl = "M78 56C91 57 94 42 87 42C82 42 82 50 88 49Q94 48 93 41";
    pivot(c, 80, 56, tail * 0.33, -2);
    line(c, curl, outline, 5.2);
    line(c, curl, "#ffb498", 2.7);
    c.restore();
    body(c, pose);
    if (young) {
      c.translate(-7, -16);
      c.scale(1.2, 1.24);
    }
    pivot(c, 41, 45, -dip * 0.48 + sway * 0.04, -dip * 3, dip * 8);
    face(c, pose);
    pivot(c, 43, 37, flick * 0.37);
    drawShape(c, "M37 35Q40 23 52 22Q57 22 54 29Q53 36 47 41", "#fca58c");
    shape(c, "M42 35Q44 28 51 26Q50 34 46 37Z", "#bf5354");
    c.restore();
    drawEye(c, 21, 43.5, 2.1, blink);
    drawEye(c, 35, 44.8, young ? 3.4 : 3, blink);
    pivot(c, 24, 54, sniff * 0.08, -sniff, sniff * 1.8);
    muzzle(c, pose);
    c.restore();
    c.restore();
  });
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
// Vistas de lado, as canelas bovinas são largas e terminam em casco fendido.
function leg(
  c: Context,
  x: number,
  y: number,
  coat: string,
  horse: boolean,
  rear: boolean,
  far: boolean,
) {
  c.save();
  c.translate(x, y);
  if (far) c.scale(0.87, 0.83);
  if (!horse) {
    drawShape(
      c,
      rear ? "M-9 0H8L7 16L5 35H-4V20Q-10 11 -9 0Z" : "M-8 0H6L4 21L1 36H-8Z",
      coat,
      2.2,
    );
    if (rear) c.translate(3, 0);
    shape(c, "M-7 12L3 7L1 31L-3 33L-2 20Z", "#50233142");
    drawShape(c, "M-7 31H1L3 38Q-4 41 -12 38L-10 35Z", "#47313a", 2);
    line(c, "M-6 34L-7 38", "#ce9e84", 1.4);
  } else {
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
      rear
        ? "M-6 5L6 4L4 11L7 19L4 32H1L4 19Z"
        : "M-4 5H5L1 19L0 30L-3 27L-1 17Z",
      "#411d2f47",
    );
    shape(
      c,
      rear ? "M0 26L6 24L4 33H-1Z" : "M-5 23L1 26L0 34H-5Z",
      far ? "#c6babb" : "#fffbeb",
    );
    if (rear) c.translate(4, 0);
    drawShape(c, "M-7 31Q-3 34 1 31L2 37Q-2 41 -11 38L-10 35Z", "#36272a", 1.9);
    line(c, "M-8 36L-6 34", "#b4a5a1", 1.4);
  }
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
function herdColors(breed: Breed) {
  const young = breed === "potro" || breed === "bezerro";
  const mare = breed === "egua";
  const horse = breed === "potro" || breed === "cavalo" || mare;
  const bull = breed === "boi";
  const white = breed === "nelore";
  const spotted = !horse && !bull && !white;
  const coat = horse
    ? young
      ? "#df9950"
      : mare
        ? "#edb058"
        : "#bb612d"
    : bull
      ? "#95513d"
      : "#fff9eb";
  const dark = horse
    ? mare
      ? "#f8dc92"
      : "#4c2626"
    : white
      ? "#eeeaf0"
      : breed === "holandesa"
        ? "#332c3c"
        : "#90472e";
  const shine = horse
    ? mare
      ? "#ffe399"
      : "#ffba72"
    : bull
      ? "#e58860"
      : "#fff";
  const shade = horse
    ? mare
      ? "#b1613b"
      : "#843632"
    : bull
      ? "#642e31"
      : "#b8a9b5";
  const hairLight = mare ? "#fff4c1" : "#a8573a";
  return {
    young,
    horse,
    bull,
    white,
    spotted,
    coat,
    dark,
    shine,
    shade,
    hairLight,
  };
}

function herd(breed: Breed) {
  const {
    young,
    horse,
    bull,
    white,
    spotted,
    coat,
    dark,
    shine,
    shade,
    hairLight,
  } = herdColors(breed);
  const body = layer(20, 14, 70, 79, (c) => {
    leg(c, 50, 50, shade, horse, false, true);
    leg(c, 66, 49, shade, horse, true, true);
    if (!horse && !young && !bull) {
      drawShape(
        c,
        "M50 57Q49 66 54 67Q55 75 58 68L63 67Q66 72 67 64L69 58Z",
        "#ed9b92",
        1.7,
      );
      shape(c, "M51 61L68 59L65 66Q53 63 53 66Z", "#b55464");
    }
    leg(c, 37, 51, coat, horse, false, false);
    leg(c, 76, 50, coat, horse, true, false);
    const torso = horse
      ? "M27 39Q38 30 54 34Q62 38 69 34C86 27 91 46 82 56Q76 64 67 58Q56 65 42 59Q22 63 27 39Z"
      : white || bull
        ? "M25 43Q28 27 39 29Q48 15 56 32Q85 25 86 43Q88 59 76 60Q50 69 33 58Q24 58 25 43Z"
        : "M26 41Q29 29 44 31Q57 32 73 29C91 28 90 56 79 59Q68 61 64 62Q48 66 30 58Z";
    drawShape(c, torso, fur(c, 57, 33, 34, shine, coat, shade), 2.4);
    if (spotted) {
      shape(
        c,
        "M45 33Q56 34 67 31Q62 35 64 40Q66 45 58 44Q55 49 51 46Q48 43 50 40Z M84 38Q88 48 81 56L74 59Q67 51 74 46Q79 45 78 40Z M35 52Q45 46 49 53Q53 55 50 61L38 59Z",
        dark,
      );
      oval(c, 65, 48, 2.8, 2.2, -0.4, dark);
    }
    shape(
      c,
      "M32 47Q46 61 68 52Q77 59 84 44Q82 59 70 57Q53 65 37 57Z",
      "#54243842",
    );
    shape(c, "M29 43L50 34Q54 54 42 58L32 56Z", "#39132e35");
    if (horse) {
      // A garupa é iluminada separadamente do flanco.
      shape(c, "M66 52Q64 38 74 35Q84 33 84 45Q78 35 71 42Z", "#ffdda976");
      shape(c, "M71 44Q68 57 80 52Q71 63 66 55Z", "#6a233645");
    } else {
      line(c, "M60 35Q72 30 78 34", "#fffbe1a6", 2.2);
      if (white || bull) {
        shape(c, "M42 31Q48 22 53 32L55 48Q49 40 42 42Z", "#55213322");
        drawShape(c, "M27 46Q23 53 30 65Q40 64 45 48", coat, 2);
        line(c, "M30 53L33 59L40 50", shade, 2);
      } else if (!young) {
        line(c, "M45 42Q49 56 37 60", "#853533", 4);
        drawShape(c, "M37 58Q42 56 43 61L46 65Q41 68 36 66Z", "#f7ae33", 1.7);
        line(c, "M38 62L39 60", "#fff8a1", 1.5);
      }
    }
  });
  const face = layer(5, 14, 47, 51, (c) => {
    drawShape(
      c,
      horse
        ? "M14 34Q16 19 29 20Q45 19 44 36Q43 45 34 48L24 60Q10 62 8 52Z"
        : "M14 35Q16 22 27 22Q42 20 46 36Q48 48 35 55L15 53Q9 47 14 35Z",
      fur(c, 24, 28, 28, shine, coat, shade),
      2.3,
    );
    if (horse) {
      shape(
        c,
        young ? "M24 26L29 31L24 38L21 32Z" : "M18 30L28 25L24 39L17 52L12 48Z",
        "#fff2cd",
      );
      shape(c, "M41 31Q46 41 34 47L25 55L30 45Q40 42 41 31Z", "#642b3147");
      drawShape(
        c,
        "M16 26Q25 14 42 23Q41 29 32 33L33 27Q23 34 14 31Z",
        dark,
        1.9,
      );
      line(c, "M21 26Q26 22 32 23", hairLight, 1.8);
    } else {
      if (spotted)
        shape(c, "M29 24Q43 23 44 39Q40 49 33 44Q26 38 32 32Z", dark);
      else shape(c, "M16 39L23 46L38 44L44 36Q46 49 33 52L15 49Z", "#57213a2c");
      shape(
        c,
        "M21 28Q24 20 34 24Q30 23 29 29L26 26L23 29Z",
        bull ? "#f7bf84" : "#fff",
      );
      oval(c, 40, 45, 3.3, 1.8, -0.4, "#f4998199");
    }
    line(
      c,
      horse
        ? "M14 33L19 33M31 34Q34 31 38 32"
        : "M14 32Q16 29 20 31M30 30Q34 27 39 31",
      "#402021",
      1.8,
    );
  });
  const muzzle = layer(4, 42, 39, 25, (c) => {
    drawShape(
      c,
      horse
        ? "M9 47Q13 43 20 47Q31 50 29 58Q25 66 12 61Q3 57 9 47Z"
        : "M9 49Q12 44 23 46Q39 44 39 54Q40 64 23 63Q4 63 9 49Z",
      horse ? "#ffd8ad" : white ? "#71676b" : "#f2b0a3",
      2.1,
    );
    shape(
      c,
      horse
        ? "M9 55Q18 62 28 55Q25 65 13 60Z"
        : "M11 55Q25 63 38 52Q39 63 21 62Z",
      "#78223938",
    );
    line(c, horse ? "M12 48L17 48" : "M14 49L23 48", "#fff6d478", 1.8);
    oval(c, 14, 52, 1.7, 2.3, 0.35, "#493035");
    oval(c, horse ? 23 : 30, 52, 2, 2.4, -0.4, "#493035");
    line(
      c,
      horse ? "M15 58Q20 61 24 57" : "M17 58Q24 62 30 57",
      "#633336",
      1.6,
    );
  });
  return animal(young ? 1.38 : horse ? 0.87 : 0.96, (c, pose) => {
    const { dip, flick, sway, blink, sniff, tail } = pose;
    if (young) {
      c.translate(8, 16);
      c.scale(0.84, 0.82);
    }
    pivot(c, 79, 39, 0.2 + tail * (horse ? 0.24 : 0.31));
    if (horse) {
      drawShape(
        c,
        "M75 36Q92 26 94 44C97 55 87 58 96 68Q88 68 86 62L86 69Q80 62 85 49Q88 40 77 43Z",
        dark,
        2,
      );
      line(c, "M82 36Q95 36 90 51Q88 55 89 60", hairLight, 2);
    } else {
      line(c, "M78 37Q93 35 90 51T92 64", outline, 4);
      line(c, "M78 37Q93 35 90 51T92 64", coat, 1.8);
      drawShape(
        c,
        "M91 59Q98 63 92 72Q86 67 91 59",
        white ? "#554952" : dark,
        1.8,
      );
    }
    c.restore();
    body(c, pose);
    if (horse) {
      // A crina acompanha o pescoço ao pastar, sem deslocar os cascos.
      pivot(c, 54, 35, -dip * 0.8);
      shape(c, "M29 40Q30 18 42 19Q49 19 54 35L50 47L35 51Z", coat);
      drawShape(
        c,
        "M34 23Q43 10 52 27L61 37L55 36L59 44Q43 40 42 29Z",
        dark,
        2,
      );
      line(c, "M42 21Q48 21 51 31L55 34M46 29L52 37", hairLight, 1.8);
      c.restore();
    }
    if (young) {
      c.translate(-4, -4);
      c.scale(1.12, 1.12);
    }
    pivot(
      c,
      39,
      40,
      -dip * (horse ? 0.79 : bull ? 0.38 : 0.58) + sway * 0.05,
      dip * (horse ? 5 : 2),
      dip * (horse ? 9 : bull ? 16 : 12),
    );
    if (!horse && !young) {
      drawShape(
        c,
        bull
          ? "M23 30Q10 30 11 12Q16 21 27 21L40 21Q50 23 56 11Q56 30 38 30Z"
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
    face(c, pose);
    const eyeY = horse ? 38 : 37;
    for (const x of [18, 35]) {
      oval(c, x, eyeY, 4.1, (horse ? 4.2 : 5) * (1 - blink), 0, "#fffefa");
      drawEye(c, x - 1, eyeY + 0.4, young ? 3.2 : 2.7, blink);
    }
    pivot(c, 22, 51, 0, sniff, dip + sniff);
    muzzle(c, pose);
    c.restore();
    c.restore();
  });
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

// Na vista de costas, a garupa encobre o pescoço e a cauda passa à frente do corpo.
function rearHerd(breed: Breed) {
  const {
    young,
    horse,
    bull,
    white,
    spotted,
    coat,
    dark,
    shine,
    shade,
    hairLight,
  } = herdColors(breed);
  const body = layer(17, 16, 76, 77, (c) => {
    leg(c, 35, 42, shade, horse, false, true);
    leg(c, 48, 43, shade, horse, false, true);
    leg(c, 79, 49, coat, horse, true, false);
    if (!horse && !young && !bull)
      drawShape(
        c,
        "M49 60Q50 70 59 68Q61 75 64 69Q68 72 70 66L75 55Z",
        "#ed9b92",
        1.8,
      );
    leg(c, 54, 51, coat, horse, true, false);
    const back = horse
      ? "M24 40Q25 24 39 26Q55 34 66 31C94 27 96 63 72 66Q58 70 47 60Q21 57 24 40Z"
      : white || bull
        ? "M23 42Q23 25 35 24Q47 11 56 30Q87 23 89 47Q90 69 63 68Q49 67 43 60Q24 56 23 42Z"
        : "M23 42Q23 23 44 27L71 30C95 30 95 68 72 68Q54 68 45 61Q23 58 23 42Z";
    drawShape(c, back, fur(c, 52, 30, 41, shine, coat, shade));
    if (spotted) {
      shape(
        c,
        "M37 28Q57 31 58 30Q60 38 55 41Q46 40 47 47Q36 52 34 41ZM66 31Q80 30 84 39Q84 46 77 44Q73 40 69 48Q58 49 66 31ZM46 60Q46 53 54 52Q59 52 63 65Z",
        dark,
      );
      oval(c, 59, 48, 3, 2.4, -0.2, dark);
    }
    shape(
      c,
      "M25 42Q33 53 49 52Q54 61 68 60Q81 60 87 46Q87 65 72 66Q53 68 46 60Q26 56 25 42Z",
      "#51203648",
    );
    shape(c, "M47 55Q45 38 63 34Q51 39 53 58Q48 60 47 55Z", "#5223393b");
    line(c, "M54 39Q61 30 75 35", "#fff8ce9c", 3);
    if (!horse && !young && !white && !bull)
      line(c, "M32 34L29 50L33 55", "#a54b33", 3);
  });
  return animal(young ? 1.38 : horse ? 0.87 : 0.96, (c, pose) => {
    const { dip, flick, sway, blink, tail, sniff } = pose;
    if (young) {
      c.translate(8, 16);
      c.scale(0.84, 0.82);
    }
    pivot(
      c,
      35,
      35,
      -dip * (horse ? 0.85 : bull ? 0.43 : 0.68) + sway * 0.04,
      (bull ? 6 : 2) * dip,
      12 * dip,
    );
    if (!horse && !young)
      drawShape(
        c,
        bull
          ? "M23 23Q8 22 8 8Q15 17 27 15L39 16Q48 17 51 8Q49 27 32 24Z"
          : "M24 22Q12 22 13 11Q16 17 25 16L36 17Q42 18 45 13Q45 26 33 24Z",
        "#ffdfa4",
        2,
      );
    drawShape(
      c,
      horse
        ? "M11 28Q17 14 31 16Q44 18 50 38L32 52L21 43L13 43Q4 41 11 28Z"
        : "M11 30Q12 17 27 17Q42 16 45 34Q43 51 19 49Q6 45 11 30Z",
      fur(c, 22, 21, 31, shine, coat, shade),
    );
    if (spotted)
      shape(c, "M21 19Q32 15 39 24L37 35Q25 45 25 32Q28 25 21 19Z", dark);
    pivot(c, 16, 37, 0.03 * sniff, 0, sniff);
    drawShape(
      c,
      "M9 31Q14 30 18 36L16 45Q3 47 5 37Z",
      horse ? "#ffd8ad" : white ? "#71676b" : "#f2b0a3",
      2,
    );
    oval(c, 9, 37, 1.5, 2, 0.4, outline);
    c.restore();
    drawEye(c, 18, 28, 2.5, blink);
    pivot(c, 30, 22, 0.18 * flick);
    drawShape(
      c,
      horse
        ? "M23 20Q14 13 21 5Q28 10 29 18ZM31 20Q30 9 41 6Q41 17 35 23Z"
        : white
          ? "M27 26Q51 13 45 39Q34 41 27 26Z"
          : "M24 24Q35 15 44 22Q38 33 24 24Z",
      horse ? coat : dark,
      2,
    );
    line(
      c,
      horse ? "M35 18L38 11" : white ? "M34 26L42 34" : "M31 24L39 22",
      "#d47765",
      1.9,
    );
    c.restore();
    c.restore();
    body(c, pose);
    if (horse) {
      pivot(c, 45, 38, -0.82 * dip, 0, 4 * dip);
      drawShape(
        c,
        "M23 19Q29 10 39 18Q45 23 52 34L47 32L52 42Q37 37 34 26L34 31L28 19Z",
        dark,
        2,
      );
      line(c, "M31 17Q41 21 43 30M37 25L41 33", hairLight, 1.8);
      c.restore();
    }
    pivot(c, 74, 40, 0.29 * tail);
    if (horse) {
      drawShape(
        c,
        "M69 41Q79 33 85 48C92 63 75 69 87 81Q75 80 73 74L73 80Q62 71 72 56Q76 46 69 41Z",
        dark,
        2,
      );
      line(c, "M76 42Q85 47 79 60Q74 67 79 73M75 58L71 67", hairLight, 2);
    } else {
      const cord = "M74 40Q82 45 74 61L71 70";
      line(c, cord, outline, 5);
      line(c, cord, coat, 2);
      drawShape(
        c,
        "M71 65Q78 71 67 80Q64 72 71 65Z",
        white ? "#554952" : dark,
        1.9,
      );
    }
    c.restore();
  });
}
function rearSmall(pig: boolean, young: boolean) {
  const body = layer(20, 19, 75, 73, (c) => {
    drawShape(
      c,
      "M28 46H37V79H28ZM44 47H53V80H44ZM50 55H60L59 87H49ZM73 57H83L82 86H73Z",
      pig ? "#d47670" : "#bb9066",
    );
    shape(
      c,
      "M29 74H36V79H29ZM45 75H52V80H45ZM50 82H59V87H50ZM74 81H82V86H74Z",
      pig ? "#58323b" : "#755e4b",
    );
    if (pig) {
      drawShape(
        c,
        "M26 43Q31 19 63 28C98 32 99 75 72 77Q45 80 33 66Q20 54 26 43Z",
        fur(c, 51, 34, 46, "#ffe6c1", young ? "#ffb4ac" : "#fa9c83", "#ca6665"),
      );
      shape(
        c,
        "M41 28Q51 24 66 30Q67 38 59 37Q54 45 49 39Z",
        young ? "#dc7564" : "#9b473e",
      );
      oval(c, 72, 39, 3, 4, -0.5, "#b45849");
      shape(
        c,
        "M27 51Q41 67 58 67Q79 70 87 48Q90 73 71 75Q39 79 27 51Z",
        "#84284855",
      );
      line(c, "M51 47Q57 37 65 39", "#ffe2b2a6", 3);
    } else {
      drawShape(
        c,
        "M25 43Q20 32 34 30Q38 19 51 25Q62 19 69 29Q84 26 84 39Q97 43 89 55Q93 67 80 70Q76 82 64 76Q51 83 44 73Q32 76 29 64Q18 57 25 43Z",
        fur(c, 52, 35, 52, "#fff", young ? "#fffcf0" : "#fff3dd", "#d7b988"),
      );
      line(
        c,
        "M39 47Q41 40 48 44M54 35Q59 29 65 34M68 60Q75 65 80 57",
        "#dfc994",
        2,
      );
    }
  });
  return animal(pig ? (young ? 1.7 : 1.32) : young ? 1.45 : 1.16, (c, pose) => {
    const { dip, flick, blink, sway, tail } = pose;
    if (young) {
      c.translate(9, 18);
      c.scale(0.82, 0.8);
    }
    pivot(c, 36, 40, -0.67 * dip + 0.04 * sway, 4 * dip, 10 * dip);
    if (pig) drawShape(c, "M17 29Q7 23 13 11Q22 12 27 24Z", "#e77e6a");
    drawShape(
      c,
      "M10 33Q15 18 30 20Q51 24 47 48Q40 61 19 57Q4 54 10 33Z",
      pig
        ? fur(c, 23, 24, 36, "#ffdfb8", "#ffb298", "#d06e6a")
        : young
          ? "#e4bd96"
          : "#855843",
    );
    drawShape(
      c,
      "M7 36Q13 34 16 42L15 49Q2 51 4 42Z",
      pig ? "#f58f86" : "#bb9066",
      2,
    );
    oval(c, 8, 42, 1.6, 2, 0.2, outline);
    drawEye(c, 16, 32, 2.6, blink);
    if (!pig)
      drawShape(
        c,
        "M13 25Q11 18 20 18Q25 11 32 17Q41 14 41 24Q38 31 30 27Q23 32 19 26Z",
        "#fff0c8",
        2,
      );
    pivot(c, 26, 26, 0.29 * flick);
    if (pig || young)
      drawShape(
        c,
        pig
          ? "M24 26Q32 11 43 15Q43 26 34 33Z"
          : "M24 26Q43 22 45 33Q33 40 24 26Z",
        pig ? "#ea8b78" : "#e6b291",
        2,
      );
    else {
      drawShape(c, "M23 25C38 12 52 37 36 43Q19 49 20 34Z", "#d1a062");
      line(c, "M23 32Q32 23 38 32Q41 40 32 40Q24 37 30 33L33 34", "#805637", 2);
    }
    c.restore();
    c.restore();
    body(c, pose);
    pivot(c, 73, 49, 0.39 * tail);
    if (pig) {
      const curl = "M69 52C85 56 86 39 76 43C68 48 84 55 87 41";
      line(c, curl, outline, 5.4);
      line(c, curl, "#ffb498", 2.7);
    } else
      drawShape(c, "M67 48Q80 44 80 54Q75 65 68 58Q63 54 67 48Z", "#fff5dc", 2);
    c.restore();
  });
}

function rearChick() {
  const feather = "#ffcf41",
    light = "#ffea86";
  return animal(
    1.9,
    (c, { dip, flick, tail, blink }) => {
      const feet = "M41 64V81L34 84M41 81L46 84M64 68V86L56 88M64 86L69 88";
      line(c, feet, outline, 4.6);
      line(c, feet, "#e59c3f", 2.1);
      pivot(c, 40, 44, -0.93 * dip, 2 * dip, 10 * dip);
      drawShape(c, "M20 32L9 37L23 41Z", "#efb343");
      drawShape(
        c,
        "M17 31Q23 12 40 19Q58 22 58 51Q39 65 22 50Q13 44 17 31Z",
        light,
      );
      drawShape(c, "M25 21L25 13L34 17L43 13L41 22", light);
      drawEye(c, 24, 31, 2.6, blink);
      c.restore();
      drawShape(
        c,
        "M26 50Q31 31 51 32Q81 33 84 57Q85 81 56 80Q22 79 26 50Z",
        feather,
      );
      shape(
        c,
        "M28 54Q35 69 49 71Q72 78 82 54Q82 79 54 78Q30 77 28 54Z",
        "#a75d2b55",
      );
      pivot(c, 37, 48, 0.2 * flick);
      drawShape(
        c,
        "M32 46Q39 36 52 47L63 64Q52 72 40 63Q28 59 32 46Z",
        feather,
      );
      line(c, "M35 48Q41 43 49 49M40 54L43 56M49 58L52 60", light, 2.6);
      c.restore();
      pivot(c, 72, 57, 0.23 * tail);
      drawShape(c, "M62 56Q72 55 87 44Q91 65 71 69Z", light);
      c.restore();
    },
    "chick",
  );
}

export const rearAnimalArt: typeof animalArt = {
  galinha: hen(false, true),
  "galinha-branca": hen(true, true),
  pintinho: rearChick(),
  vaca: rearHerd("vaca"),
  nelore: rearHerd("nelore"),
  holandesa: rearHerd("holandesa"),
  boi: rearHerd("boi"),
  bezerro: rearHerd("bezerro"),
  cavalo: rearHerd("cavalo"),
  egua: rearHerd("egua"),
  potro: rearHerd("potro"),
  porco: rearSmall(true, false),
  leitao: rearSmall(true, true),
  carneiro: rearSmall(false, false),
  cordeiro: rearSmall(false, true),
};
