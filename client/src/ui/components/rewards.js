import {
  greenNotes,
  levelOf,
  percent,
  tierNames,
} from "../../entities/model.ts";
import { shopCatalog } from "../../systems/inventory/catalog.ts";
import { currencyIcon } from "../hud/currency.ts";
import { drawItem } from "../screens/notebook.ts";
import "./rewards.css";

// As premiações vêm do servidor. A animação não envia comandos econômicos.
export function milestones(board) {
  const card = document.createElement("aside");
  card.className = "level-gift";
  card.hidden = true;
  card.setAttribute("role", "status");
  card.setAttribute("aria-live", "polite");
  board.append(card);
  let userID,
    previous,
    timeout,
    epoch = 0;
  const queue = [];
  function next() {
    card.hidden = true;
    const current = queue.shift();
    if (!current) return;
    const { prize, reward, item, unlocked } = current;
    const { level, tier } = prize;
    card.dataset.level = String(level);
    card.dataset.tier = String(tier);
    card.dataset.item = prize.item;
    card.innerHTML = `<div class="prize-emblem"><canvas width="96" height="96" aria-hidden="true"></canvas></div><div><strong></strong><span class="tier-badge"></span><p></p><small></small></div>`;
    card.querySelector("strong").textContent =
      level === 1 ? "Boas-vindas ao nível 1!" : `Nível ${level}!`;
    const description = card.querySelector("p");
    drawItem(card.querySelector("canvas"), item);
    card.querySelector(".tier-badge").textContent =
      `${tierNames[tier]} · ${percent(reward.tierChances[tier - 1])}`;
    description.innerHTML = currencyIcon("greenCoins");
    description.append(
      `+${greenNotes(reward.greenCoins)} · ${prize.quantity} × ${item.name}`,
    );
    card.querySelector("small").textContent =
      unlocked.length && level > 1
        ? `Liberado na loja · ${unlocked.join(", ")}`
        : "Presentes recebidos no caderno";
    for (let i = 0; i < 14; i++) {
      const star = document.createElement("i");
      star.className = "prize-star";
      star.setAttribute("aria-hidden", "true");
      star.textContent = i % 2 ? "✦" : "★";
      star.style.setProperty("--travel", `${(i - 6.5) * 20}px`);
      star.style.setProperty("--lag", `${(i % 4) * 75}ms`);
      card.append(star);
    }
    card.hidden = false;
    clearTimeout(timeout);
    timeout = setTimeout(next, queue.length ? 2600 : 4600);
  }
  function reset() {
    epoch++;
    previous = undefined;
    queue.length = 0;
    clearTimeout(timeout);
    card.hidden = true;
  }
  let lastPrizeCount = 0;
  async function update(id, xp, welcome, prizes) {
    if (userID !== id) {
      userID = id;
      reset();
      lastPrizeCount = 0;
    }
    if (!id || xp === undefined || !Array.isArray(prizes)) return;
    const level = levelOf(xp),
      start = previous ?? (welcome ? 0 : level);
    const newPrizes = prizes.slice(lastPrizeCount);
    lastPrizeCount = prizes.length;
    previous = level;
    if (level <= start) return;
    const serial = epoch;
    const { items, rewards } = await shopCatalog().catch(() => ({
      items: [],
      rewards: [],
    }));
    if (serial !== epoch) return;
    for (let n = start + 1; n <= level; n++) {
      const prize = newPrizes.find((p) => p.level === n);
      const reward = rewards[n - 1];
      const item = items.find((i) => i.id === prize?.item);
      if (!prize || !reward || !item) continue;
      const unlocked = items.filter((i) => i.level === n).map((i) => i.name);
      queue.push({ reward, prize, item, unlocked });
    }
    if (card.hidden) next();
  }
  return {
    update,
    close() {
      reset();
      card.remove();
    },
  };
}
