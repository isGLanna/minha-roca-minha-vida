import { requiredElement } from "@platform/components/index";
import type { EntitySelection, Tool } from "../../engine/scene/types.ts";
import type { Plot, PublicFarm, WorldObject } from "../../entities/model.ts";
import { harvestCoins, objectNames } from "../../entities/model.ts";
import { renderWorldItem } from "../../rendering/camera/world.ts";
import { drawCrop } from "../../rendering/environment/crops.ts";
import { crops, duration, stage } from "../../systems/farming/crops.ts";
import { interaction } from "../../systems/interaction/interaction.ts";
import type { gamePanels } from "./panels.ts";

type EntityValue = Plot | WorldObject;
type Production = Omit<NonNullable<WorldObject["production"]>, "product">;
type Remove = (...selection: EntitySelection) => void;

const phases = {
  depleted: "Solo esgotado",
  empty: "Livre para plantar",
  seed: "Semente",
  growing1: "Broto",
  growing2: "Planta jovem",
  ready: "Pronto para colher",
  rotten: "Plantação apodrecida",
};
const fertileSoil = "Terra escura · Adubada (+25% em moedas)";
const animals = new Set(["galinha", "vaca", "carneiro", "porco", "cavalo"]);
const buildings = new Set([
  "cabana",
  "celeiro",
  "estabulo",
  "curral",
  "moinho",
  "oficina",
  "poco",
]);

export function isBuilding(value: WorldObject) {
  return buildings.has(value.kind) && !value.production;
}

class Entity<T extends EntityValue> {
  readonly value: T;
  readonly name: string;
  readonly category: string;
  constructor(value: T, name: string, category: string) {
    this.value = value;
    this.name = name;
    this.category = category;
  }
  phase(_now: number): string | undefined {
    return undefined;
  }
  info(_now: number, _visiting: boolean) {
    const { col, row } = this.value;
    const quantity = "quantity" in this.value ? this.value.quantity : 1;
    return [
      this.category + (quantity > 1 ? ` · ${quantity} unidades` : ""),
      `Coluna ${col} · Linha ${row}`,
    ];
  }
  draw(canvas: HTMLCanvasElement, _now: number) {
    if ("kind" in this.value) renderWorldItem(canvas, this.value.kind);
    else canvas.hidden = true;
  }
}

class Soil extends Entity<Plot> {
  constructor(plot: Plot) {
    super(plot, `Canteiro ${plot.id + 1}`, "Solo");
  }
  phase(now: number) {
    return stage(this.value, now);
  }
  info(now: number, visiting: boolean) {
    const phase = this.phase(now);
    const lines = [...super.info(now, visiting), phases[phase]];
    if (phase === "depleted")
      lines.push(
        visiting
          ? "O dono precisa arar antes de plantar de novo."
          : "Use a pá ou clique com o botão direito para preparar o solo.",
      );
    else if (this.value.fertilized) lines.push(fertileSoil);
    else if (!visiting)
      lines.push(
        "Use 1 saco de adubo antes da maturação para receber 25% a mais em moedas.",
      );
    return lines;
  }
}

// Toda produção usa o relógio do servidor e a mesma ficha, inclusive em visitas.
class Producer<T extends EntityValue> extends Entity<T> {
  readonly production: Production;
  constructor(
    value: T,
    name: string,
    category: string,
    production: Production,
  ) {
    super(value, name, category);
    this.production = production;
  }
  phase(now: number): keyof typeof phases | "growing" {
    return Date.parse(this.production.readyAt) <= now ? "ready" : "growing";
  }
  info(now: number, visiting: boolean) {
    const p = this.production,
      phase = this.phase(now);
    const lines = super.info(now, visiting);
    if (phase === "rotten")
      return [
        ...lines,
        phases.rotten,
        "Safra perdida · 0 moedas · 0 XP",
        visiting
          ? "O dono pode limpar este canteiro."
          : "Use a pá para limpar o canteiro.",
      ];
    const ready = phase === "ready";
    lines.push(
      ready
        ? phases.ready
        : `${phase === "growing" ? p.label : phases[phase]} em produção · Colheita em ${duration(Math.ceil((Date.parse(p.readyAt) - now) / 1000))}`,
    );
    lines.push(
      `${p.label} × ${p.quantity} · Ciclo de ${duration(p.cooldownSeconds)}`,
    );
    lines.push(`Recompensa · ${p.coins} moedas · ${p.xp} XP`);
    if ("fertilized" in this.value && this.value.fertilized)
      lines.push(fertileSoil);
    else if ("crop" in this.value && this.value.crop && !ready && !visiting)
      lines.push(
        `Com adubo, a colheita rende ${harvestCoins(p.coins, true)} moedas.`,
      );
    if ("rotAt" in this.value && this.value.rotAt)
      lines.push(
        `Apodrece em ${duration(Math.ceil((Date.parse(this.value.rotAt) - now) / 1000))}`,
      );
    if (visiting)
      lines.push(
        `Você e o dono ganham ${p.xp} XP cada. O dono recebe os produtos e as moedas.`,
      );
    if (ready)
      lines.push("Clique com o botão direito ou mantenha o toque para colher.");
    return lines;
  }
}

type PlantedPlot = Plot & { crop: string; readyAt: string };
class Plant extends Producer<PlantedPlot> {
  constructor(plot: PlantedPlot) {
    const crop = crops[plot.crop];
    super(plot, crop.name, `Canteiro ${plot.id + 1}`, {
      label: crop.name,
      quantity: 1,
      cooldownSeconds: crop.seconds,
      readyAt: plot.readyAt,
      coins: harvestCoins(crop.payout, plot.fertilized),
      xp: crop.xp,
    });
  }
  phase(now: number) {
    return stage(this.value, now);
  }
  draw(canvas: HTMLCanvasElement, now: number) {
    const ctx = canvas.getContext("2d");
    if (ctx) drawCrop(ctx, this.value.crop, 56, 91, 100, this.phase(now));
  }
}

class ProducingObject extends Producer<WorldObject> {
  constructor(obj: WorldObject, name: string, production: Production) {
    super(
      obj,
      name,
      animals.has(obj.kind)
        ? "Animal"
        : `Árvore frutífera · posição ${(obj.slot ?? 0) + 1} de 4`,
      production,
    );
  }
  draw(canvas: HTMLCanvasElement, now: number) {
    renderWorldItem(canvas, this.value.kind, this.phase(now) === "ready");
  }
}

function isPlanted(plot: Plot): plot is PlantedPlot {
  return Boolean(plot.crop && plot.readyAt);
}
function entity(value: EntityValue) {
  if ("crop" in value)
    return isPlanted(value) ? new Plant(value) : new Soil(value);
  const name = objectNames[value.kind] ?? "Objeto";
  return value.production
    ? new ProducingObject(value, name, value.production)
    : new Entity(value, name, isBuilding(value) ? "Construção" : "Decoração");
}

function removal(
  body: HTMLElement,
  selection: EntitySelection,
  remove: Remove,
) {
  const [type, value] = selection;
  if (type === "plot" && value.crop) return;
  const area = document.createElement("div");
  area.className = "entity-removal";
  const note = document.createElement("p");
  const button = document.createElement("button");
  button.type = "button";
  button.className = "button";
  button.dataset.remove = type;
  const submit = () => remove(...selection);
  button.onclick = submit;
  if (type === "plot") {
    button.textContent = "Remover canteiro";
    if (value.fertilized) note.textContent = "O adubo volta ao inventário.";
  } else {
    button.textContent =
      value.quantity > 1
        ? `Guardar grupo no inventário (×${value.quantity})`
        : "Guardar no inventário";
    if (isBuilding(value)) {
      button.classList.add("primary");
      note.textContent =
        "Depois, clique em outras construções para guardá-las também.";
    }
    if (value.production) {
      button.onclick = () => {
        note.textContent =
          "A produção atual será perdida. Ao recolocar, começa um novo ciclo.";
        note.setAttribute("role", "alert");
        const cancel = document.createElement("button");
        cancel.type = "button";
        cancel.className = "button";
        cancel.textContent = "Cancelar";
        cancel.onclick = () => {
          note.textContent = "";
          area.replaceChildren(note, button);
          button.focus();
        };
        const confirm = document.createElement("button");
        confirm.type = "button";
        confirm.className = "button primary";
        confirm.textContent = "Confirmar";
        confirm.onclick = submit;
        area.replaceChildren(note, cancel, confirm);
        cancel.focus();
      };
    }
  }
  area.append(note, button);
  body.append(area);
}

export function inspector(
  panels: ReturnType<typeof gamePanels>,
  seeds: (id: number) => void,
  act: (tool: Tool, id: number) => void,
  remove: Remove,
) {
  let selected: {
    value: EntityValue;
    lines: HTMLElement;
    item: ReturnType<typeof entity>;
    phase?: string;
    visiting: boolean;
  } | null;
  function inspect(selection: EntitySelection, now: number, visiting: boolean) {
    const [type, value] = selection;
    const item = entity(value);
    const body = panels.open(
      "object",
      item.name,
      '<div class="entity-info"><canvas class="object-preview" width="112" height="96" aria-hidden="true"></canvas><div class="entity-lines"></div></div>',
    );
    const canvas = requiredElement(body, "canvas"),
      lines = requiredElement(body, ".entity-lines");
    const phase = item.phase(now);
    if (phase) lines.dataset.phase = phase;
    if (type === "plot" && !visiting) {
      const controls = document.createElement("div");
      controls.className = "entity-actions";
      const option = (label: string, click: () => void) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = controls.childElementCount
          ? "button"
          : "button primary";
        button.textContent = label;
        button.onclick = click;
        controls.append(button);
      };
      if (phase === "empty") option("Escolher semente", () => seeds(value.id));
      const plow = interaction(value, undefined, "plow", visiting, now).left;
      if (plow)
        option(plow === "clear" ? "Limpar com a pá" : "Arar com a pá", () =>
          act("plow", value.id),
        );
      else if (interaction(value, undefined, "fertilize", visiting, now).left)
        option("Adubar · 1 saco", () => act("fertilize", value.id));
      if (controls.childElementCount) body.append(controls);
    }
    if (!visiting) removal(body, selection, remove);
    item.draw(canvas, now);
    selected = { value, lines, item, phase, visiting };
    describe(now, visiting);
  }
  function describe(now: number, visiting: boolean) {
    if (!selected) return;
    const { lines, item } = selected;
    const details = item.info(now, visiting);
    details.forEach((detail, index) => {
      if (!lines.children[index]) lines.append(document.createElement("p"));
      const line = lines.children[index];
      if (line.textContent !== detail) line.textContent = detail;
    });
  }
  function update(world: PublicFarm | null, now: number, visiting: boolean) {
    if (!selected?.lines.isConnected) {
      selected = null;
      return;
    }
    const { value, item, phase } = selected;
    const current = ("crop" in value ? world?.plots : world?.objects)?.find(
      (v) => v.id === value.id,
    );
    if (!current) return panels.close();
    if (selected.visiting !== visiting) return panels.close();
    if (current !== value || phase !== item.phase(now)) {
      if (
        JSON.stringify(current) !== JSON.stringify(value) ||
        phase !== item.phase(now)
      )
        return inspect(
          "crop" in current ? ["plot", current] : ["object", current],
          now,
          visiting,
        );
      selected.value = current;
    }
    describe(now, visiting);
  }
  return { inspect, update };
}
