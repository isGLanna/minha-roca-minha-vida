import { line, oval, shape } from "./shapes.ts";

const tinta = "#55341f";

function icone(desenhar: (context: CanvasRenderingContext2D) => void) {
  return (c: CanvasRenderingContext2D) => {
    c.save();
    c.lineJoin = "round";
    c.lineCap = "round";
    desenhar(c);
    c.restore();
  };
}

function forma(
  c: CanvasRenderingContext2D,
  d: string,
  cor: string,
  largura = 3.2,
) {
  shape(c, d, cor);
  line(c, d, tinta, largura);
}

function vagem(c: CanvasRenderingContext2D, angulo: number, escala: number) {
  c.save();
  c.translate(75, 23);
  c.rotate(angulo);
  c.scale(escala, escala);
  forma(
    c,
    "M0 0Q-8-17-24-11Q-36-17-46-9Q-60-10-66 2L-74 10Q-45 20-10 10Z",
    "#8ac634",
  );
  line(c, "M-59 0Q-36-10-14-6", "#def673", 3.5);
  forma(
    c,
    "M0 0Q-9 22-23 17Q-33 24-45 19Q-58 25-74 10Q-53-3-36 0Q-19-5 0 0Z",
    "#539938",
  );
  shape(c, "M-5 1Q-27 14-44 14Q-56 17-69 10Q-39-5-5 1Z", "#e1f680");
  for (const [x, y] of [
    [-55, 8],
    [-36, 5],
    [-17, 3],
  ]) {
    c.save();
    c.translate(x, y);
    c.rotate(-angulo);
    oval(c, 0, 0, 9, 9.4, 0, "#e5a73c");
    c.lineWidth = 2.6;
    c.strokeStyle = tinta;
    c.stroke();
    oval(c, -1.5, -2, 6.5, 6.3, 0, "#ffe789");
    oval(c, -3, -4, 3.3, 1.9, -0.5, "#fffbd2");
    line(c, "M4 1L3 4", "#aa622b", 2.4);
    c.restore();
  }
  c.restore();
}

const soja = icone((c) => {
  forma(c, "M65 24Q76 19 81 8Q88 7 90 13L73 30Z", "#81bc38");
  vagem(c, -0.24, 0.94);
  vagem(c, -1.14, 0.98);
  forma(
    c,
    "M74 22Q82 23 84 32L77 29L73 34Q68 33 67 29L60 28Q64 20 74 22Z",
    "#7db538",
    2.8,
  );
  line(c, "M68 25L73 26", "#d7f965", 2.6);
});

function pimentao(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  angulo: number,
  cor: string,
  sombra: string,
  luz: string,
) {
  c.save();
  c.translate(x, y);
  c.rotate(angulo);
  const casca =
    "M-6-26Q2-33 10-25C32-30 29-9 24 4Q24 29 12 27Q4 35-7 29Q-23 32-24 13C-31-8-30-32-6-26Z";
  shape(c, casca, cor);
  shape(
    c,
    "M-24 9Q-17 25-10 20Q0 29 9 17Q23 13 24-19Q29-14 24 4Q24 29 12 27Q4 35-7 29Q-23 32-24 9Z",
    sombra,
  );
  shape(
    c,
    "M-24-1Q-28-25-12-23Q-18-17-18 0ZM-8-7Q-3-21 7-13L10-2Q0-10-8-7Z",
    luz,
  );
  line(c, "M-10-6Q-15 14-7 29M12-7Q19 11 12 27", sombra, 3.4);
  line(c, casca, tinta, 3.3);
  forma(
    c,
    "M-5-26Q-4-36-12-38Q-13-46-6-45Q5-43 4-27Q13-26 15-19L4-21L-1-16L-7-22L-16-20Q-15-25-5-26Z",
    "#77b52f",
    2.8,
  );
  line(c, "M-7-41Q0-38 0-30", "#d2f376", 2.8);
  line(c, "M-21-8Q-21-14-18-15M-4-7L-3-9", "#fff5bb", 4);
  c.restore();
}

const pimentoes = icone((c) => {
  pimentao(c, 36, 53, -0.17, "#ffcb1e", "#e47b12", "#ffea69");
  pimentao(c, 63, 61, 0.22, "#fa4931", "#ba2135", "#ff9560");
});

const pimenta = icone((c) => {
  const fruto =
    "M55 24C31 30 48 62 11 80Q4 84 12 88C39 96 71 73 79 46Q86 21 55 24Z";
  shape(c, fruto, "#ef3031");
  shape(c, "M9 85Q61 86 78 32Q87 45 63 71Q38 96 9 85Z", "#aa1430");
  shape(c, "M19 80Q42 66 44 42Q47 27 59 32Q54 64 19 80Z", "#ff7031");
  line(c, fruto, tinta, 3.5);
  line(c, "M49 48Q50 42 54 39M44 59L43 61", "#fff5a6", 4.5);
  forma(
    c,
    "M65 23Q69 8 86 8Q92 9 90 16Q79 15 75 28Q85 31 81 48Q77 40 68 39L63 45L59 34Q53 29 45 33Q47 20 65 23Z",
    "#78bb31",
  );
  shape(c, "M58 25Q75 24 79 39L67 35L64 39L61 32L50 29Z", "#469536");
  line(c, "M72 21Q76 13 84 12M54 27L61 27", "#d8fd65", 3.4);
});

const linho = icone((c) => {
  forma(c, "M44 91Q53 75 44 47L50 43Q60 68 51 92Z", "#81bf37");
  forma(c, "M51 85Q59 56 90 53Q76 84 51 85Z", "#4fa944");
  forma(c, "M49 86Q22 86 11 65Q40 64 49 86Z", "#89cb3b");
  line(c, "M58 79L78 62M42 81L23 71", "#dbfc7b", 3);
  c.translate(46, 39);
  c.scale(0.92, 0.92);
  for (let i = 0; i < 5; i++) {
    c.save();
    c.rotate((i * Math.PI * 2) / 5);
    forma(
      c,
      "M0 4C-9-2-26-25-11-31Q-2-36 6-32C28-31 14-8 0 4Z",
      "#61cffe",
      2.8,
    );
    shape(c, "M0 2Q16-12 13-27Q9-15 3-9L0-25L-2-8L-10-15Z", "#4788e8");
    shape(c, "M0 0L-6-13L0-8L5-12L3-1Z", "#dffcff");
    c.restore();
  }
  line(
    c,
    "M-10-22Q-10-28-3-28M-29 0Q-28-6-24-8M16-15Q25-18 28-13",
    "#d0faff",
    3.8,
  );
  oval(c, 0, 0, 8, 8, 0, "#ffb425");
  c.strokeStyle = tinta;
  c.lineWidth = 2.8;
  c.stroke();
  oval(c, -2, -2, 4.5, 4, 0, "#fff89a");
});

const protea = icone((c) => {
  forma(c, "M46 92L45 70L55 69L54 91Z", "#72ae3a");
  forma(
    c,
    "M49 85Q14 92 9 62Q36 60 49 85ZM50 85Q61 62 91 61Q87 90 50 85Z",
    "#458940",
  );
  line(c, "M37 81L18 68M62 81L82 68", "#aeda51", 3.4);
  forma(
    c,
    "M18 57L14 22Q24 25 32 35L31 13L43 25L50 8L58 25L70 13L69 35L86 23L81 58Z",
    "#d42661",
  );
  forma(
    c,
    "M25 57Q19 38 34 26L38 28L42 21L47 24L52 18L57 24L62 22L65 30Q81 39 74 58Z",
    "#ffb879",
    2.8,
  );
  line(
    c,
    "M32 36L39 52M41 32L44 46M49 28L50 46M59 30L56 47M68 37L62 50",
    "#fff4b7",
    4,
  );
  forma(
    c,
    "M52 76Q13 73 8 40Q24 43 32 52L24 29Q46 38 52 64Q55 43 76 31L69 54Q77 44 92 41Q83 76 52 76Z",
    "#fa5385",
  );
  shape(c, "M15 47Q27 49 39 65Q27 62 15 47ZM30 36Q45 47 45 56Z", "#ffb1bb");
  shape(c, "M57 72Q73 68 87 48Q80 70 57 72Z", "#bd1b59");
  forma(
    c,
    "M50 79Q30 76 24 57L41 63Q40 52 50 39Q60 52 59 63L76 56Q69 76 50 79Z",
    "#ff79a5",
    2.9,
  );
  shape(c, "M32 64Q50 78 58 57L58 66L71 61Q53 87 32 64Z", "#e5306c");
  line(c, "M45 59L49 49M20 50L25 54", "#ffe2d1", 3.6);
});

function bractea(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  angulo: number,
  escala: number,
  cor: string,
) {
  c.save();
  c.translate(x, y);
  c.rotate(angulo);
  c.scale(escala, escala);
  forma(c, "M0 3C-24-4-19-23-10-29L0-39L10-29C20-20 23-6 0 3Z", cor, 2.8);
  shape(c, "M-7-5Q9-9 9-27Q26-10 0 1Z", "#337c52");
  shape(c, "M-11-25L0-37L10-26L1-30Z", "#946497");
  line(c, "M-11-13Q-13-20-6-24", "#d2ec79", 3.6);
  c.restore();
}

const alcachofra = icone((c) => {
  forma(c, "M39 89Q46 79 45 65L60 66L54 93Z", "#6da342");
  line(c, "M46 87L50 76", "#d5ef74", 3);
  bractea(c, 50, 47, 0, 1, "#88bd52");
  bractea(c, 41, 54, -0.48, 1.12, "#8bc942");
  bractea(c, 59, 54, 0.48, 1.12, "#53a15b");
  bractea(c, 50, 65, 0, 1.1, "#80b948");
  bractea(c, 38, 69, -0.72, 1.1, "#8ac249");
  bractea(c, 62, 69, 0.72, 1.1, "#62ae4e");
  bractea(c, 49, 78, -0.04, 0.96, "#92cb48");
});

const lirio = icone((c) => {
  forma(c, "M44 90Q53 71 44 44L51 40Q62 72 50 92Z", "#83bc40");
  forma(c, "M52 84Q59 64 88 60Q77 78 52 84Z", "#70a936");
  forma(c, "M49 83Q25 80 16 58Q39 64 49 83Z", "#9ecd42");
  line(c, "M56 81L75 68M40 76L26 65", "#def082", 2.5);
  c.translate(49, 39);
  for (const [angle, size] of [
    [0.1, 0.82],
    [2.15, 0.81],
    [-1.99, 0.83],
    [-1.04, 1],
    [1.08, 1],
    [3.14, 0.8],
  ]) {
    c.save();
    c.rotate(angle);
    c.scale(size, size);
    forma(c, "M0 3Q-20-10-7-29L-2-37Q14-23 10-11L3 3Z", "#ffca25", 3);
    shape(c, "M1 0Q-6-15 1-30Q3-13 8-12Z", "#ff9132");
    line(c, "M-7-18Q-6-25-3-29", "#fff69a", 3.2);
    c.restore();
  }
  oval(c, 0, 0, 8, 7, 0, "#be491e");
  for (const [x, y] of [
    [-9, -9],
    [0, -13],
    [9, -8],
  ]) {
    line(c, `M0 3L${x} ${y}`, "#914120", 2);
    oval(c, x, y, 2.7, 3.4, -0.6, "#743128");
  }
});
export const botany = {
  soja,
  pimentoes,
  pimenta,
  lirio,
  protea,
  alcachofra,
  linho,
};
