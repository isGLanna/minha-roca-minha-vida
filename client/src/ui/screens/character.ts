import { notify, requiredElement } from "@platform/components/index";
import type { Avatar } from "../../entities/model.ts";
import type { FarmActions } from "../../network/contracts.ts";
import {
  avatarPalettes,
  drawAvatar,
} from "../../rendering/characters/avatar.ts";
import type { gamePanels } from "../components/panels.ts";

const avatarOptions = {
  roupa: {
    label: "Camisa",
    values: { verde: "Verde", azul: "Azul", terracota: "Terracota" },
  },
  chapeu: {
    label: "Acessório",
    values: {
      palha: "Chapéu de palha",
      pano: "Lenço de pano",
      nenhum: "Sem acessório",
    },
  },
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
  const fields = (["roupa", "chapeu"] as const)
    .map((key) => [key, avatarOptions[key]] as const)
    .map(
      ([key, field]) =>
        '<label class="form-field">' +
        field.label +
        '<select name="' +
        key +
        '">' +
        Object.entries(field.values)
          .map(
            ([v, label]) =>
              '<option value="' +
              v +
              '" ' +
              (avatar[key] === v ? "selected" : "") +
              ">" +
              label +
              "</option>",
          )
          .join("") +
        "</select></label>",
    )
    .join("");
  const body = panels.open(
    "character",
    "Seu personagem",
    `<form class="character-sheet"><div class="portrait-frame"><canvas class="avatar-preview" width="352" height="352" aria-label="Prévia do personagem"></canvas></div><div class="character-options">
      <fieldset class="pick-sex"><legend>Sexo</legend>
        <label><input type="radio" name="sexo" value="masculino" ${avatar.sexo !== "feminino" ? "checked" : ""}><b>Masculino</b></label>
        <label><input type="radio" name="sexo" value="feminino" ${avatar.sexo === "feminino" ? "checked" : ""}><b>Feminino</b></label>
      </fieldset>
      ${picker("pele", "Tom de pele", tones, avatar.pele)}
      ${picker("rosto", "Rosto", faces, avatar.rosto || "sorriso")}
      <label class="form-field">Cabelo<select name="cabelo"></select></label><div class="outfit">` +
      fields +
      '</div></div><span class="form-error" role="alert"></span><button class="button primary">' +
      (guest ? "Entrar para personalizar" : "Salvar personagem") +
      "</button></form>",
  );
  const form = requiredElement(body, "form");
  const hair = requiredElement<HTMLSelectElement>(form, "select[name=cabelo]");
  const sexValue = () =>
    new FormData(form).get("sexo") === "feminino" ? "feminino" : "masculino";
  const choices = { [avatar.sexo || "masculino"]: avatar.cabelo || "1" };
  function refreshHair() {
    const sex = sexValue();
    hair.replaceChildren(
      ...hairstyles[sex].map((label, i) => new Option(label, String(i + 1))),
    );
    hair.value = choices[sex] || "1";
  }
  refreshHair();
  const read = (): Avatar => {
    const data = new FormData(form);
    return {
      sexo: sexValue(),
      pele: String(data.get("pele")),
      cabelo: hair.value,
      roupa: String(data.get("roupa")),
      chapeu: String(data.get("chapeu")),
      rosto: String(data.get("rosto")),
    };
  };
  const paint = () => {
    const values = read();
    drawAvatar(
      requiredElement<HTMLCanvasElement>(body, ".avatar-preview"),
      values,
    );
    for (const option of body.querySelectorAll<HTMLCanvasElement>(
      "[data-face]",
    ))
      drawAvatar(option, {
        ...values,
        rosto: option.dataset.face,
        chapeu: "nenhum",
      });
  };
  paint();
  form.onchange = (event) => {
    if (
      event.target instanceof HTMLInputElement &&
      event.target.name === "sexo"
    )
      refreshHair();
    choices[sexValue()] = hair.value;
    paint();
  };
  form.onsubmit = async (e) => {
    e.preventDefault();
    if (guest) {
      enter();
      return;
    }
    const submit = requiredElement(form, "button");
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
