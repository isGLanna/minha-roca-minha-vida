import type { Avatar, Farm, Plot, Wallet } from "../../entities/model.ts";
import { initialBounds } from "../../entities/model.ts";
import type { CropResponse, Seed } from "../../network/contracts.ts";

export type CropStage =
  | "depleted"
  | "empty"
  | "rotten"
  | "ready"
  | "seed"
  | "growing1"
  | "early"
  | "growing2";
interface Crop {
  name: string;
  retired: boolean;
  tier: number;
  cost: number;
  payout: number;
  xp: number;
  seconds: number;
  currency: Wallet;
  level: number;
  packSize: number;
}

export const crops: Record<string, Crop> = {};
export let initialWorld: CropResponse["world"] | undefined;
const names: Readonly<Record<string, string>> = {
  rabanete: "Rabanete",
  alface: "Alface",
  beterraba: "Beterraba",
  couve: "Couve",
  quiabo: "Quiabo",
  "batata-doce": "Batata-doce",
  mandioca: "Mandioca",
  maxixe: "Maxixe",
  chuchu: "Chuchu",
  jilo: "Jiló",
  "pimenta-malagueta": "Pimenta-malagueta",
  inhame: "Inhame",
  taioba: "Taioba",
  milho: "Milho",
  trigo: "Trigo",
  mutante: "Semente mutante",
  mirtilo: "Mirtilo",
  pitaya: "Pitaya",
  uva: "Uva",
  feijao: "Feijão",
  abobora: "Abóbora",
  "abobora-gigante": "Abóbora-gigante",
  tulipa: "Tulipa",
  girassol: "Girassol",
  "copo-de-leite": "Copo de Leite",
  melancia: "Melancia",
  amendoim: "Amendoim",
  cenoura: "Cenoura",
  espinafre: "Espinafre",
  morango: "Morango",
  arroz: "Arroz",
  abacaxi: "Abacaxi",
  framboesa: "Framboesa",
  amora: "Amora",
  melao: "Melão",
  maracuja: "Maracujá",
  acerola: "Acerola",
  goiaba: "Goiaba",
  kiwi: "Kiwi",
  lichia: "Lichia",
  carambola: "Carambola",
};
export function loadRules(
  rules: readonly Seed[],
  world: CropResponse["world"] | undefined,
  retired: readonly Seed[] = [],
) {
  initialWorld = world;
  for (const rule of [...rules, ...retired]) {
    if (Object.hasOwn(names, rule.id))
      crops[rule.id] = {
        name: names[rule.id],
        retired: retired.includes(rule),
        tier: rule.tier,
        cost: rule.cost,
        payout: rule.reward,
        xp: rule.xp,
        seconds: rule.growSeconds,
        currency: rule.currency ?? "coins",
        level: rule.level ?? 1,
        packSize: rule.packSize ?? 1,
      };
  }
  if (!crops.mirtilo || !crops.milho)
    throw new Error("Catálogo de sementes incompleto.");
}
export const defaultAvatar: Avatar = {
  pele: "media",
  roupa: "verde",
  chapeu: "palha",
};
export function harvestCountdown(milliseconds: number) {
  const seconds = Math.max(0, Math.ceil(milliseconds / 1000));
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor(seconds / 60) % 60;
  const parts = [];
  if (hours) parts.push(`${hours} h`);
  if (hours || minutes) parts.push(`${minutes} min`);
  parts.push(`${seconds % 60} s`);
  return parts.join(" ");
}

export function duration(seconds: number) {
  if (seconds >= 86400) {
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    const label = days === 1 ? "1 dia" : `${days} dias`;
    return hours ? `${label} ${hours} h` : label;
  }
  if (seconds >= 3600) {
    const hours = Math.floor(seconds / 3600),
      minutes = Math.floor((seconds % 3600) / 60);
    return minutes ? `${hours} h ${minutes} min` : `${hours} h`;
  }
  if (seconds < 60) return `${seconds} s`;
  return (
    Math.floor(seconds / 60) +
    " min" +
    (seconds % 60 ? ` ${seconds % 60} s` : "")
  );
}
export function stage(plot: Plot, now: number): CropStage {
  if (plot.needsTilling) return "depleted";
  if (!plot.crop) return "empty";
  const ready = Date.parse(plot.readyAt ?? ""),
    planted = Date.parse(plot.plantedAt ?? ""),
    rot = Date.parse(plot.rotAt ?? "");
  if (now >= rot) return "rotten";
  if (now >= ready) return "ready";
  const elapsed = (now - planted) / (ready - planted);
  if (elapsed < 1 / 3) return "seed";
  if (elapsed >= 0.8) return "early";
  return elapsed < 2 / 3 ? "growing1" : "growing2";
}
const sampleFractions: Record<number, number> = { 1: 0.75, 4: 0.4, 6: 0.04 };

export function visitingFarm(): Farm {
  const sample = [
    "mirtilo",
    "milho",
    null,
    "abobora",
    "cenoura",
    null,
    "milho",
    null,
    null,
    "abobora",
    null,
    "cenoura",
  ];
  const now = Date.now();
  return {
    bounds: initialWorld?.bounds ?? initialBounds,
    version: 0,
    levelPrizes: [],
    products: {},
    objects: initialWorld?.objects ?? [],
    coins: 40,
    greenCoins: 5,
    inventory: {},
    xp: 0,
    avatar: { ...defaultAvatar },
    plots: sample.map((crop, id) => {
      const plot = {
        id,
        col: id % 4,
        row: Math.floor(id / 4),
        crop,
        needsTilling: id === 5,
        fertilized: id === 7 || id === 9,
        plantedAt: null,
        readyAt: null,
        rotAt: null,
      };
      if (!crop) return plot;
      const growth = crops[crop].seconds * 1000;
      const fraction = sampleFractions[id] ?? 1.1;
      const planted = now - growth * fraction;
      return {
        ...plot,
        plantedAt: new Date(planted).toISOString(),
        readyAt: new Date(planted + growth).toISOString(),
        rotAt: new Date(
          planted + growth + Math.max(12 * 3600000, growth),
        ).toISOString(),
      };
    }),
  };
}
