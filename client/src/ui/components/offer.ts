import { requiredElement } from "@platform/components/index";
import { type Item, machineSide, walletName } from "../../entities/model.ts";
import { duration } from "../../systems/farming/crops.ts";
import { currencyIcon } from "../hud/currency.ts";
import { markLocked } from "../hud/hud.ts";
import { drawItem } from "./item-art.ts";
import "../screens/market.css";

const star = `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#ffba18" stroke="#864617" stroke-width="1.8" stroke-linejoin="round" d="m12 1.5 3.2 6.6 7.2 1-5.2 5.1 1.2 7.3-6.4-3.4-6.4 3.4 1.2-7.3-5.2-5.1 7.2-1z"/><path fill="#fff1a1" d="m12 4.7 1.8 5-6.6 2.9-2.5-2.5 5.2-.8z"/></svg>`;
const clock = `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.8" fill="#fffef6" stroke="#2287aa" stroke-width="3.2"/><path d="M7 8.5 12 13l4.5-5" fill="none" stroke="#253740" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2"/></svg>`;

export function machineStats(id: string) {
  const area = machineSide(id) ** 2;
  const stats = document.createElement("span");
  stats.className = "machine-stats";
  stats.innerHTML = `
    <span role="img" aria-label="Consome 1 galão de gasolina por uso">
      <svg class="machine-stat-icon" viewBox="0 0 28 28" aria-hidden="true">
        <path fill="#ffca39" stroke="#743518" stroke-width="2" d="M4 3h6v5H4zM14 9V4h9v6h-3V7h-3v2z"/>
        <path fill="#e34425" stroke="#742c15" stroke-width="2" stroke-linejoin="round" d="M3 11 7 7h4l3 3h10v15H3z"/>
        <path fill="none" stroke="#ff9c55" stroke-width="2" d="M6 13l14 9m0-9L6 22"/>
        <path fill="#ffed79" stroke="#913720" d="M13 11c-1 3-4 5-4 8a4 4 0 0 0 8 0c0-3-3-5-4-8"/>
      </svg>1
    </span>
    <span role="img" aria-label="Área de até ${area} canteiros">
      <svg class="machine-stat-icon" viewBox="0 0 30 26" aria-hidden="true" stroke="#4e391a" stroke-width="1.6" stroke-linejoin="round">
        <path d="M15 2l6 4-6 4-6-4zM15 15l6 4-6 4-6-4z" fill="#a8dc49"/>
        <path d="M7 8.5l6 4-6 4-6-4zM23 8.5l6 4-6 4-6-4z" fill="#70b643"/>
      </svg>${area}
    </span>`;
  return stats;
}

type Offer = Omit<Item, "description" | "sellPrice"> &
  Partial<Pick<Item, "description" | "sellPrice">>;
export function displayOffer(
  card: HTMLElement,
  item: Offer,
  render: typeof drawItem = drawItem,
) {
  const shop = card.classList.contains("ware");
  const heading = shop ? "h3" : "strong";
  const action = shop
    ? '<button type="button" class="offer-action price"></button>'
    : '<span class="offer-action"></span>';
  card.classList.add("offer");
  card.classList.toggle("rare-seed", item.tier === 4);
  card.innerHTML = `
    <${heading} class="offer-name"></${heading}>
    <small class="offer-level"><span></span></small>
    <span class="item-art"><canvas width="100" height="100" aria-hidden="true"></canvas></span>
    <span class="offer-stats"></span>
    <small class="offer-note"></small>
    <span class="offer-price">${currencyIcon(item.currency)}<b></b><span class="sr-only">${walletName(item.currency)}</span></span>
    ${action}`;
  requiredElement(card, ".offer-name").textContent =
    item.category === "maquinas"
      ? item.name.split(" ×")[0] +
        " " +
        machineSide(item.id) +
        "×" +
        machineSide(item.id)
      : item.name;
  render(requiredElement(card, "canvas"), item);
  const stats = requiredElement(card, ".offer-stats");
  if (item.category === "maquinas") {
    stats.textContent = item.description ?? "";
    stats.append(machineStats(item.id));
  } else if (item.growSeconds) {
    stats.innerHTML = `<span class="offer-production"><span>${star}XP: <b></b></span><span>${clock}<time></time></span></span><span>${item.category === "sementes" ? "10 un. ×" : "Colher por:"} <b class="offer-reward"></b><span class="sr-only"> moedas de ouro</span></span>`;
    if (item.category === "animais") {
      const product = document.createElement("span");
      product.textContent = item.description ?? "";
      stats.prepend(product);
    }
    requiredElement(stats, "b").textContent = String(item.xp);
    requiredElement(stats, "time").textContent = duration(item.growSeconds);
    const bonus = 2 * Math.floor(item.level / 10);
    if (
      bonus &&
      (item.category === "sementes" || item.category === "arvores")
    ) {
      const reward = requiredElement(stats, ".offer-reward");
      reward.setAttribute(
        "aria-description",
        `Inclui ${bonus}% de bônus pelo nível de desbloqueio`,
      );
    }
    requiredElement(stats, ".offer-reward").textContent =
      item.reward.toLocaleString("pt-BR") +
      (item.category === "sementes" ? " moedas/un." : "");
  } else {
    stats.textContent = item.description ?? "";
    const resale = document.createElement("b");
    resale.textContent = `Revenda por ${item.sellPrice} ${item.sellPrice === 1 ? "moeda" : "moedas"}`;
    stats.append(resale);
  }
  if ((item.packSize ?? 1) > 1) {
    const detail = document.createElement("b");
    detail.className = "pack-size";
    detail.textContent = `Pacote de ${item.packSize} sementes`;
    stats.append(detail);
  }
  requiredElement(card, ".offer-price b").textContent =
    item.price.toLocaleString("pt-BR");
  const level = requiredElement(card, ".offer-level span");
  const note = requiredElement(card, ".offer-note");
  const actionLabel = requiredElement(card, ".offer-action");
  return (locked: boolean, label: string, message: string) => {
    markLocked(card, locked);
    const tier =
      item.tier === 4 ? "Rara" : item.tier ? `Tier ${item.tier}` : "";
    const requirement = `Nível ${item.level}${tier ? ` · ${tier}` : ""}`;
    if (level.textContent !== requirement) level.textContent = requirement;
    if (note.textContent !== message) note.textContent = message;
    if (actionLabel.textContent !== label) actionLabel.textContent = label;
  };
}
