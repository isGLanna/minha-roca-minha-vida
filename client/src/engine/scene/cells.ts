import { treeSlot } from "../../rendering/camera/world.ts";
import { keyOf as tileKey } from "../../systems/navigation/navigation.ts";

type Cell = { col: number; row: number; slot?: number; kind?: string };

// Caminhos usam a célula inteira, interações com o pomar usam o quadrante.
export function cellKey(cell: Cell) {
  const slot = treeSlot(cell);
  return slot === undefined ? tileKey(cell) : `${tileKey(cell)},${slot}`;
}
export function buttonCell(btn: HTMLElement) {
  const cell: Cell = {
    col: Number(btn.dataset.col),
    row: Number(btn.dataset.row),
  };
  if (btn.dataset.slot !== undefined) cell.slot = Number(btn.dataset.slot);
  return cell;
}
export const integerCell = (p: Cell) => ({
  col: Math.round(p.col),
  row: Math.round(p.row),
});
