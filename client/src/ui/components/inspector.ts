import { requiredElement } from "@platform/components/index";
import type { EntitySelection, Tool } from "../../engine/scene/types.ts";
import { isBuilding } from "../../entities/buildings.ts";
import type { Plot, PublicFarm, WorldObject } from "../../entities/model.ts";
import { harvestCoins, objectNames } from "../../entities/model.ts";
import { renderWorldItem } from "../../rendering/camera/world.ts";
import { animalArt } from "../../rendering/characters/animals.ts";
import { renderSeed } from "../../rendering/environment/crops.ts";
import {
  crops,
  duration,
  harvestCountdown,
  stage,
} from "../../systems/farming/crops.ts";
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
const animals = new Set(Object.keys(animalArt));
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
      ...("growAt" in this.value && this.value.growAt
        ? [
            "Cresce até " +
              new Date(this.value.growAt).toLocaleString("pt-BR", {
                day: "2-digit",
                month: "2-digit",
                hour: "2-digit",
                minute: "2-digit",
              }),
          ]
        : []),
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

type PlantedPlot = Plot & { crop: string; readyAt: string };
class Plant extends Entity<PlantedPlot> {
  constructor(plot: PlantedPlot) {
    super(plot, crops[plot.crop].name, "Plantação");
  }
  phase(now: number) {
    return stage(this.value, now);
  }
  info(now: number, visiting: boolean) {
    const plot = this.value;
    const crop = crops[plot.crop];
    const phase = this.phase(now);
    if (phase === "rotten")
      return [phases.rotten, "Recompensa · 0 moedas · 0 XP"];
    const coins = harvestCoins(crop.payout, plot.fertilized);
    const reward = visiting
      ? `Recompensa · ${coins} moedas para o dono · ${crop.xp} XP cada`
      : `Recompensa · ${coins} moedas · ${crop.xp} XP`;
    const lines = [
      `Colheita em ${harvestCountdown(Date.parse(plot.readyAt) - now)}`,
      reward,
    ];
    if (phase === "ready" && plot.rotAt)
      lines.push(
        `Apodrece em ${duration(Math.ceil((Date.parse(plot.rotAt) - now) / 1000))}`,
      );
    return lines;
  }
  draw(canvas: HTMLCanvasElement) {
    renderSeed(canvas, this.value.crop);
  }
}

class ProducingObject extends Entity<WorldObject> {
  readonly production: Production;
  constructor(obj: WorldObject, name: string, production: Production) {
    super(
      obj,
      name,
      animals.has(obj.kind)
        ? "Animal"
        : `Árvore frutífera · posição ${(obj.slot ?? 0) + 1} de 4`,
    );
    this.production = production;
  }
  phase(now: number): "ready" | "growing" {
    return Date.parse(this.production.readyAt) <= now ? "ready" : "growing";
  }
  info(now: number, visiting: boolean) {
    const p = this.production,
      phase = this.phase(now);
    const lines = super.info(now, visiting);
    const ready = phase === "ready";
    lines.push(
      ready
        ? phases.ready
        : `${p.label} em produção · Colheita em ${duration(Math.ceil((Date.parse(p.readyAt) - now) / 1000))}`,
    );
    lines.push(
      `${p.label} × ${p.quantity} · Ciclo de ${duration(p.cooldownSeconds)}`,
    );
    lines.push(`Recompensa · ${p.coins} moedas · ${p.xp} XP`);
    if (!visiting && "birthAt" in this.value && this.value.birthAt) {
      const days = Math.ceil((Date.parse(this.value.birthAt) - now) / 86400000);
      const baby =
        this.value.kind === "egua"
          ? "Potro"
          : this.value.kind === "porco"
            ? "Leitão"
            : this.value.kind === "carneiro"
              ? "Cordeiro"
              : this.value.kind.startsWith("galinha")
                ? "Pintinho"
                : "Bezerro";
      lines.push(
        days > 0
          ? baby +
              " no inventário em até " +
              days +
              (days === 1 ? " dia" : " dias")
          : baby + " a caminho. Confira o inventário após a próxima ação.",
      );
    }
    if (visiting)
      lines.push(
        `Você e o dono ganham ${p.xp} XP cada. O dono recebe os produtos e as moedas.`,
      );
    if (ready)
      lines.push("Clique com o botão direito ou mantenha o toque para colher.");
    return lines;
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
    : new Entity(
        value,
        name,
        animals.has(value.kind)
          ? "Animal"
          : isBuilding(value)
            ? "Construção"
            : "Decoração",
      );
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
    if (value.production || value.kind === "boi") {
      button.onclick = () => {
        note.textContent =
          value.kind === "boi" || value.kind === "cavalo"
            ? "Guardar o último macho reinicia o prazo das crias."
            : value.birthAt
              ? "Guardar reinicia a produção e o prazo da cria."
              : "A produção atual será perdida. Ao recolocar, começa um novo ciclo.";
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
        return button;
      };
      if (phase === "empty") option("Escolher semente", () => seeds(value.id));
      const plow = interaction(value, undefined, "plow", visiting, now).left;
      if (plow)
        option(plow === "clear" ? "Limpar com a pá" : "Arar com a pá", () =>
          act("plow", value.id),
        );
      else if (interaction(value, undefined, "fertilize", visiting, now).left) {
        const label = "Adubar · 1 saco";
        const button = option("", () => act("fertilize", value.id));
        button.classList.add("fertilize-plot");
        button.title = label;
        button.setAttribute("aria-label", label);
        const icon = document.createElement("canvas");
        icon.setAttribute("aria-hidden", "true");
        renderWorldItem(icon, "adubo");
        button.append(icon);
      }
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
