import type { Cell, Farm } from "../../entities/model.ts";
import type { Camera } from "../camera/world.ts";
export type Gain = { cell: Cell; xp: number; gold?: number };

import { currencyIcon } from "../../ui/hud/currency.ts";
import { cellPoint } from "../camera/world.ts";

// Usa os saldos confirmados pelo servidor, inclusive em coletas de amigos.
// Uma passada da máquina gera só um par de valores no centro dos lotes.
export function harvestGain(
  before: Farm | null | undefined,
  after: Farm | null | undefined,
): Gain | undefined {
  if (!before || !after || after.version !== before.version + 1) return;
  const xp = after.xp - before.xp;
  const gold = after.coins - before.coins;
  if (xp <= 0 || gold <= 0) return;
  const harvested = after.plots.filter(
    (plot, i) => plot.needsTilling && before.plots[i]?.crop,
  );
  if (harvested.length) {
    const center = { col: 0, row: 0 };
    for (const plot of harvested) {
      center.col += plot.col / harvested.length;
      center.row += plot.row / harvested.length;
    }
    return { cell: center, xp, gold };
  }
  const cell = after.objects.find(
    (obj, i) =>
      obj.production &&
      obj.production.readyAt !== before.objects[i]?.production?.readyAt,
  );
  if (cell) return { cell, xp, gold };
}

export function floatingGains(scene: HTMLElement) {
  const active = new Map<HTMLElement, ReturnType<typeof cellPoint>>();
  function position(camera: Camera | null) {
    if (!camera) return;
    for (const [node, [x, y]] of active) {
      node.style.left = `${camera.x + x * camera.scale}px`;
      node.style.top = `${camera.y + y * camera.scale}px`;
    }
  }
  function show(
    { cell, xp, gold }: Gain,
    camera: Camera | null,
    motion: boolean,
  ) {
    const node = document.createElement("div");
    node.className = "harvest-gain";
    node.setAttribute("role", "status");
    if (gold) {
      const coins = document.createElement("span");
      coins.className = "gain-gold";
      coins.innerHTML = currencyIcon("coins");
      coins.append(`+${gold}`);
      const label = document.createElement("span");
      label.className = "sr-only";
      label.textContent = " moedas de ouro";
      coins.append(label);
      node.append(coins);
    }
    const experience = document.createElement("span");
    experience.className = "gain-xp";
    experience.textContent = `★ +${xp} XP`;
    node.append(experience);
    active.set(node, cellPoint(cell));
    position(camera);
    scene.append(node);
    const rise = motion ? "-100px" : "0";
    const animation = node.animate(
      [
        { transform: "translateY(0)", opacity: 1 },
        { transform: `translateY(${rise})`, opacity: 0 },
      ],
      { duration: 2400, easing: "ease-in", fill: "forwards" },
    );
    animation.onfinish = () => {
      active.delete(node);
      node.remove();
    };
  }
  function clear() {
    for (const node of active.keys()) node.remove();
    active.clear();
  }
  return { show, position, clear };
}
