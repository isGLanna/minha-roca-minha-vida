export type Wallet = "coins" | "greenCoins";
export interface Item {
  tier?: number;
  inventoryOnly?: boolean;
  id: string;
  name: string;
  category: string;
  currency: Wallet;
  price: number;
  coinPrice?: number;
  description: string;
  level: number;
  sellPrice: number;
  growSeconds: number;
  reward: number;
  xp: number;
  packSize?: number;
}
export type Tier = 1 | 2 | 3;
export const tierNames = { 1: "Comum", 2: "Raro", 3: "Épico" } as const;
export const percent = (value: number) =>
  `${value.toLocaleString("pt-BR", { maximumFractionDigits: 3 })}%`;
export const greenNotes = (value: number) =>
  `${value} ${value === 1 ? "nota verde" : "notas verdes"}`;
export interface LevelPrize {
  greenCoins?: number;
  level: number;
  tier: Tier;
  item: string;
  quantity: number;
}
export interface Catalog {
  items: Item[];
  starterItems: Item[];
  youngItems?: Item[];
  rewards: {
    level: number;
    xpRequired: number;
    tierChances: [number, number, number];
    greenCoins: number;
  }[];
  rewardTiers: {
    tier: Tier;
    items: { item: string; quantity: number }[];
  }[];
}
export interface Farm {
  coins: number;
  greenCoins: number;
  xp: number;
  version: number;
  levelPrizes: LevelPrize[];
  inventory: Record<string, number>;
  youngAnimals?: {
    kind: string;
    adult: string;
    growAt: string;
    object?: string;
  }[];
  products: Record<string, number>;
  bounds: { minCol: number; maxCol: number; minRow: number; maxRow: number };
  objects: {
    id: string;
    residents?: WorldObject[];
    kind: string;
    col: number;
    row: number;
    slot?: number;
    blocking: boolean;
    rotation?: number;
    wide?: boolean;
    birthAt?: string;
    growAt?: string;
    production?: {
      product: string;
      label: string;
      quantity: number;
      readyAt: string;
      cooldownSeconds: number;
      coins: number;
      xp: number;
    };
    quantity: number;
  }[];
  plots: {
    id: number;
    col: number;
    row: number;
    crop: string | null;
    plantedAt: string | null;
    readyAt: string | null;
    rotAt: string | null;
    needsTilling: boolean;
    fertilized: boolean;
  }[];
  avatar: {
    pele: string;
    roupa: string;
    chapeu: string;
    rosto?: string;
    formato?: string;
    cabelo?: string;
    sexo?: "masculino" | "feminino";
  };
}
export interface GameState {
  user: { id: string; name: string; email: string } | null;
  farm: Farm | null;
  selected: string;
  offset: number;
  status: string;
  visiting: { id: string; name: string } | null;
  visitFarm: PublicFarm | null;
  visitStatus: string;
  visitOffset: number;
  welcome?: boolean;
}
export const categoryNames: Record<string, string> = {
  sementes: "Sementes",
  animais: "Animais",
  arvores: "Árvores",
  construcoes: "Construções",
  decoracoes: "Decorações",
  maquinas: "Máquinas",
  insumos: "Insumos",
};
let milestones: number[] = [0];
export function setLevels(rewards: Catalog["rewards"]) {
  if (
    !rewards.length ||
    rewards[0].xpRequired !== 0 ||
    rewards.some(
      (entry, i) =>
        entry.level !== i + 1 ||
        !Number.isSafeInteger(entry.xpRequired) ||
        (i > 0 && entry.xpRequired <= rewards[i - 1].xpRequired),
    )
  )
    throw new Error("A lista de níveis está incompleta.");
  milestones = rewards.map((entry) => entry.xpRequired);
}
export const levelOf = (xp: number) =>
  milestones.findLastIndex((required) => xp >= required) + 1;
export function progressOf(xp: number) {
  const level = levelOf(xp);
  const current = milestones[level - 1];
  const next = milestones[level];
  const max = level === milestones.length;
  return {
    level,
    max,
    earned: max ? 1 : xp - current,
    needed: max ? 1 : next - current,
    remaining: max ? 0 : next - xp,
  };
}
export const harvestCoins = (base: number, fertilized = false) =>
  base * harvestUnits(fertilized);
export const harvestUnits = (fertilized = false) => (fertilized ? 13 : 10);
export const fertilizerDoses = (inventory?: Record<string, number>) =>
  (inventory?.adubo ?? 0) * 9 + (inventory?.["adubo-dose"] ?? 0);
export const walletName = (wallet: Wallet) =>
  wallet === "coins" ? "moedas de ouro" : "notas verdes";
export const objectNames: Record<string, string> = {
  caminho: "Caminho de pedras",
  galinheiro: "Galinheiro",
  curral: "Curral",
  estabulo: "Estábulo",
  macieira: "Macieira",
  mangueira: "Mangueira",
  coqueiro: "Coqueiro",
  poco: "Poço",
  cerca: "Cerca",
  galinha: "Galinha Caipira",
  "galinha-branca": "Galinha Leghorn Branca",
  nelore: "Vaca Nelore",
  holandesa: "Vaca Holandesa",
  boi: "Boi Nelore",
  egua: "Égua Mangalarga Marchador",
  pintinho: "Pintinho",
  potro: "Potro",
  bezerro: "Bezerro",
  leitao: "Leitão",
  cordeiro: "Cordeiro",
  porco: "Porco",
  vaca: "Vaca Girolando",
  cavalo: "Cavalo Mangalarga Marchador",
  carneiro: "Carneiro",
  bananeira: "Bananeira",
  cerejeira: "Cerejeira",
  goiabeira: "Goiabeira",
  cajueiro: "Cajueiro",
  cajazeira: "Cajazeira",
  celeiro: "Celeiro",
  moinho: "Moinho",
  cabana: "Cabana",
  oficina: "Oficina",
  feno: "Fardo de feno",
  fogueira: "Fogueira",
  lagoa: "Lagoa",
};

export type Cell = { col: number; row: number; slot?: number };
export type Plot = Farm["plots"][number];
export type WorldObject = Farm["objects"][number];
export type Avatar = Farm["avatar"];
export type Bounds = Farm["bounds"];
export type PublicFarm = Pick<
  Farm,
  "bounds" | "objects" | "plots" | "avatar" | "version"
>;
export type ExpansionDirection = "south" | "east";
export type MachineTool =
  `${"arador" | "fertilizador" | "colheitadeira" | "cultivador"}${"" | "-4" | "-16"}`;
export const isMachine = (id: string): id is MachineTool =>
  /^(arador|colheitadeira|fertilizador|cultivador)(-4|-16)?$/.test(id);
export const machineSide = (id: string) =>
  id.endsWith("-16") ? 4 : id.endsWith("-4") ? 2 : 3;
export type FarmCommand =
  | { type: "move"; object: string; shelterId: string }
  | {
      type: "buy";
      item: string;
      currency?: Wallet;
      expectedPrice?: number;
      slot?: number;
      col?: number;
      row?: number;
    }
  | {
      type: "place" | "sell";
      item: string;
      col?: number;
      row?: number;
      slot?: number;
    }
  | ({ type: "move" } & Cell &
      ({ plot: number; object?: never } | { object: string; plot?: never }))
  | { type: "earlyHarvest"; plot: number; crop: string }
  | { type: "harvest" | "clear" | "fertilize"; plot: number }
  | { type: "removePlot"; plot: number; crop?: string }
  | { type: "plant"; plot: number; crop: string; giftOnly?: boolean }
  | ({ type: "till" } & Cell)
  | { type: "collect" | "removeObject" | "rotate"; object: string }
  | ({ type: "machine"; item: MachineTool; crop?: string } & Cell)
  | { type: "customize"; avatar: Avatar }
  | {
      type: "expand";
      direction: ExpansionDirection;
      currency: Wallet;
      expectedPrice: number;
    };

export const initialBounds: Bounds = {
  minCol: -2,
  maxCol: 5,
  minRow: -2,
  maxRow: 5,
};
