import type { Avatar } from "../../entities/model.ts";
import { context2D } from "../canvas.ts";
// Retrato original em camadas. A área lógica é de 96 × 96 unidades.
export const avatarPalettes: Record<
  "pele" | "roupa",
  Record<string, string>
> = {
  pele: {
    porcelana: "#ffdfc7",
    clara: "#dba37a",
    mel: "#c78954",
    media: "#ac6945",
    escura: "#6d402d",
    cafe: "#47291d",
    branca: "#ffffff",
    preta: "#191721",
    azul: "#53b8f8",
    rosa: "#ff91c4",
    vermelha: "#ec5144",
    verde: "#72cf5a",
  },
  roupa: { verde: "#42765a", azul: "#3f6d8b", terracota: "#a9543d" },
};
const outline = "#453729";

function hexColor(value: unknown, fallback: string) {
  return typeof value === "string" && /^#[\da-f]{6}$/i.test(value)
    ? value
    : fallback;
}

const haircuts = {
  masculino: [
    [
      "M25 46 Q21 42 23 34 Q19 31 23 26 Q20 20 27 20 Q27 13 34 15 Q38 8 45 13 Q51 8 57 13 Q63 9 67 16 Q76 15 75 23 Q81 29 75 35 Q76 43 70 46 L67 35 Q62 32 61 28 Q54 31 49 26 Q41 32 38 28 Q33 35 29 33 L29 44 Z",
      "#49392d",
    ],
    [
      "M24 47Q16 27 28 23Q21 11 39 14Q55 17 65 6Q79 11 70 25Q79 32 69 46L65 30Q51 40 32 31L28 46Z",
      "#b45124",
    ],
    [
      "M24 45Q17 12 45 13Q78 10 70 47L65 35L58 31Q45 40 29 37L27 46Z",
      "#292535",
    ],
    [
      "M23 48Q11 46 16 36Q7 28 18 22Q17 10 29 12Q34 1 44 8Q55 0 62 10Q75 5 76 19Q89 24 80 35Q84 48 69 48L65 37Q58 40 53 35Q47 40 40 35Q32 41 27 36Z",
      "#432523",
    ],
  ],
  feminino: [
    [
      "M21 48Q13 22 32 14Q45 8 49 15Q72 6 75 36L71 49Q63 38 49 27Q44 36 27 40Z",
      "#754024",
    ],
    [
      "M17 62Q12 14 42 12Q82 7 78 62L65 63L66 37L55 38L52 30L51 38H29L30 62Z",
      "#362639",
    ],
    [
      "M23 61Q10 60 16 44Q10 20 32 14Q70 0 79 34Q86 50 73 65L66 54L67 37Q52 36 44 27Q42 37 28 43Z",
      "#b74a21",
    ],
    [
      "M24 48Q14 26 34 17C24-1 69-3 60 17Q81 23 70 49L64 37Q50 34 44 24Q41 36 29 39Z",
      "#80472e",
    ],
  ],
} as const;
export function hairStyle(avatar: Partial<Avatar>): readonly [string, string] {
  const styles =
    avatar?.sexo === "feminino" ? haircuts.feminino : haircuts.masculino;
  return styles[Number(avatar?.cabelo) - 1] ?? styles[0];
}

export function drawAvatar(
  canvas: HTMLCanvasElement,
  options: Partial<Avatar> = {},
) {
  const ctx = context2D(canvas);
  if (!canvas.width || !canvas.height) return;

  const skin = hexColor(
    avatarPalettes.pele[options.pele ?? ""] ?? options.pele,
    avatarPalettes.pele.media,
  );
  const shirt = hexColor(
    avatarPalettes.roupa[options.roupa ?? ""] ?? options.roupa,
    avatarPalettes.roupa.verde,
  );
  const female = options.sexo === "feminino";
  const hat = options.chapeu ?? "palha";
  const scale = Math.min(canvas.width, canvas.height) / 96;

  ctx.save();
  ctx.resetTransform();
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.translate(
    (canvas.width - scale * 96) / 2,
    (canvas.height - scale * 96) / 2,
  );
  ctx.scale(scale, scale);
  ctx.lineJoin = "round";
  ctx.lineCap = "round";

  function drawShape(
    pathData: string,
    fill: string | null,
    stroke: string | null = outline,
    width = 1.8,
  ) {
    const path = new Path2D(pathData);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill(path);
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = width;
      ctx.stroke(path);
    }
  }

  function drawFace() {
    drawShape("M38 61 L59 61 L61 73 Q56 80 49 82 Q38 79 34 72 Z", skin);
    drawShape(
      "M38 63 Q48 72 60 63 L60 70 Q49 75 37 68 Z",
      "rgba(75,37,22,.19)",
      null,
    );
    drawShape("M25 44 C19 42 20 55 28 56 M68 44 C77 41 74 54 68 55", skin);
    drawShape(
      "M25 34 Q29 19 48 19 Q69 19 70 36 L68 52 Q65 61 58 66 Q52 70 45 68 Q34 66 29 58 Q26 51 25 44 Z",
      skin,
    );
    drawShape(...hairStyle(options));
    const face = options.rosto ?? "sorriso";
    const ink = ["preta", "cafe", "escura"].includes(options.pele ?? "")
      ? "#ffe5bd"
      : "#392021";
    drawShape("M31 42 Q36 39 41 41 M54 41 Q59 39 64 42", null, ink, 1.8);
    for (const x of [37, 58]) {
      ctx.save();
      ctx.translate(x, 48);
      drawShape("M-8 5Q-5 2 0 5Q-4 9-8 5", "#ff78665e", null);
      if (face === "alegre" || (face === "piscada" && x === 58)) {
        drawShape("M-4 1Q0-5 4 1", null, ink, 2.2);
      } else {
        drawShape(
          "M-4 1C-4-6 4-6 4 1C4 6-4 6-4 1Z",
          "#fffdf3",
          "#593021",
          0.85,
        );
        drawShape("M-2 0C-2-4 3-4 3 0C3 5-2 5-2 0Z", "#321d18", null);
        drawShape("M-1-1L0-2", "#fff", "#fff", 1.5);
      }
      if (face === "oculos") {
        drawShape(
          "M-8 0A8 7 0 1 0 8 0A8 7 0 1 0-8 0",
          "#87eaff38",
          "#2a2025",
          2.3,
        );
        drawShape("M-6-2L-3-5", null, "#ffffffb0", 1.5);
      }
      ctx.restore();
    }
    if (face === "oculos")
      drawShape(
        "M45 48Q48 46 50 48M25 45L29 47M66 47L70 45",
        null,
        "#2a2025",
        2,
      );
    drawShape("M48 49L46 53L50 53", null, ink, 1);
    if (face === "alegre" || face === "piscada") {
      drawShape("M40 56Q48 59 56 56Q49 71 40 56Z", "#842533", ink, 1.3);
      drawShape("M44 61Q48 58 52 61Q48 65 44 61", "#ff887b", null);
    } else drawShape("M42 58Q48 63 54 57", null, ink, 2);
  }

  function drawClothes() {
    drawShape(
      "M5 93 Q7 83 17 78 L35 71 Q40 76 48 78 Q55 78 62 71 L78 77 Q88 82 91 93 Q69 96 48 95 Q22 96 5 93 Z",
      shirt,
    );
    drawShape(
      "M35 71 L48 78 L41 85 L33 74 M61 71 L48 78 L55 85 L64 74",
      null,
      "rgba(29,35,25,.52)",
      1.5,
    );
    drawShape(
      "M23 77 L29 75 L36 95 L28 95 Z M66 73 L72 75 L67 94 L60 95 Z",
      "#d6b37a",
    );
    drawShape("M34 89 Q47 91 62 88 L64 95 L33 95 Z", "#d6b37a");
    drawShape("M31 86 L31.1 86 M64 85 L64.1 85", null, "#5b4933", 2.4);
  }

  if (female && !["2", "4"].includes(options.cabelo ?? "")) {
    drawShape(
      "M24 32Q16 39 20 56Q21 62 14 67Q22 78 40 73L61 73Q73 77 83 66Q76 65 76 46Q78 28 66 22Z",
      hairStyle(options)[1],
    );
  }
  drawFace();
  drawClothes();
  if (female && (options.cabelo || "1") === "1") {
    for (const side of [1, -1]) {
      ctx.save();
      ctx.translate(48, 0);
      ctx.scale(side, 1);
      drawShape(
        "M-25 33Q-21 34-19 32Q-17 44-21 54Q-25 61-19 68Q-31 66-28 52Q-26 43-25 33Z",
        "#754024",
      );
      drawShape("M-23 41Q-22 49-25 54", null, "#ad7041", 2);
      drawShape(
        "M-26 63Q-13 60-20 73Q-13 77-20 84Q-20 89-24 91Q-34 79-28 74Q-33 69-26 63Z",
        "#733d22",
      );
      drawShape("M-28 67L-22 72M-27 76L-22 80", null, "#ad7041", 2);
      drawShape(
        "M-25 84Q-34 77-32 88L-25 86Q-16 91-18 81Z",
        "#fa5651",
        outline,
        1,
      );
      ctx.restore();
    }
  }
  if (hat === "palha") {
    drawShape(
      "M27 31 L32 16 Q35 8 44 13 Q49 16 54 13 Q61 8 65 16 L71 31 Z",
      "#e7b967",
    );
    drawShape("M29 25 Q47 30 68 25 L71 31 Q52 39 27 32 Z", "#93633e");
    drawShape(
      "M8 31 Q11 27 25 29 Q47 36 70 28 Q83 24 88 28 Q87 34 77 37 Q51 45 22 38 Q11 36 8 31 Z",
      "#efd18b",
    );
    drawShape(
      "M15 32 Q29 39 51 38 M36 21 L39 16 M56 18 L62 21",
      null,
      "#bb8b47",
      1.1,
    );
  } else if (hat === "pano") {
    drawShape("M68 28 Q78 24 81 24 L77 31 L83 36 Q76 36 68 32 Z", "#8f4937");
    drawShape(
      "M24 32 Q21 22 30 15 Q44 5 59 12 Q70 15 73 29 L68 35 Q48 24 26 38 Z",
      "#b95f43",
    );
    drawShape("M26 32 Q43 20 68 29 M41 16 L49 14", null, "#eaa984", 1.6);
  }
  ctx.restore();
}
