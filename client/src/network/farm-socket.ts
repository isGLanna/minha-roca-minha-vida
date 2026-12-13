import type { SessionUser } from "@platform/types/session";
import type { Farm, PublicFarm } from "../entities/model.ts";
import type { Cell } from "../systems/navigation/navigation.ts";

export type Direction = "south" | "east";
export type FarmCommand =
  | { type: "harvest" | "clear" | "fertilize" | "removePlot"; plot: number }
  | { type: "collect" | "removeObject"; object: string }
  | { type: "plant"; plot: number; crop: string; giftOnly?: boolean }
  | { type: "till"; col: number; row: number }
  | { type: "buy" | "place" | "sell"; item: string; col?: number; row?: number }
  | { type: "machine"; item: string; col: number; row: number }
  | ({ type: "move" } & Cell & ({ plot: number } | { object: string }))
  | { type: "expand"; direction: Direction }
  | { type: "customize"; avatar: Farm["avatar"] }
  | { type: "claim"; level: number };

export interface Snapshot {
  type: "snapshot";
  farm: PublicFarm;
  owner?: Pick<SessionUser, "id" | "name">;
  serverTime: string;
  requestId?: string;
  helperXP?: number;
}

export function hasPrivateFarm(farm: PublicFarm): farm is Farm {
  return "coins" in farm && "inventory" in farm && "xp" in farm;
}
