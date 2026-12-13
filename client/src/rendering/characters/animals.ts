import { line, oval, shape } from "../environment/shapes.ts";

const tinta = "#55341f";

function recorte(
  ctx: CanvasRenderingContext2D,
  d: string,
  cor: string,
  largura = 2.8,
) {
  shape(ctx, d, cor);
  line(ctx, d, tinta, largura);
}

function olho(ctx: CanvasRenderingContext2D, x: number, y: number, raio = 2.7) {
  oval(ctx, x, y, raio, raio * 1.23, 0.03, "#392a22");
  oval(
    ctx,
    x - raio * 0.29,
    y - raio * 0.42,
    raio * 0.36,
    raio * 0.36,
    0,
    "#fff9dc",
  );
}

function desenhar(pintar: (context: CanvasRenderingContext2D) => void) {
  return (ctx: CanvasRenderingContext2D) => {
    ctx.save();
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    pintar(ctx);
    ctx.restore();
  };
}

const galinha = desenhar((ctx) => {
  // A cauda tem três penas abertas, em contraponto à crista arredondada.
  recorte(
    ctx,
    "M58 56 Q61 36 72 28 Q78 24 75 37 Q84 25 88 30 Q91 34 82 45 Q93 39 92 45 Q90 58 72 65 Z",
    "#86603c",
  );
  shape(
    ctx,
    "M64 52 Q68 39 74 32 Q69 44 69 52 Q77 38 85 33 Q77 46 74 54 Z",
    "#e6a84f",
  );
  const pes =
    "M47 69 L46 82 L39 85 M46 82 L49 85 M59 70 L58 85 L51 88 M58 85 L62 88";
  line(ctx, pes, tinta, 4.6);
  line(ctx, pes, "#e59c3f", 2.1);
  recorte(
    ctx,
    "M24 42 C23 32 29 23 40 24 C53 24 54 35 58 41 Q63 47 76 44 C85 53 78 69 69 74 C60 81 43 80 34 72 Q23 63 24 53 Z",
    "#e9a345",
  );
  shape(
    ctx,
    "M29 55 Q33 71 51 74 Q70 79 79 56 Q77 73 63 76 Q42 82 32 68 Z",
    "#c47834",
  );
  shape(
    ctx,
    "M26 42 Q25 28 39 26 Q48 26 51 36 Q51 44 58 47 Q55 49 50 47 Q52 53 46 51 Q48 57 42 54 Q43 60 37 57 Q35 62 31 58 Q26 52 26 42 Z",
    "#fff0bc",
  );
  recorte(
    ctx,
    "M29 28 Q23 21 27 17 Q29 15 33 19 Q33 10 38 11 Q42 11 41 18 Q47 12 50 17 Q53 22 44 27 Q36 25 29 28 Z",
    "#cf5a39",
  );
  shape(
    ctx,
    "M29 19 Q30 18 33 21 L33 23 Q29 23 29 19 Z M36 14 Q40 12 38 19 Q36 19 36 14 Z",
    "#ffad78",
  );
  recorte(
    ctx,
    "M26 46 Q32 45 34 51 Q34 58 29 59 Q23 59 24 53 Z",
    "#c95538",
    2.2,
  );
  recorte(
    ctx,
    "M25 38 Q29 40 28 46 Q23 49 13 45 Q17 40 25 38 Z",
    "#efb343",
    2.4,
  );
  shape(ctx, "M16 44 Q20 41 25 41 L26 43 Z", "#ffe293");
  olho(ctx, 37, 39, 3.1);
  oval(ctx, 39, 45.5, 3.7, 1.8, -0.1, "#f3b378");
  recorte(
    ctx,
    "M46 54 Q51 47 60 49 Q69 51 75 49 Q73 59 65 65 Q55 72 48 66 Q43 62 46 54 Z",
    "#dda14f",
    2.3,
  );
  shape(
    ctx,
    "M48 56 Q51 48 61 51 Q65 53 69 52 Q64 55 58 55 Q52 54 48 59 Z",
    "#f6c779",
  );
  line(ctx, "M54 63 Q58 64 61 60 M61 62 Q65 61 68 57", "#9a632f", 1.65);
});

const porco = desenhar((ctx) => {
  recorte(
    ctx,
    "M43 63 Q49 62 53 68 L50 82 Q49 85 43 83 L42 72 Z M65 65 L75 65 L73 82 Q72 85 66 83 L64 74 Z",
    "#c57e70",
  );
  const rabo = "M79 56 C92 57 94 42 87 42 C82 42 82 50 88 49 Q92 48 93 42";
  line(ctx, rabo, tinta, 5.2);
  line(ctx, rabo, "#ec9c87", 2.7);
  recorte(
    ctx,
    "M32 43 C40 31 62 30 75 38 C88 45 88 61 81 70 L79 85 Q76 90 70 86 L68 75 Q54 81 41 75 L38 86 Q34 90 28 87 L28 72 Q19 66 23 55 Z",
    "#eda18e",
  );
  shape(
    ctx,
    "M39 68 Q53 74 66 69 Q77 66 83 56 Q83 68 77 71 L76 84 L72 85 L70 73 Q54 79 39 72 L36 85 L32 85 L33 73 Z",
    "#d38376",
  );
  shape(ctx, "M45 39 Q59 32 71 38 Q77 40 78 44 Q65 38 54 41 Z", "#ffc6ad");
  line(ctx, "M30 84 Q33 82 37 84 M71 83 Q74 81 78 83", "#995f54", 1.7);
  recorte(
    ctx,
    "M22 38 Q14 36 14 24 Q14 19 19 21 Q29 22 32 31 Z",
    "#de8a7a",
    2.5,
  );
  recorte(
    ctx,
    "M17 43 C18 33 25 29 35 29 Q43 29 48 35 Q55 41 52 53 Q51 64 41 69 Q25 75 16 65 Q10 55 17 43 Z",
    "#f4af99",
  );
  shape(ctx, "M21 41 Q24 31 35 32 Q40 31 43 35 Q31 34 26 41 Z", "#ffcfb2");
  recorte(ctx, "M37 35 Q40 24 51 22 Q55 22 54 28 Q53 36 47 41", "#f2a591", 2.5);
  shape(ctx, "M42 35 Q44 28 51 26 Q50 34 46 37 Z", "#c77268");
  olho(ctx, 19.7, 46.3, 2.0);
  olho(ctx, 35, 44.8, 2.9);
  oval(ctx, 39.3, 53, 4.4, 2.5, -0.15, "#e68c7c");
  recorte(
    ctx,
    "M10 52 Q12 48 20 48 Q28 47 31 53 Q34 60 27 64 Q18 68 11 63 Q6 59 10 52 Z",
    "#e88f85",
    2.6,
  );
  shape(ctx, "M12 53 Q17 48 25 51 Q27 52 26 53 Q18 52 13 55 Z", "#ffc4b0");
  oval(ctx, 14.3, 57, 1.65, 2.5, 0.08, "#844e44");
  oval(ctx, 23.7, 56, 2.05, 2.9, 0.08, "#844e44");
  line(ctx, "M30 62 Q34 64 37 60", tinta, 1.7);
});

const vaca = desenhar((ctx) => {
  recorte(
    ctx,
    "M42 62 L52 63 L50 80 Q46 84 41 81 Z M65 61 L73 64 L74 79 Q71 84 65 81 Z",
    "#c6ad88",
  );
  line(ctx, "M78 44 Q87 43 87 56 Q87 63 91 66", tinta, 4);
  recorte(ctx, "M89 60 Q96 66 91 74 Q85 71 87 65 Z", "#72604c", 2);
  recorte(
    ctx,
    "M31 43 C42 32 64 30 76 37 Q88 43 84 58 Q82 65 80 69 L80 85 Q76 90 69 87 L67 72 Q55 76 43 72 L40 86 Q35 90 29 87 L30 70 Q24 64 27 53 Z",
    "#f7e8bd",
  );
  shape(
    ctx,
    "M45 69 Q70 75 82 57 Q81 67 77 70 L77 83 L72 84 L69 69 Q56 75 44 71 Z",
    "#d6bd91",
  );
  shape(
    ctx,
    "M49 35 Q59 32 66 34 Q71 38 65 43 Q61 46 64 52 Q64 57 58 58 Q50 59 49 51 Q48 47 43 45 Q38 42 43 37 Z",
    "#625346",
  );
  shape(ctx, "M50 36 Q57 34 63 35 Q62 37 58 37 L50 39 Z", "#87785d");
  shape(
    ctx,
    "M79 44 Q85 50 81 59 Q78 64 77 67 Q69 64 72 58 Q75 53 72 50 Q71 44 79 44 Z",
    "#79634c",
  );
  recorte(
    ctx,
    "M30 81 Q35 79 41 81 L40 86 Q35 90 29 87 Z M69 81 Q75 79 80 81 L80 85 Q77 89 70 87 Z",
    "#77604c",
    2,
  );
  recorte(
    ctx,
    "M22 30 Q16 26 18 17 Q19 14 21 18 Q23 22 29 23 Z M37 24 Q43 21 44 15 Q46 12 47 17 Q49 23 43 30 Z",
    "#dfb76f",
    2.4,
  );
  recorte(
    ctx,
    "M24 33 Q16 24 8 30 Q7 37 15 39 Q21 41 25 37 Z M41 31 Q50 23 59 27 Q58 37 51 39 Q44 41 40 36 Z",
    "#f3dab1",
    2.6,
  );
  shape(
    ctx,
    "M46 34 Q50 29 55 29 Q53 35 46 36 Z M11 32 Q15 31 19 35 Q14 35 11 32 Z",
    "#d39479",
  );
  recorte(
    ctx,
    "M16 39 Q18 29 25 26 Q24 22 29 21 Q33 20 35 24 Q38 21 41 23 L40 26 Q50 29 49 41 L46 55 Q44 65 34 67 Q20 70 14 60 Q11 53 16 39 Z",
    "#fff0c9",
  );
  shape(
    ctx,
    "M39 29 Q47 32 47 39 Q48 47 43 51 Q38 54 34 48 Q31 43 32 39 Q32 33 39 29 Z",
    "#76624d",
  );
  olho(ctx, 20.7, 41.3, 2.0);
  olho(ctx, 38.3, 40.4, 2.8);
  recorte(
    ctx,
    "M12 51 Q17 46 26 48 Q37 46 42 52 Q46 58 39 64 Q31 71 19 67 Q10 64 10 58 Q9 54 12 51 Z",
    "#eaa68d",
    2.6,
  );
  shape(
    ctx,
    "M14 53 Q19 48 26 51 Q34 49 38 52 Q27 52 23 54 Q17 52 14 55 Z",
    "#ffd0aa",
  );
  oval(ctx, 17.4, 55.8, 1.9, 2.25, 0.23, "#8c5746");
  oval(ctx, 32.2, 55.1, 2.3, 2.7, 0.23, "#8c5746");
  line(ctx, "M26 63 Q31 65 35 61", tinta, 1.5);
});

const carneiro = desenhar((ctx) => {
  recorte(
    ctx,
    "M43 66 L51 66 L50 81 Q46 85 42 81 Z M62 65 L70 66 L70 81 Q66 84 62 81 Z",
    "#ab8766",
  );
  recorte(
    ctx,
    "M31 65 L42 66 L39 86 Q33 90 29 86 Z M69 64 L78 63 L78 85 Q74 90 68 86 Z",
    "#cfab80",
  );
  recorte(
    ctx,
    "M30 82 Q35 80 40 82 L39 86 Q35 89 29 87 Z M69 81 Q73 80 78 81 L78 85 Q74 90 68 86 Z",
    "#755e4b",
    2,
  );
  recorte(ctx, "M78 42 Q88 37 92 45 Q92 51 86 51 L79 56 Z", "#dfc994", 2.5);
  recorte(
    ctx,
    "M29 44 Q30 35 38 34 Q40 25 50 28 Q57 22 64 28 Q73 24 77 32 Q85 31 86 40 Q91 45 86 51 Q89 60 82 63 Q81 72 73 71 Q68 78 60 73 Q54 79 47 73 Q39 77 34 71 Q24 72 24 63 Q17 55 24 48 Z",
    "#f7e7b7",
  );
  shape(
    ctx,
    "M28 55 Q29 62 36 62 Q39 69 45 66 Q50 72 57 68 Q62 73 67 67 Q77 70 78 62 Q83 62 85 55 Q86 61 80 63 Q79 71 72 69 Q67 76 60 71 Q53 77 47 71 Q39 75 35 69 Q27 70 26 62 Z",
    "#deca98",
  );
  line(ctx, "M49 37 Q50 32 56 33 M65 35 Q70 32 73 37", "#fff6d9", 3.1);
  line(ctx, "M54 59 Q56 61 59 57 M69 54 Q73 55 75 51", "#d0b782", 1.6);
  recorte(
    ctx,
    "M21 34 Q15 35 13 30 Q9 23 15 19 Q23 15 27 22 L27 33 Z",
    "#c39557",
    2.4,
  );
  recorte(
    ctx,
    "M18 35 Q20 28 32 27 Q44 28 47 39 Q49 49 40 58 Q34 65 25 65 Q16 66 11 59 Q8 54 12 46 Z",
    "#d8b280",
  );
  shape(
    ctx,
    "M12 52 Q16 56 22 58 Q30 61 39 55 Q33 65 22 63 Q12 63 12 55 Z",
    "#bb9066",
  );
  recorte(
    ctx,
    "M13 49 Q20 47 25 52 Q25 58 18 60 Q10 59 10 54 Z",
    "#b28a66",
    2.0,
  );
  shape(ctx, "M11 52 Q14 50 17 52 Q16 55 13 55 Z", tinta);
  line(ctx, "M17 58 Q20 61 24 57", tinta, 1.5);
  olho(ctx, 24, 43, 2.7);
  recorte(
    ctx,
    "M15 35 Q13 30 18 27 Q16 21 23 20 Q26 15 32 19 Q40 16 42 23 Q46 28 42 32 Q38 35 33 32 Q29 38 24 34 Q19 39 15 35 Z",
    "#fff0c8",
    2.5,
  );
  recorte(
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
});

const cavalo = desenhar((ctx) => {
  recorte(
    ctx,
    "M40 58 L51 61 L48 81 Q44 85 39 81 Z M60 59 L70 61 L68 81 Q63 84 60 80 Z",
    "#ae734a",
  );
  recorte(
    ctx,
    "M75 40 Q86 32 90 45 Q93 54 90 60 Q88 66 93 70 Q84 73 80 67 Q75 60 81 50 Q82 46 76 47 Z",
    "#694333",
  );
  line(ctx, "M83 40 Q90 42 87 51", "#9d6446", 2.2);
  recorte(
    ctx,
    "M29 39 Q32 27 41 26 Q50 26 55 38 Q60 43 69 40 Q78 36 83 44 Q90 53 80 65 L77 85 Q73 90 67 86 L66 72 Q55 75 44 70 L39 86 Q33 90 28 86 L32 66 Q24 59 26 50 Z",
    "#c88754",
  );
  shape(
    ctx,
    "M33 57 Q40 68 52 68 Q74 73 84 53 Q83 61 77 65 L75 82 L70 83 L68 69 Q53 74 43 67 L38 82 L32 83 L35 65 Z",
    "#ad6945",
  );
  shape(
    ctx,
    "M58 44 Q65 44 71 41 Q76 39 80 44 Q72 43 67 46 Q61 47 58 44 Z",
    "#e5ab71",
  );
  recorte(
    ctx,
    "M30 81 Q34 79 40 81 L39 86 Q34 89 28 87 Z M68 80 Q72 79 78 81 L77 85 Q73 89 67 87 Z",
    "#664737",
    2.1,
  );
  recorte(
    ctx,
    "M39 23 Q46 22 50 28 Q55 27 57 35 Q61 38 60 45 Q61 49 64 51 Q58 54 52 50 Q53 54 55 56 Q45 55 42 47 Q39 37 35 32 Z",
    "#704835",
    2.5,
  );
  line(ctx, "M46 29 Q50 31 51 37 M52 39 Q55 42 54 46", "#a36948", 2.2);
  recorte(
    ctx,
    "M23 27 Q15 22 17 12 Q18 9 21 12 Q28 15 29 24 Z",
    "#b37950",
    2.5,
  );
  recorte(
    ctx,
    "M16 38 Q19 28 27 24 Q38 18 45 28 Q52 38 44 49 Q40 53 32 56 Q23 66 15 63 Q5 61 8 52 Q9 47 16 38 Z",
    "#d69a62",
  );
  recorte(ctx, "M32 25 Q33 15 40 10 Q43 8 44 12 Q46 21 39 28", "#d49b68", 2.4);
  shape(ctx, "M36 24 Q36 19 41 14 Q43 19 38 24 Z", "#ab6d57");
  shape(
    ctx,
    "M19 36 Q22 30 30 28 Q25 34 25 40 L20 49 L14 49 L18 41 Z",
    "#fff0c8",
  );
  recorte(
    ctx,
    "M16 34 Q16 26 22 23 Q28 18 35 22 Q39 24 38 29 Q35 33 30 34 Q32 30 31 28 Q26 35 18 37 Z",
    "#734b38",
    2.4,
  );
  line(ctx, "M21 29 Q25 23 30 24", "#aa7252", 2.2);
  olho(ctx, 32.6, 38.9, 3.0);
  oval(ctx, 35, 47, 4.1, 2.1, -0.3, "#df9c75");
  recorte(
    ctx,
    "M10 48 Q14 44 21 47 Q29 50 28 55 Q27 63 19 65 Q11 66 8 61 Q5 55 10 48 Z",
    "#e9bd94",
    2.5,
  );
  oval(ctx, 13.7, 51.7, 1.9, 2.2, 0.5, "#81573f");
  line(ctx, "M17 60 Q21 61 24 57", tinta, 1.7);
});

export const animalArt = { galinha, porco, vaca, carneiro, cavalo };
