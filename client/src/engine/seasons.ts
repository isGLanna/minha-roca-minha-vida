type Season = "summer" | "autumn" | "winter" | "spring";

// Um ano agrícola dura quatro meses reais, com a mesma virada para todos os jogadores.
const monthInBrazil = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/Sao_Paulo",
  month: "numeric",
});

export function seasonAt(ms: number): Season {
  switch (Number(monthInBrazil.format(ms)) % 4) {
    case 1:
      return "autumn";
    case 2:
      return "winter";
    case 3:
      return "spring";
    default:
      return "summer";
  }
}

let minute: number | undefined;
let current = seasonAt(Date.now());

export function updateSeason(ms: number) {
  const key = Math.floor(ms / 60000);
  if (key !== minute) {
    minute = key;
    current = seasonAt(ms);
  }
  return current;
}

export const season = () => current;

const names = {
  summer: "Verão",
  autumn: "Outono",
  winter: "Inverno",
  spring: "Primavera",
};
export const seasonName = () => names[current];

// Pequenos elementos independentes do canvas do terreno. O navegador anima
// apenas posição e opacidade, sem repintar centenas de objetos na fazenda.
export function weatherLayer(scene: HTMLElement, signal: AbortSignal) {
  const layer = document.createElement("div");
  layer.className = "weather";
  layer.setAttribute("aria-hidden", "true");
  scene.append(layer);
  signal.addEventListener("abort", () => layer.remove(), { once: true });
  let previous: string | undefined;
  return (motion: boolean) => {
    const key = motion ? current : "";
    if (previous === key) return;
    previous = key;
    layer.replaceChildren();
    if (!motion) return;
    const amount = { summer: 7, autumn: 17, winter: 48, spring: 21 }[current];
    for (let i = 0; i < amount; i++) {
      const piece = document.createElement("i");
      piece.className = "weather-piece";
      const period = 8 + ((i * 13) % 17) * 0.54;
      piece.style.left = `${((i + 0.5) * 100) / amount}%`;
      piece.style.animationDuration = `${period}s`;
      piece.style.animationDelay = `${-((i * 0.618) % 1) * period}s`;
      piece.style.setProperty(
        "--drift",
        `${(i % 3 === 1 ? -1 : 1) * (28 + ((i * 23) % 76))}px`,
      );
      piece.style.setProperty("--size", `${3 + ((i * 7) % 5)}px`);
      layer.append(piece);
    }
  };
}
