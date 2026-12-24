import { requiredElement } from "@platform/components/index";
import { categoryNames } from "../../entities/model.ts";
import { renderSeed } from "../../rendering/environment/crops.ts";
import "./market-improvements.css";

const seedGroups = [
  {
    name: "Frutas",
    ids: [
      "morango",
      "mirtilo",
      "melancia",
      "uva",
      "abacaxi",
      "framboesa",
      "amora",
      "melao",
      "maracuja",
      "acerola",
      "kiwi",
      "lichia",
      "carambola",
    ],
  },
  {
    name: "Horta",
    ids: [
      "cenoura",
      "rabanete",
      "alface",
      "beterraba",
      "espinafre",
      "abobora",
      "abobora-gigante",
      "couve",
      "quiabo",
      "batata-doce",
      "mandioca",
      "maxixe",
      "chuchu",
      "jilo",
      "pimenta-malagueta",
      "inhame",
      "taioba",
    ],
  },
  { name: "Grãos", ids: ["trigo", "milho", "feijao", "amendoim", "arroz"] },
  { name: "Flores", ids: ["tulipa", "girassol", "copo-de-leite"] },
  { name: "Raras", ids: ["pitaya", "mutante"] },
];

export const market = `
  <div class="shop-controls"><div class="shop-wallet"></div><button type="button" class="button add-green">Obter notas</button></div>
  <nav class="shop-categories" aria-label="Categorias da loja"></nav>
  <div class="seed-filters" role="group" aria-label="Tipos de semente" hidden></div>
  <div class="market-filters">
    <label class="market-search">
      <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="M15 15l6 6"/></svg>
      <input type="search" aria-label="Buscar na loja" placeholder="Buscar item" autocomplete="off" maxlength="80" disabled>
    </label>
    <label class="market-unlocked"><input type="checkbox" disabled> Só liberados</label>
  </div>
  <div class="market-status">
    <p role="status" class="shop-message">Abrindo a loja…</p>
    <button type="button" data-scroll="-1" aria-label="Ofertas anteriores" disabled><svg viewBox="0 0 20 12" aria-hidden="true"><path d="M2 10 10 2l8 8"/></svg></button>
    <button type="button" data-scroll="1" aria-label="Próximas ofertas" disabled><svg viewBox="0 0 20 12" aria-hidden="true"><path d="m2 2 8 8 8-8"/></svg></button>
  </div>
  <div class="wares" tabindex="0" role="region" aria-label="Ofertas da loja"></div>
  <div class="market-empty" hidden>
    <button class="button" type="button">Limpar filtros</button>
  </div>`;

interface Card {
  id: string;
  name: string;
  level: number;
  category: string;
  card: HTMLElement;
}

function searchText(value: string) {
  return value
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLocaleLowerCase("pt-BR")
    .trim();
}

// As setas avançam por fileiras inteiras. A lista continua rolável por toque e teclado.
export function filterMarket(
  body: HTMLElement,
  cards: Card[],
  initial: string,
  level: number,
  signal: AbortSignal,
) {
  const listing = requiredElement<HTMLElement>(body, ".wares");
  const message = requiredElement(body, ".shop-message");
  const filter = requiredElement(body, ".shop-categories");
  const groups = requiredElement<HTMLElement>(body, ".seed-filters");
  const arrows = body.querySelectorAll<HTMLButtonElement>("[data-scroll]");
  const query = requiredElement<HTMLInputElement>(body, ".market-search input");
  const unlocked = requiredElement<HTMLInputElement>(
    body,
    ".market-unlocked input",
  );
  const empty = requiredElement<HTMLElement>(body, ".market-empty");
  const names = cards.map(({ name }) => searchText(name));
  let activeCategory = "";
  let activeGroup = "";

  function syncArrows() {
    arrows[0].disabled = listing.scrollTop <= 1;
    arrows[1].disabled =
      listing.scrollTop + listing.clientHeight >= listing.scrollHeight - 1;
  }
  for (const arrow of arrows) {
    arrow.onclick = () => {
      const dir = Number(arrow.dataset.scroll);
      const top = listing.scrollTop;
      const rows = cards
        .filter(({ card }) => !card.hidden)
        .map(({ card }) => card.offsetTop);
      const target =
        dir > 0
          ? rows.find((y) => y > top + 8)
          : rows.findLast((y) => y < top - 8);
      listing.scrollTop =
        target === undefined
          ? dir > 0
            ? listing.scrollHeight
            : 0
          : target - 3;
    };
  }
  listing.onscroll = syncArrows;
  const observer = new ResizeObserver(syncArrows);
  observer.observe(listing);
  signal.addEventListener("abort", () => observer.disconnect(), { once: true });

  function select(category: string, group = "") {
    activeCategory = category;
    activeGroup = group;
    let count = 0;
    const seeds = seedGroups.find((g) => g.name === group);
    const term = searchText(query.value);
    for (const [
      index,
      { id, category: kind, card, level: requiredLevel },
    ] of cards.entries()) {
      const hidden = Boolean(
        (category && kind !== category) ||
          (seeds && !seeds.ids.includes(id)) ||
          (unlocked.checked && requiredLevel > level) ||
          !names[index].includes(term),
      );
      if (card.hidden !== hidden) card.hidden = hidden;
      if (!hidden) count++;
    }
    listing.classList.toggle("single-offer", count === 1);
    listing.classList.toggle("short-list", count <= 5);
    listing.hidden = count === 0;
    empty.hidden = count !== 0;
    groups.hidden = category !== "sementes";
    const selectedButtons: HTMLButtonElement[] = [];
    for (const nav of [filter, groups]) {
      for (const b of nav.querySelectorAll("button")) {
        const selected =
          b.dataset.category === category || b.dataset.group === group;
        if (b.getAttribute("aria-pressed") !== String(selected))
          b.setAttribute("aria-pressed", String(selected));
        if (selected) selectedButtons.push(b);
      }
    }
    const total = count === 1 ? "1 item" : `${count} itens`;
    const detail =
      category === "sementes"
        ? "Avulsas são cobradas ao plantar."
        : category === "maquinas"
          ? "Escolha a máquina para o seu terreno."
          : category === "insumos"
            ? "Use o adubo pelo caderno."
            : `Nível ${level}`;
    message.textContent = count
      ? `${total} · ${detail}`
      : "Nenhum item encontrado.";
    listing.scrollTop = 0;
    for (const b of selectedButtons) {
      const nav = b.parentElement;
      if (nav && nav.scrollWidth > nav.clientWidth)
        b.scrollIntoView({ block: "nearest", inline: "nearest" });
    }
    syncArrows();
  }
  function apply() {
    select(activeCategory, activeGroup);
  }
  query.disabled = unlocked.disabled = false;
  query.oninput = apply;
  unlocked.onchange = apply;
  requiredElement(empty, "button").onclick = () => {
    query.value = "";
    unlocked.checked = false;
    select("");
    query.focus();
  };
  const categories = new Set(cards.map(({ category }) => category));
  for (const id of [
    "",
    ...Object.keys(categoryNames).filter((key) => categories.has(key)),
  ]) {
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.category = id;
    button.textContent = categoryNames[id] ?? "Todos";
    button.onclick = () => select(id);
    filter.append(button);
  }
  for (const { name, ids } of [{ name: "", ids: [] }, ...seedGroups]) {
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.group = name;
    if (ids.length) {
      const icon = document.createElement("canvas");
      icon.setAttribute("aria-hidden", "true");
      renderSeed(icon, ids[0]);
      button.append(icon);
    }
    button.append(name || "Todas");
    button.onclick = () => select("sementes", name);
    groups.append(button);
  }
  select(categories.has(initial) ? initial : "");
  return (nextLevel: number) => {
    if (level === nextLevel) return;
    level = nextLevel;
    apply();
  };
}
