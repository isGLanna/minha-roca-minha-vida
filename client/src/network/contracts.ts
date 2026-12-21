import type { Mutation } from "@platform/types/api";
import type {
  Catalog,
  Cell,
  Farm,
  FarmCommand,
  GameState,
  PublicFarm,
  Wallet,
} from "../entities/model";
export type Friend = Pick<NonNullable<GameState["user"]>, "id" | "name"> & {
  avatar?: Farm["avatar"];
  level?: number;
  nextGiftAt?: string;
};
export interface Friends {
  gift?: string;
  delivery?: "sent" | "failed" | "disabled";
  friends: Friend[];
  incoming: Friend[];
  outgoing: Friend[];
}
export type Command =
  | { action: "invite"; email: string }
  | { action: "accept" | "decline" | "gift"; userId: string };

interface Pack {
  id: string;
  coins: number;
  amount: number;
}

export interface Seed {
  id: string;
  cost: number;
  tier: number;
  packSize?: number;
  reward: number;
  xp: number;
  growSeconds: number;
  level: number;
  currency: Wallet;
}
export interface CropResponse {
  crops: Seed[];
  retiredCrops: Seed[];
  world: Pick<Farm, "bounds" | "objects"> & {
    maxHeight: number;
    maxWidth: number;
  };
}

// A fazenda acrescenta seus contratos sem acoplar a plataforma às regras agrícolas.
declare module "@platform/types/api" {
  interface GetRoutes {
    friends: Friends;
    shop: Catalog;
    "green-coins": { enabled: boolean; packs: Pack[] };
    crops: CropResponse;
  }
  interface PostRoutes {
    friends: Mutation<Command, Friends>;
    checkout: Mutation<{ pack: string }, { url: string }>;
  }
}

export interface FarmSnapshot<T extends PublicFarm = Farm | PublicFarm> {
  type: "snapshot";
  farm: T;
  serverTime: string;
  requestId?: string;
  helperXP?: number;
  owner?: Friend;
}
export type FarmActions = {
  account(): void;
  enter(): void;
  visit(friend: Friend): void;
  home(): void;
  position(cell: Cell | null): void;
  send(command: FarmCommand): Promise<FarmSnapshot>;
};
