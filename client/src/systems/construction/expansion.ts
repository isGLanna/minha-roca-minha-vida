import type {
  Bounds,
  ExpansionDirection,
  Wallet,
} from "../../entities/model.ts";

export const expansionStep = 2;
export const coinsPerCell = 1000;

export type ExpansionPrice = {
  cells: number;
  coins: number;
  greenCoins: number;
  requiredLevel: number;
  affordable: Record<Wallet, boolean>;
};

export type ExpansionOffer = Record<
  ExpansionDirection,
  ExpansionPrice | null
> | null;

export function expansionOffer(
  bounds: Bounds,
  level: number,
  notes: number,
  coins: number,
): ExpansionOffer {
  const width = bounds.maxCol - bounds.minCol + 1;
  const height = bounds.maxRow - bounds.minRow + 1;
  const count = Math.max(0, (width + height - 16) / expansionStep);
  const cost = 5 + count * 2;
  const requiredLevel = (count + 1) * 4;
  if (level < requiredLevel) return null;
  function price(length: number): ExpansionPrice | null {
    const cells = length * expansionStep;
    const gold = cells * coinsPerCell;
    if (coins < gold && notes < cost) return null;
    return {
      cells,
      coins: gold,
      greenCoins: cost,
      requiredLevel,
      affordable: { coins: coins >= gold, greenCoins: notes >= cost },
    };
  }
  const south = price(width),
    east = price(height);
  return south || east ? { south, east } : null;
}
