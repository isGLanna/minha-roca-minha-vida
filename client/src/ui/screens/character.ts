import { notify, requiredElement } from "@platform/components/index";
import type { Avatar } from "../../entities/model.ts";
import type { FarmActions } from "../../network/contracts.ts";
import {
  avatarColor,
  avatarPalettes,
  drawAvatar,
  rgbChannels,
} from "../../rendering/characters/avatar.ts";
import { drawFarmer } from "../../rendering/characters/farmer.ts";
import type { gamePanels } from "../components/panels.ts";

const shirts = { verde: "Verde", azul: "Azul", terracota: "Terracota" };
const hats = {
  palha: "Chapéu de palha",
  pano: "Lenço de pano",
  nenhum: "Sem acessório",
};
const tones = {
  porcelana: "Porcelana",
  clara: "Clara",
  mel: "Mel",
  media: "Média",
  escura: "Escura",
  cafe: "Café",
  branca: "Branca",
  preta: "Preta",
  azul: "Azul",
  rosa: "Rosa",
  vermelha: "Vermelha",
  verde: "Verde",
};
const hairstyles = {
  masculino: ["Cacheado", "Topete", "Liso", "Crespo"],
  feminino: ["Tranças", "Chanel", "Ondulado", "Coque"],
};
const faces = {
  sorriso: "Sorriso",
  alegre: "Alegre",
  piscada: "Piscada",
  oculos: "Óculos",
};
function choicesFor(
  part: "cabelo" | "roupa" | "chapeu" | "formato",
  values: Record<string, string>,
  selected: string,
) {
  return Object.entries(values)
    .map(
      ([value, label]) => `<label>
    <input type="radio" name="${part}" value="${value}" ${selected === value ? "checked" : ""}>
    <b class="style-card">${part === "roupa" ? `<i class="shirt-swatch" style="background:${avatarPalettes.roupa[value]}"></i>` : `<canvas width="112" height="112" data-${part}="${value}" aria-hidden="true"></canvas>`}${label}</b>
    </label>`,
    )
    .join("");
}
function colorPicker(part: "pele" | "roupa", avatar: Avatar) {
  return `<label>
    <input type="color" name="${part}-rgb" value="${avatarColor(part, avatar[part])}" aria-label="${part === "pele" ? "Cor da pele" : "Cor da roupa"} em RGB">
    ${part === "pele" ? "Pele" : "Camisa"}
    <span data-rgb="${part}"></span>
  </label>`;
}
function picker(
  name: "pele" | "rosto",
  label: string,
  options: Record<string, string>,
  selected: string,
) {
  return `<fieldset class="pick-${name}"><legend>${label}</legend>${Object.entries(
    options,
  )
    .map(
      ([value, title]) =>
        `<label><input type="radio" name="${name}" value="${value}" aria-label="${title}" ${value === selected ? "checked" : ""}>
    ${name === "pele" ? `<span style="background-color:${avatarPalettes.pele[value]}"></span>` : `<canvas data-face="${value}" width="112" height="112" aria-hidden="true"></canvas>`}</label>`,
    )
    .join("")}</fieldset>`;
}
export function customize(
  avatar: Avatar,
  send: FarmActions["send"],
  guest: boolean,
  enter: () => void,
  panels: ReturnType<typeof gamePanels>,
) {
  const body = panels.open(
    "character",
    "Seu personagem",
    `<form class="character-sheet">
      <div class="character-preview">
        <canvas class="avatar-preview" width="640" height="800" aria-label="Personagem de corpo inteiro"></canvas>
      </div>
      <div class="character-controls">
      <div class="character-options">
      <fieldset class="pick-sex"><legend>Sexo</legend>
        <label><input type="radio" name="sexo" value="masculino" ${avatar.sexo !== "feminino" ? "checked" : ""}><b>Masculino</b></label>
        <label><input type="radio" name="sexo" value="feminino" ${avatar.sexo === "feminino" ? "checked" : ""}><b>Feminino</b></label>
      </fieldset>
      ${picker("pele", "Tom de pele", tones, avatar.pele)}
      <fieldset class="wardrobe shape-list"></fieldset>
      ${picker("rosto", "Expressão", faces, avatar.rosto || "sorriso")}
      </div>
      <div class="character-options">
      <fieldset class="wardrobe hair-list"></fieldset>
      <fieldset class="wardrobe"><legend>Camisa</legend>${choicesFor("roupa", shirts, avatar.roupa)}</fieldset>
      <fieldset class="wardrobe"><legend>Acessório</legend>${choicesFor("chapeu", hats, avatar.chapeu)}</fieldset>
      <div class="character-colors">
          ${colorPicker("pele", avatar)}
          ${colorPicker("roupa", avatar)}
      </div>
      </div></div><span class="form-error" role="alert"></span>
      <button class="button primary">${guest ? "Entrar para personalizar" : "Salvar personagem"}</button></form>`,
  );
  const form = requiredElement(body, "form");
  const hair = requiredElement(form, ".hair-list");
  const sexValue = () =>
    form.querySelector('input[value="feminino"]:checked')
      ? "feminino"
      : "masculino";
  const choices = { [avatar.sexo || "masculino"]: avatar.cabelo || "1" };
  const canvas = requiredElement<HTMLCanvasElement>(form, ".avatar-preview");
  const context = canvas.getContext("2d");
  function refreshStyles() {
    const sex = sexValue();
    const styles = Object.fromEntries(
      hairstyles[sex].map((label, i) => [String(i + 1), label]),
    );
    hair.innerHTML = `<legend>Cabelo</legend>${choicesFor("cabelo", styles, choices[sex] || "1")}`;
    const shape = String(
      new FormData(form).get("formato") || avatar.formato || "oval",
    );
    requiredElement(form, ".shape-list").innerHTML =
      `<legend>Formato do rosto</legend>${choicesFor("formato", { oval: "Oval", redondo: "Redondo", marcado: sex === "feminino" ? "Coração" : "Quadrado" }, shape)}`;
  }
  refreshStyles();
  const skin = requiredElement<HTMLInputElement>(form, "[name=pele-rgb]");
  const shirt = requiredElement<HTMLInputElement>(form, "[name=roupa-rgb]");
  const read = (): Avatar => {
    const data = new FormData(form);
    return {
      sexo: sexValue(),
      formato: String(data.get("formato") || "oval"),
      pele: String(data.get("pele") || skin.value),
      cabelo: String(data.get("cabelo") || "1"),
      roupa: String(data.get("roupa") || shirt.value),
      chapeu: String(data.get("chapeu")),
      rosto: String(data.get("rosto")),
    };
  };
  function preview(values: Avatar) {
    if (!context) return;
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.save();
    context.translate(320, 735);
    context.scale(9, 9);
    drawFarmer(context, values, { horizontal: 0, depth: 1 });
    context.restore();
  }
  const paint = () => {
    const values = read();
    for (const part of ["pele", "roupa"] as const) {
      const color = avatarColor(part, values[part]);
      requiredElement(form, `[data-rgb="${part}"]`).textContent =
        `RGB ${rgbChannels(color).join(", ")}`;
    }
    preview(values);
    for (const option of body.querySelectorAll<HTMLCanvasElement>(
      "[data-face], [data-cabelo], [data-chapeu], [data-formato]",
    ))
      drawAvatar(option, {
        ...values,
        formato: option.dataset.formato ?? values.formato,
        rosto: option.dataset.face ?? values.rosto,
        cabelo: option.dataset.cabelo ?? values.cabelo,
        chapeu: option.dataset.chapeu ?? "nenhum",
      });
  };
  paint();
  skin.oninput = () => {
    const selected = form.querySelector<HTMLInputElement>(
      "[name=pele]:checked",
    );
    if (selected) selected.checked = false;
    paint();
  };
  shirt.oninput = () => {
    const selected = form.querySelector<HTMLInputElement>(
      "[name=roupa]:checked",
    );
    if (selected) selected.checked = false;
    paint();
  };
  form.onchange = (event) => {
    const field = event.target;
    if (field === skin || field === shirt) return;
    if (field instanceof HTMLInputElement) {
      if (field.name === "roupa")
        shirt.value = avatarColor("roupa", field.value);
      if (field.name === "cabelo") choices[sexValue()] = field.value;
      if (field.name === "pele") skin.value = avatarColor("pele", field.value);
      if (field.name === "sexo") refreshStyles();
    }
    paint();
  };
  form.onsubmit = async (e) => {
    e.preventDefault();
    if (guest) {
      enter();
      return;
    }
    const submit = requiredElement<HTMLButtonElement>(form, "button.primary");
    submit.disabled = true;
    try {
      await send({ type: "customize", avatar: read() });
      panels.close();
      notify("Personagem atualizado.");
    } catch (error) {
      requiredElement(form, "[role=alert]").textContent =
        error instanceof Error
          ? error.message
          : "Falha ao atualizar o personagem.";
      submit.disabled = false;
    }
  };
}
