import { harvestCoins, objectNames } from "../../entities/model.ts";
import { renderWorldItem } from "../../rendering/camera/world.ts";
import { drawCrop } from "../../rendering/environment/crops.js";
import { crops, duration, stage } from "../../systems/farming/crops.js";
import { interaction } from "../../systems/interaction/interaction.js";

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

export function isBuilding(value) {
  return buildings.has(value.kind) && !value.production;
}

class Entidade {
  constructor(value, name, category) {
    this.value = value;
    this.name = name;
    this.category = category;
  }
  info() {
    const { col, row, quantity } = this.value;
    return [
      this.category + (quantity > 1 ? ` · ${quantity} unidades` : ""),
      `Coluna ${col} · Linha ${row}`,
    ];
  }
  draw(canvas) {
    if (this.value.kind) renderWorldItem(canvas, this.value.kind);
    else canvas.hidden = true;
  }
}

class Solo extends Entidade {
  constructor(plot) {
    super(plot, `Canteiro ${plot.id + 1}`, "Solo");
  }
  phase(now) {
    return stage(this.value, now);
  }
  info(now, visiting) {
    const phase = this.phase(now);
    const lines = [...super.info(), phases[phase]];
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
class EntidadeViva extends Entidade {
  constructor(value, name, category, production) {
    super(value, name, category);
    this.production = production;
  }
  phase(now) {
    return Date.parse(this.production.readyAt) <= now ? "ready" : "growing";
  }
  info(now, visiting) {
    const p = this.production,
      phase = this.phase(now);
    const lines = super.info();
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
        : `${phases[phase] ?? p.label} em produção · Colheita em ${duration(Math.ceil((Date.parse(p.readyAt) - now) / 1000))}`,
    );
    lines.push(
      `${p.label} × ${p.quantity} · Ciclo de ${duration(p.cooldownSeconds)}`,
    );
    lines.push(`Recompensa · ${p.coins} moedas · ${p.xp} XP`);
    if (this.value.fertilized) lines.push(fertileSoil);
    else if (this.value.crop && !ready && !visiting)
      lines.push(
        `Com adubo, a colheita rende ${harvestCoins(p.coins, true)} moedas.`,
      );
    if (this.value.rotAt)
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

class Cultivo extends EntidadeViva {
  constructor(plot) {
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
  phase(now) {
    return stage(this.value, now);
  }
  draw(canvas, now) {
    drawCrop(
      canvas.getContext("2d"),
      this.value.crop,
      56,
      91,
      100,
      this.phase(now),
    );
  }
}

class Produtor extends EntidadeViva {
  constructor(obj, name) {
    super(
      obj,
      name,
      animals.has(obj.kind)
        ? "Animal"
        : `Árvore frutífera · posição ${(obj.slot ?? 0) + 1} de 4`,
      obj.production,
    );
  }
  draw(canvas, now) {
    renderWorldItem(canvas, this.value.kind, this.phase(now) === "ready");
  }
}

function entity(type, value) {
  if (type === "plot") return value.crop ? new Cultivo(value) : new Solo(value);
  const name = objectNames[value.kind] ?? "Objeto";
  return value.production
    ? new Produtor(value, name)
    : new Entidade(value, name, isBuilding(value) ? "Construção" : "Decoração");
}

function removal(body, type, value, remove) {
  if (type === "plot" && value.crop) return;
  const area = document.createElement("div");
  area.className = "entity-removal";
  const note = document.createElement("p");
  const button = document.createElement("button");
  button.type = "button";
  button.className = "button";
  button.dataset.remove = type;
  const submit = () => remove(type, value);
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

export function inspector(panels, seeds, act, remove) {
  let selected;
  function inspect(type, value, now, visiting) {
    const item = entity(type, value);
    const body = panels.open(
      "object",
      item.name,
      '<div class="entity-info"><canvas class="object-preview" width="112" height="96" aria-hidden="true"></canvas><div class="entity-lines"></div></div>',
    );
    const canvas = body.querySelector("canvas"),
      lines = body.querySelector(".entity-lines");
    const phase = item.phase?.(now);
    if (phase) lines.dataset.phase = phase;
    if (type === "plot" && !visiting) {
      const controls = document.createElement("div");
      controls.className = "entity-actions";
      const option = (label, click) => {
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
      const plow = interaction(value, null, "plow", visiting, now).left;
      if (plow)
        option(plow === "clear" ? "Limpar com a pá" : "Arar com a pá", () =>
          act("plow", value.id),
        );
      else if (interaction(value, null, "fertilize", visiting, now).left)
        option("Adubar · 1 saco", () => act("fertilize", value.id));
      if (controls.childElementCount) body.append(controls);
    }
    if (!visiting) removal(body, type, value, remove);
    item.draw(canvas, now);
    selected = { type, value, lines, item, phase, visiting };
    describe(now, visiting);
  }
  function describe(now, visiting) {
    const { lines, item } = selected;
    const details = item.info(now, visiting);
    details.forEach((detail, index) => {
      if (!lines.children[index]) lines.append(document.createElement("p"));
      const line = lines.children[index];
      if (line.textContent !== detail) line.textContent = detail;
    });
  }
  function update(world, now, visiting) {
    if (!selected?.lines.isConnected) {
      selected = null;
      return;
    }
    const { type, value, item, phase } = selected;
    const current = (type === "plot" ? world?.plots : world?.objects)?.find(
      (v) => v.id === value.id,
    );
    if (!current) return panels.close();
    if (selected.visiting !== visiting) return panels.close();
    if (current !== value || phase !== item.phase?.(now)) {
      if (
        JSON.stringify(current) !== JSON.stringify(value) ||
        phase !== item.phase?.(now)
      )
        return inspect(type, current, now, visiting);
      selected.value = current;
    }
    describe(now, visiting);
  }
  return { inspect, update };
}
