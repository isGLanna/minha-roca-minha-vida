export interface Atlas {
  source: string;
  sha256: string;
  width: number;
  height: number;
  frames: { id: string; x: number; y: number; w: number; h: number }[];
}

import { createHash } from "node:crypto";

export function validateAtlas(atlas: Atlas, source: Uint8Array) {
  if (createHash("sha256").update(source).digest("hex") !== atlas.sha256)
    throw new Error("A captura mudou. Confira as coordenadas.");

  const ids = new Set();
  for (const { id, x, y, w, h } of atlas.frames) {
    if (!/^[a-z0-9-]+$/.test(id) || ids.has(id))
      throw new Error(`Identificador de recorte inválido ou repetido: ${id}`);
    ids.add(id);
    if (
      ![x, y, w, h].every(Number.isInteger) ||
      x < 0 ||
      y < 0 ||
      w <= 0 ||
      h <= 0 ||
      x + w > atlas.width ||
      y + h > atlas.height
    )
      throw new Error(`Recorte fora da captura: ${id}`);
  }
}
