import { requiredElement } from "@platform/components/index";
import type { EntitySelection, Tool } from "../../engine/scene/types.ts";
import {
  isBuilding,
  occupancy,
  shelterCapacity,
  storedCycles,
} from "../../entities/buildings.ts";
import type { Plot, PublicFarm, WorldObject } from "../../entities/model.ts";
import {
  harvestCoins,
  harvestUnits,
  objectNames,
} from "../../entities/model.ts";
import { renderWorldItem } from "../../rendering/camera/world.ts";
import { animalArt } from "../../rendering/characters/animals.ts";
import { renderSeed } from "../../rendering/environment/crops.ts";
import {
  crops,
  duration,
  harvestCountdown,
  stage,
} from "../../systems/farming/crops.ts";
import {
  interaction,
  producerReady,
} from "../../systems/interaction/interaction.ts";
import type { gamePanels } from "./panels.ts";
import "./inspector.css";

type EntityValue = Plot | WorldObject;
type Production = Omit<NonNullable<WorldObject["production"]>, "product">;
type Remove = (...selection: EntitySelection) => void;

const phases = {
  depleted: "Solo esgotado",
  empty: "Livre para plantar",
  seed: "Semente",
  growing1: "Broto",
  growing2: "Planta jovem",
  early: "Colheita precoce",
  ready: "Pronto para colher",
  rotten: "Plantação apodrecida",
};
const fertileSoil = "Terra escura · Adubada (13 unidades)";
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
      ...("wide" in this.value && this.value.wide
        ? [
            this.value.kind === "curral"
              ? "Ocupa quatro quadrados (2 × 2)."
              : "Ocupa dois quadrados vizinhos.",
          ]
        : []),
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
    if ("kind" in this.value)
      renderWorldItem(canvas, this.value.kind, true, this.value.rotation);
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
      lines.push("Use 1 dose antes de plantar para colher 13 unidades (+30%).");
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
    if (phase === "early" && !visiting)
      return [
        `Agora (50%) · ${Math.floor(coins / 2)} moedas`,
        `Em ${harvestCountdown(Date.parse(plot.readyAt) - now)} (100%) · ${harvestUnits(plot.fertilized)} × ${crop.payout} = ${coins} moedas`,
        `${crop.xp} XP em ambos os casos. Colher agora encerra a safra.`,
      ];
    const reward = visiting
      ? `Recompensa · ${coins} moedas para o dono · ${crop.xp} XP cada`
      : `Recompensa · ${coins} moedas · ${crop.xp} XP`;
    const lines = [
      `Colheita em ${harvestCountdown(Date.parse(plot.readyAt) - now)}`,
      `${harvestUnits(plot.fertilized)} unidades · ${crop.payout} moedas por unidade`,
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
        ? `${p.label} disponível para recolher`
        : `${p.label} em produção · Coleta em ${duration(Math.ceil((Date.parse(p.readyAt) - now) / 1000))}`,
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
          : `${baby} a caminho. Confira o inventário após a próxima ação.`,
      );
    }
    if (visiting)
      lines.push(
        `Você e o dono ganham ${p.xp} XP cada. O dono recebe os produtos e as moedas.`,
      );
    if (ready)
      lines.push(
        "Clique com o botão direito ou mantenha o toque para recolher.",
      );
    return lines;
  }
  draw(canvas: HTMLCanvasElement, now: number) {
    renderWorldItem(
      canvas,
      this.value.kind,
      this.phase(now) === "ready",
      this.value.rotation,
    );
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

  const area = document.createElement("div");
  area.className = "entity-removal";
  const note = document.createElement("p");
  const button = document.createElement("button");
  button.type = "button";
  button.className = "button";
  button.dataset.remove = type;
  const submit = () => remove(...selection);
  button.onclick = submit;
  function ask(message: string, label: string) {
    note.textContent = message;
    note.setAttribute("role", "alert");
    const cancel = document.createElement("button");
    const confirm = document.createElement("button");
    cancel.type = confirm.type = "button";
    cancel.className = "button";
    confirm.className = "button primary";
    cancel.textContent = "Cancelar";
    confirm.textContent = label;
    cancel.onclick = () => {
      note.textContent = "";
      area.replaceChildren(note, button);
      button.focus();
    };
    confirm.onclick = submit;
    area.replaceChildren(note, cancel, confirm);
    cancel.focus();
  }
  if (type === "plot" && value.crop) {
    button.textContent = "Remover canteiro";
    button.onclick = () =>
      ask(
        "A plantação será descartada sem colheita, moedas ou XP." +
          (value.fertilized ? " O adubo volta ao inventário." : ""),
        "Descartar e remover",
      );
  } else if (type === "plot") {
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
      button.onclick = () =>
        ask(
          value.kind === "boi" || value.kind === "cavalo"
            ? "Guardar o último macho reinicia o prazo das crias."
            : value.birthAt
              ? "Guardar reinicia a produção e o prazo da cria."
              : "A produção atual será perdida. Ao recolocar, começa um novo ciclo.",
          "Confirmar",
        );
    }
  }
  area.append(note, button);
  body.append(area);
}

const shelters = {
  curral: {
    label: "Bovinos",
    kinds: ["vaca", "boi", "bezerro", "holandesa", "nelore"],
    action: "Recolher leite",
  },
  estabulo: {
    label: "Equinos",
    kinds: ["cavalo", "egua", "potro"],
    action: "Recolher fretes",
  },
};

function residentPanel(
  body: HTMLElement,
  home: WorldObject,
  visiting: boolean,
  collect: (animals: WorldObject[]) => Promise<void>,
  release: (animal: WorldObject) => void,
) {
  const members = home.residents ?? [];
  const summary = document.createElement("p");
  summary.className = "shelter-occupancy";
  const capacity = shelterCapacity(home);
  const occupied = occupancy(home);
  const free = capacity - occupied;
  const meter = document.createElement("progress");
  meter.max = capacity;
  meter.value = occupied;
  meter.setAttribute("aria-label", "Ocupação do alojamento");
  meter.setAttribute(
    "aria-valuetext",
    `${occupied} de ${capacity} vagas ocupadas`,
  );
  const availability = document.createElement("strong");
  availability.textContent =
    free <= 0 ? "Lotado" : free === 1 ? "1 livre" : `${free} livres`;
  summary.append(`${occupied}/${capacity} vagas ocupadas`, availability, meter);
  body.append(summary);
  if (!visiting) {
    const note = document.createElement("small");
    note.textContent =
      "Cada animal acumula até 3 ciclos mesmo na sua ausência. " +
      (members.length
        ? "Ao retirar, escolha um espaço na fazenda. A produção pronta é recolhida junto."
        : home.kind === "galinheiro"
          ? "Arraste uma galinha adulta até aqui para acumular ovos."
          : "Arraste um animal adulto até aqui ou use Mover na ficha dele.");
    body.append(note);
  }
  if (!members.length) return;
  const list = document.createElement("ul");
  list.className = "shelter-residents";
  list.setAttribute("aria-label", "Animais alojados");
  const refresh = members.map((member, index) => {
    const row = document.createElement("li");
    row.className = "resident-row";
    const icon = document.createElement("canvas");
    icon.className = "resident-image";
    icon.setAttribute("aria-hidden", "true");
    icon.width = icon.height = 88;
    renderWorldItem(icon, member.kind);
    const info = document.createElement("div");
    const name = document.createElement("b");
    name.textContent = objectNames[member.kind] ?? member.kind;
    const status = document.createElement("small");
    status.className = "resident-status";
    info.append(name, status);
    row.append(icon, info);
    if (!visiting) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "button";
      button.textContent = "Retirar";
      button.setAttribute(
        "aria-label",
        `Retirar ${name.textContent} · ${index + 1}`,
      );
      button.onclick = () => release(member);
      row.append(button);
    }
    list.append(row);
    return (now: number) => {
      const p = member.production;
      const cycles = storedCycles(member, now);
      const text = !p
        ? "Sem produção"
        : cycles
          ? `${p.label} × ${p.quantity * cycles} · ${cycles}/3 ciclos${cycles === 3 ? " · Produção pausada" : ""}`
          : `${p.label} em ${duration(Math.ceil((Date.parse(p.readyAt) - now) / 1000))}`;
      if (status.textContent !== text) {
        status.textContent = text;
        status.classList.toggle("at-limit", cycles === 3);
      }
      return cycles;
    };
  });
  const collectAll = document.createElement("button");
  collectAll.type = "button";
  collectAll.className = "button primary";
  const reward = document.createElement("p");
  reward.className = "shelter-reward";
  reward.id = "shelter-reward";
  reward.setAttribute("role", "status");
  collectAll.setAttribute("aria-describedby", reward.id);
  if (!visiting) body.append(reward, collectAll);
  body.append(list);
  let collecting = false;
  const ready: WorldObject[] = [];
  collectAll.onclick = async () => {
    collecting = true;
    collectAll.disabled = true;
    try {
      await collect(ready.slice());
    } finally {
      collecting = false;
    }
  };
  return (now: number) => {
    let coins = 0;
    let xp = 0;
    ready.length = 0;
    for (const [index, member] of members.entries()) {
      const cycles = refresh[index](now);
      if (!member.production || !cycles) continue;
      ready.push(member);
      coins += member.production.coins * cycles;
      xp += member.production.xp * cycles;
    }
    if (visiting || collecting) return;
    const total = ready.length ? `Coleta · ${coins} moedas · ${xp} XP` : "";
    if (reward.textContent !== total) reward.textContent = total;
    collectAll.disabled = !ready.length;
    const label = ready.length
      ? `Recolher do alojamento (${ready.length})`
      : "Sem produção pronta";
    if (collectAll.textContent !== label) collectAll.textContent = label;
  };
}
export function inspector(
  panels: ReturnType<typeof gamePanels>,
  seeds: (id: number) => void,
  act: (tool: Tool, id: number) => void,
  remove: Remove,
  herd: () => readonly WorldObject[],
  collect: (animals: WorldObject[]) => Promise<void>,
  earlyHarvest: (id: number, crop: string) => void,
  edit: (object: WorldObject, mode: "move" | "rotate") => void,
) {
  let selected: {
    value: EntityValue;
    lines: HTMLElement;
    item: ReturnType<typeof entity>;
    phase?: string;
    refreshHerd?: (now: number) => void;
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
      if (phase === "early" && value.crop) {
        const crop = value.crop;
        option("Colher agora (50%)", () => earlyHarvest(value.id, crop));
        option("Esperar amadurecer", () => panels.close());
      }
      if (phase === "empty") option("Escolher semente", () => seeds(value.id));
      const plow = interaction(value, undefined, "plow", visiting, now).left;
      if (plow)
        option(plow === "clear" ? "Limpar com a pá" : "Arar com a pá", () =>
          act("plow", value.id),
        );
      else if (interaction(value, undefined, "fertilize", visiting, now).left) {
        const label = "Adubar · 1 dose";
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
    let refreshHerd: ((now: number) => void) | undefined;
    const refreshResidents =
      type === "object" && shelterCapacity(value)
        ? residentPanel(body, value, visiting, collect, (animal) =>
            edit(animal, "move"),
          )
        : undefined;
    if (
      type === "object" &&
      (value.kind === "curral" || value.kind === "estabulo")
    ) {
      const group = shelters[value.kind];
      const summary = document.createElement("p");
      const button = document.createElement("button");
      button.className = "button primary";
      button.type = "button";
      body.append(summary);
      if (!visiting) body.append(button);
      refreshHerd = (time) => {
        const members = herd().filter((o) => group.kinds.includes(o.kind));
        const ready = members.filter((o) => producerReady(o, time));
        const next = Math.min(
          ...members.map((o) =>
            o.production ? Date.parse(o.production.readyAt) : Infinity,
          ),
        );
        const births = members.filter((o) => o.birthAt).length;
        const growing = members.filter((o) => o.growAt).length;
        const count = members.reduce((total, o) => total + o.quantity, 0);
        summary.textContent =
          group.label +
          " na fazenda: " +
          count +
          (growing ? ` · Em crescimento: ${growing}` : "") +
          (births ? ` · Nascimentos previstos: ${births}` : "") +
          (ready.length
            ? ready.length === 1
              ? " · 1 coleta disponível"
              : ` · ${ready.length} coletas disponíveis`
            : Number.isFinite(next)
              ? " · Próxima coleta em " +
                duration(Math.ceil((next - time) / 1000))
              : "");
        button.textContent = ready.length
          ? `${group.action} (${ready.length})`
          : group.action;
        button.disabled = !ready.length;
        button.onclick = () => {
          button.disabled = true;
          void collect(ready);
        };
      };
    }
    if (type === "object" && !visiting) {
      const controls = document.createElement("div");
      controls.className = "entity-actions";
      for (const mode of ["move", "rotate"] as const) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "button";
        button.textContent = mode === "move" ? "Mover" : "Girar";
        button.dataset.edit = mode;
        button.onclick = () => edit(value, mode);
        controls.append(button);
      }
      body.append(controls);
    }
    if (!visiting && !(type === "object" && value.residents?.length))
      removal(body, selection, remove);
    item.draw(canvas, now);
    selected = {
      value,
      lines,
      item,
      phase,
      visiting,
      refreshHerd: (time) => {
        refreshHerd?.(time);
        refreshResidents?.(time);
      },
    };
    describe(now, visiting);
  }
  function describe(now: number, visiting: boolean) {
    if (!selected) return;
    selected.refreshHerd?.(now);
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
