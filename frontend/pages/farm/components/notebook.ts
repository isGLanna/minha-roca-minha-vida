import { api } from "@platform/services/api.js";
import { requiredElement } from "@platform/ui/index.js";
import { duration, stage } from "../../../engine/crops.js";
import { renderSeed } from "../../../rendering/crops.js";
import { renderWorldItem } from "../../../rendering/world";
import {
  type Catalog,
  type GameState,
  greenNotes,
  type Item,
  type LevelPrize,
  levelOf,
  percent,
  progressOf,
  setLevels,
  tierNames,
  walletName,
} from "../model";
import { currencyIcon, noteStack } from "./currency";
import { markLocked } from "./hud";
import { filterMarket, market } from "./market";
import type { OpenPanel } from "./panels";

interface Actions {
  account: () => void;
  enter: () => void;
  send: (cmd: {
    type: "buy" | "place" | "sell";
    item: string;
  }) => Promise<unknown>;
}
let catalog: Promise<Catalog> | undefined;
export function shopCatalog(): Promise<Catalog> {
  catalog ??= api("shop")
    .then((data: Catalog) => {
      setLevels(data.rewards);
      return data;
    })
    .catch((error) => {
      catalog = undefined;
      throw error;
    });
  return catalog;
}
interface Pack {
  id: string;
  coins: number;
  amount: number;
}
const brl = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});
function shopCategory(item: Item) {
  return item.id === "gasolina" ? "maquinas" : item.category;
}
export function drawItem(
  canvas: HTMLCanvasElement,
  item: Pick<Item, "id" | "category">,
) {
  if (item.category === "sementes") renderSeed(canvas, item.id);
  else renderWorldItem(canvas, item.id.replace(/^base-/, ""));
}

const star = `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#ffba18" stroke="#864617" stroke-width="1.8" stroke-linejoin="round" d="m12 1.5 3.2 6.6 7.2 1-5.2 5.1 1.2 7.3-6.4-3.4-6.4 3.4 1.2-7.3-5.2-5.1 7.2-1z"/><path fill="#fff1a1" d="m12 4.7 1.8 5-6.6 2.9-2.5-2.5 5.2-.8z"/></svg>`;
const clock = `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.8" fill="#fffef6" stroke="#2287aa" stroke-width="3.2"/><path d="M7 8.5 12 13l4.5-5" fill="none" stroke="#253740" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2"/></svg>`;

function machineStats(id: string) {
  const area = id.endsWith("-4") ? 4 : 9;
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
export function displayOffer(card: HTMLElement, item: Offer) {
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
    item.category === "maquinas" ? item.name.split(" ×")[0] : item.name;
  drawItem(requiredElement(card, "canvas"), item);
  const stats = requiredElement(card, ".offer-stats");
  if (item.category === "maquinas") {
    stats.textContent = item.description ?? "";
    stats.append(machineStats(item.id));
  } else if (item.growSeconds) {
    stats.innerHTML = `<span class="offer-production"><span>${star}XP: <b></b></span><span>${clock}<time></time></span></span><span>Colher por: <b class="offer-reward"></b><span class="sr-only"> moedas de ouro</span></span>`;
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
      item.reward.toLocaleString("pt-BR");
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
function odds(reward: Catalog["rewards"][number]) {
  const chances = document.createElement("div");
  chances.className = "tier-chances";
  for (const tier of [1, 2, 3] as const) {
    const value = document.createElement("span");
    value.dataset.tier = String(tier);
    const chance = document.createElement("b");
    chance.textContent = percent(reward.tierChances[tier - 1]);
    value.append(`${tierNames[tier]} `, chance);
    chances.append(value);
  }
  return chances;
}
function balanceRow(container: HTMLElement, state: GameState) {
  if (!container.firstElementChild)
    container.innerHTML = `<span class="wallet-value gold">${currencyIcon("coins")}<b></b><span class="sr-only"> moedas de ouro</span></span><span class="wallet-value cash">${currencyIcon("greenCoins")}<b></b><span class="sr-only"> notas verdes</span></span>`;
  const values = container.querySelectorAll("b");
  values[0].textContent = String(state.farm?.coins ?? "—");
  values[1].textContent = String(state.farm?.greenCoins ?? "—");
}
export function fieldDesk(
  state: GameState,
  actions: Actions,
  openPanel: OpenPanel,
  placePath: (price: number) => void,
  pickSeed: (id: string) => void,
  pickMachine: (id: string) => void,
  pickFertilizer: () => void,
) {
  let refresh: (() => void) | undefined;
  let serial = 0;
  async function openShop(initialCategory = "") {
    const ticket = ++serial;
    const body = openPanel("shop", "Loja da fazenda", market) as HTMLElement;
    const listing = requiredElement<HTMLElement>(body, ".wares");
    const message = requiredElement<HTMLElement>(body, ".shop-message");
    requiredElement<HTMLButtonElement>(body, ".add-green").onclick = () =>
      void openPacks();
    const wallet = requiredElement<HTMLElement>(body, ".shop-wallet");
    balanceRow(wallet, state);
    try {
      const stock = (await shopCatalog()).items;
      if (!listing.isConnected || ticket !== serial) return;
      const cards = stock
        .toSorted(
          (a, b) =>
            Number(b.category === "sementes") -
              Number(a.category === "sementes") || a.level - b.level,
        )
        .map((item) => {
          const seed = item.category === "sementes";
          const pack = (item.packSize ?? 1) > 1;
          const looseSeed = seed && !pack;
          const machine = item.category === "maquinas";
          const card = document.createElement("article");
          card.className = "ware";
          const display = displayOffer(card, item);
          const buy = requiredElement(card, "button");
          buy.dataset.buy = item.id;
          buy.dataset.currency = item.currency;
          let pending = false;
          const update = () => {
            const owned = state.farm?.inventory[item.id] ?? 0;
            const locked = levelOf(state.farm?.xp ?? 0) < item.level;
            const usable = !locked && (looseSeed || machine) && owned > 0;
            if (usable && machine) buy.dataset.machine = item.id;
            else delete buy.dataset.machine;
            const verb = usable
              ? machine
                ? "Usar"
                : "Usar presente"
              : pack
                ? `Comprar ${item.packSize}`
                : looseSeed
                  ? "Escolher"
                  : "Comprar";
            buy.setAttribute(
              "aria-label",
              usable
                ? `${verb} · ${item.name}`
                : `${verb} ${pack ? "sementes de " : ""}${item.name} · ${item.price} ${walletName(item.currency)}${looseSeed ? " por plantio" : ""} · Nível ${item.level}`,
            );
            const insufficient =
              !usable && (state.farm?.[item.currency] ?? 0) < item.price;
            const notes = [];
            if (owned && !machine)
              notes.push(
                locked
                  ? "Presente disponível no caderno"
                  : `${owned} no inventário`,
              );
            if (looseSeed && usable) notes.push("sem cobrança");
            if (!machine && !locked && insufficient && state.user) {
              const missing = item.price - (state.farm?.[item.currency] ?? 0);
              const amount =
                item.currency === "greenCoins"
                  ? greenNotes(missing)
                  : `${missing} ${missing === 1 ? "moeda" : "moedas"} de ouro`;
              const shortage = `${missing === 1 ? "Falta" : "Faltam"} ${amount}`;
              notes.push(shortage);
              buy.setAttribute(
                "aria-label",
                `${buy.getAttribute("aria-label")} · ${shortage}`,
              );
            }
            display(locked, locked ? "Bloqueado" : verb, notes.join(" · "));
            buy.disabled =
              pending ||
              locked ||
              Boolean(
                state.user && (state.status !== "Sincronizado" || insufficient),
              );
          };
          buy.onclick = async () => {
            if (!state.user) {
              actions.enter();
              return;
            }
            if (machine && state.farm?.inventory[item.id]) {
              pickMachine(item.id);
              return;
            }
            if (looseSeed) {
              pickSeed(item.id);
              return;
            }
            if (item.id === "caminho") {
              placePath(item.price);
              return;
            }
            pending = true;
            update();
            try {
              await actions.send({ type: "buy", item: item.id });
              message.textContent = pack
                ? `${item.name} · ${item.packSize} sementes no caderno. Use Plantar para escolher.`
                : item.id === "adubo"
                  ? "Adubo adicionado ao caderno."
                  : `${item.name} adquirido.`;
            } catch (error) {
              message.textContent =
                error instanceof Error ? error.message : "A compra falhou.";
            } finally {
              pending = false;
              update();
            }
          };
          listing.append(card);
          update();
          return { id: item.id, category: shopCategory(item), card, update };
        });
      filterMarket(body, cards, initialCategory, levelOf(state.farm?.xp ?? 0));
      refresh = () => {
        if (!listing.isConnected) return;
        balanceRow(wallet, state);
        for (const c of cards) c.update();
      };
    } catch {
      if (listing.isConnected) {
        message.textContent = "Não foi possível abrir a loja.";
        retryButton(listing, () => openShop(initialCategory));
      }
    }
  }
  async function openPacks() {
    const ticket = ++serial;
    refresh = undefined;
    const body = openPanel(
      "packs",
      "Notas verdes",
      '<div class="packs"></div><p role="status">Carregando pacotes…</p>',
    ) as HTMLElement;
    const packs = requiredElement<HTMLElement>(body, ".packs"),
      status = requiredElement<HTMLElement>(body, "[role=status]");
    try {
      const result = (await api("green-coins")) as {
        enabled: boolean;
        packs: Pack[];
      };
      if (!packs.isConnected || ticket !== serial) return;
      for (const pack of result.packs) {
        const button = document.createElement("button");
        button.className = "note-pack";
        button.type = "button";
        button.innerHTML = `<strong></strong>${noteStack(pack.coins)}<span></span>`;
        requiredElement(button, "strong").textContent = `${pack.coins} notas`;
        requiredElement(button, "span").textContent = brl.format(
          pack.amount / 100,
        );
        button.disabled = !result.enabled;
        button.onclick = async () => {
          if (!state.user) {
            actions.enter();
            return;
          }
          button.disabled = true;
          try {
            const res = await api("checkout", { pack: pack.id });
            location.assign(res.url);
          } catch (error) {
            status.textContent =
              error instanceof Error
                ? error.message
                : "Pagamento indisponível.";
            button.disabled = false;
          }
        };
        packs.append(button);
      }
      status.textContent = result.enabled
        ? "Pagamento em reais pelo Stripe Checkout."
        : "Compras indisponíveis no momento. Você também ganha notas ao subir de nível.";
    } catch {
      status.textContent = "Não foi possível carregar os pacotes.";
      retryButton(packs, openPacks);
    }
  }
  async function openNotebook() {
    const ticket = ++serial;
    const body = openPanel(
      "book",
      "Caderno de campo",
      `<div class="book-tabs" role="tablist" aria-label="Caderno de campo">
        <button type="button" role="tab" id="tab-field" data-book-tab="field" aria-controls="book-field" aria-selected="true">Fazenda</button>
        <button type="button" role="tab" id="tab-levels" data-book-tab="levels" aria-controls="book-levels" aria-selected="false" tabindex="-1">Níveis</button>
        <button type="button" role="tab" id="tab-history" data-book-tab="history" aria-controls="book-history" aria-selected="false" tabindex="-1">Histórico</button>
      </div>
      <div class="notebook" role="tabpanel" id="book-field" aria-labelledby="tab-field">
        <section class="book-card book-progress"><h3>Progresso</h3><p class="level-line"></p><progress aria-label="Progresso do nível"></progress><p class="level-next"></p></section>
        <section class="book-card book-wallet"><h3>Carteira</h3><div class="shop-wallet"></div></section>
        <section class="book-card next-gift" hidden></section>
        <section class="book-items"><h3>Inventário</h3><p role="status" class="inventory-message"></p><ul class="inventory"></ul></section>
        <section class="book-card"><h3>Meu terreno</h3><p class="field-count"></p><p class="soil-count"></p></section>
        <section class="book-card"><h3>Produção recolhida</h3><ul class="products"></ul></section>
      </div>
      <div role="tabpanel" id="book-levels" aria-labelledby="tab-levels" hidden>
        <h3>Plano de níveis</h3>
        <p>XP acumulado, chances dos presentes e novas ofertas na loja.</p>
        <button type="button" class="text-action go-to-level">Ir ao nível atual</button>
        <ol class="level-track"></ol>
      </div>
      <div role="tabpanel" id="book-history" aria-labelledby="tab-history" hidden>
        <h3>Presentes recebidos</h3>
        <details class="prize-pools">
          <summary>Como funciona o sorteio?</summary>
          <p>A cada nível, primeiro é sorteada a categoria. As chances aparecem em Níveis. Dentro de cada categoria, os presentes têm a mesma chance.</p>
        </details>
        <ol class="prize-history"></ol>
      </div>`,
    ) as HTMLElement;
    const book = requiredElement<HTMLElement>(body, ".notebook");
    const account = document.createElement("button");
    account.type = "button";
    account.className = "text-action";
    account.textContent = state.user ? "Minha conta" : "Entrar na minha conta";
    account.onclick = actions.account;
    book.append(account);
    const tabs = Array.from(
      body.querySelectorAll<HTMLButtonElement>("[data-book-tab]"),
    );
    const plan = requiredElement(body, "#book-levels");
    const history = requiredElement(body, ".prize-history");
    const pools = requiredElement(body, ".prize-pools");
    const track = requiredElement(plan, ".level-track");
    const badge = document.createElement("span");
    badge.className = "current-level-label";
    badge.textContent = " · Nível atual";
    const dialog = body.closest("dialog") ?? body;
    function scrollToLevel() {
      const current = track.querySelector<HTMLElement>('[aria-current="step"]');
      if (!current) return;
      const top =
        current.getBoundingClientRect().top -
        dialog.getBoundingClientRect().top;
      dialog.scrollTop +=
        top - Math.max(110, (dialog.clientHeight - current.offsetHeight) / 2);
    }
    requiredElement(plan, ".go-to-level").onclick = scrollToLevel;
    for (const [index, tab] of tabs.entries()) {
      tab.onclick = () => {
        for (const other of tabs) {
          other.setAttribute("aria-selected", String(other === tab));
          other.tabIndex = other === tab ? 0 : -1;
          requiredElement<HTMLElement>(
            body,
            `#book-${other.dataset.bookTab}`,
          ).hidden = other !== tab;
        }
        dialog.scrollTop = 0;
        if (!plan.hidden && levelOf(state.farm?.xp ?? 0) > 1) scrollToLevel();
      };
      tab.onkeydown = (event) => {
        if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key))
          return;
        event.preventDefault();
        const step = event.key === "ArrowRight" ? 1 : -1;
        const next =
          event.key === "Home"
            ? tabs[0]
            : event.key === "End"
              ? tabs[tabs.length - 1]
              : tabs[(index + step + tabs.length) % tabs.length];
        next.focus();
        next.click();
      };
    }
    const items = new Map<string, Item>();
    const status = requiredElement(book, ".inventory-message");
    let rewards: Catalog["rewards"] = [];
    let pending = false;
    let inventoryKey = "";
    let historyKey = "";
    function drawPools(tiers: Catalog["rewardTiers"]) {
      for (const pool of tiers) {
        const block = document.createElement("div");
        block.dataset.tier = String(pool.tier);
        const title = document.createElement("strong");
        title.textContent = `${tierNames[pool.tier]} · ${percent(100 / pool.items.length)} por opção nesta categoria`;
        const options = document.createElement("p");
        options.textContent = pool.items
          .map(
            ({ item, quantity }) =>
              `${quantity} × ${items.get(item)?.name ?? item}`,
          )
          .join(" · ");
        block.append(title, options);
        pools.append(block);
      }
    }
    function drawHistory(prizes: LevelPrize[]) {
      if (!rewards.length) return;
      const key = JSON.stringify(prizes);
      if (historyKey === key) return;
      historyKey = key;
      history.replaceChildren();
      if (!prizes.length) {
        const empty = document.createElement("li");
        empty.textContent = state.user
          ? "Nenhum sorteio registrado. Seu próximo presente aparecerá aqui."
          : "Entre para consultar os presentes da sua fazenda.";
        history.append(empty);
        return;
      }
      for (const prize of [...prizes].sort((a, b) => b.level - a.level)) {
        const reward = rewards[prize.level - 1];
        const item = items.get(prize.item);
        if (!item || !reward) continue;
        const entry = document.createElement("li");
        entry.dataset.level = String(prize.level);
        entry.dataset.tier = String(prize.tier);
        entry.dataset.item = prize.item;
        entry.innerHTML =
          '<canvas width="96" height="96" aria-hidden="true"></canvas><div><small></small><strong></strong><span></span></div>';
        drawItem(requiredElement(entry, "canvas"), item);
        requiredElement(entry, "small").textContent =
          `Nível ${prize.level} · ${tierNames[prize.tier]} · ${percent(reward.tierChances[prize.tier - 1])}`;
        requiredElement(entry, "strong").textContent =
          `${item.name} × ${prize.quantity}`;
        requiredElement(entry, "span").textContent = prize.greenCoins
          ? `+${greenNotes(prize.greenCoins)}`
          : "";
        history.append(entry);
      }
    }
    function drawLevels() {
      requiredElement(plan, "h3").textContent =
        `Plano de ${rewards.length} níveis`;
      for (const reward of rewards) {
        const row = document.createElement("li");
        row.dataset.level = String(reward.level);
        row.innerHTML =
          '<span class="level-number"></span><div><strong></strong><p></p></div>';
        requiredElement(row, ".level-number").textContent = String(
          reward.level,
        );
        requiredElement(row, "strong").textContent = `${reward.xpRequired} XP`;
        requiredElement(row, "p").textContent =
          `+${greenNotes(reward.greenCoins)} e 1 presente`;
        row.append(odds(reward));
        const offers = [...items.values()].filter(
          (item) => item.level === reward.level,
        );
        if (offers.length) {
          const list = document.createElement("div");
          list.className = "level-offers";
          for (const offer of offers) {
            const card = document.createElement("div");
            card.className = "level-offer";
            card.innerHTML =
              '<span class="item-art"><canvas width="80" height="80" aria-hidden="true"></canvas></span><b></b>';
            drawItem(requiredElement(card, "canvas"), offer);
            requiredElement(card, "b").textContent = offer.name;
            list.append(card);
          }
          row.append(list);
        }
        track.append(row);
      }
    }
    async function changeInventory(type: "sell" | "place", item: Item) {
      if (pending || state.visiting) return;
      pending = true;
      update();
      status.textContent = "Salvando…";
      try {
        await actions.send({ type, item: item.id });
        status.textContent =
          type === "sell"
            ? `${item.name} · +${item.sellPrice} ${item.sellPrice === 1 ? "moeda" : "moedas"} de ouro`
            : `${item.name} na fazenda.`;
      } catch (error) {
        status.textContent =
          error instanceof Error ? error.message : "Tente novamente.";
      } finally {
        pending = false;
        update();
      }
    }
    function itemRow(item: Item, qty: number, placed: number) {
      const row = document.createElement("li");
      row.innerHTML =
        '<span class="item-art"><canvas width="96" height="96" aria-hidden="true"></canvas></span><div><b></b><small></small></div><div class="inventory-actions"></div>';
      drawItem(requiredElement(row, "canvas"), item);
      requiredElement(row, "b").textContent = `${item.name} × ${qty}`;
      const note = requiredElement(row, "small");
      const controls = requiredElement(row, ".inventory-actions");
      const add = (kind: string, text: string, click: () => void) => {
        const button = document.createElement("button");
        button.className = kind === "sell" ? "button" : "button primary";
        button.type = "button";
        button.dataset[kind] = item.id;
        button.textContent = text;
        button.setAttribute("aria-label", `${text} · ${item.name}`);
        button.disabled = pending || state.status !== "Sincronizado";
        button.onclick = click;
        controls.append(button);
      };
      const stored = qty - placed;
      note.textContent = placed
        ? `${placed} no mapa · ${stored} em estoque`
        : "Em estoque";
      if (state.visiting) return row;
      if (item.category === "maquinas") {
        note.replaceChildren(machineStats(item.id));
        add("machine", "Usar", () => pickMachine(item.id));
      } else if (item.category === "sementes") {
        note.textContent = "Plantio pelo estoque";
        add("useSeed", "Plantar", () => pickSeed(item.id));
      } else if (item.id === "adubo") {
        note.textContent = "1 saco por canteiro";
        add("useFertilizer", "Adubar", pickFertilizer);
      } else if (item.id !== "gasolina" && stored > 0) {
        add("place", "Colocar", () => changeInventory("place", item));
      }
      if (!item.sellPrice) {
        note.textContent = "Peça inicial · sem revenda";
        return row;
      }
      if (!stored) {
        note.className = "map-sale";
        note.textContent = "Vender retira 1 unidade do mapa.";
      }
      const currency = item.sellPrice === 1 ? "moeda" : "moedas";
      add("sell", `Vender · ${item.sellPrice} ${currency}`, () =>
        changeInventory("sell", item),
      );
      return row;
    }
    function update() {
      if (!book.isConnected) return;
      const farm = state.farm,
        xp = farm?.xp ?? 0;
      const { level, earned, needed, max, remaining } = progressOf(xp);
      requiredElement(book, ".level-line").textContent =
        `Nível ${level} · ${xp} XP`;
      const progress = requiredElement(book, "progress");
      progress.max = needed;
      progress.value = earned;
      requiredElement(book, ".level-next").textContent = max
        ? "Nível máximo. Você continua acumulando XP."
        : `${remaining === 1 ? "Falta" : "Faltam"} ${remaining} XP para o próximo nível.`;
      balanceRow(requiredElement<HTMLElement>(book, ".shop-wallet"), state);
      const bounds = farm?.bounds;
      const plots = farm?.plots ?? [];
      const now = Date.now() + state.offset;
      let till = 0,
        clear = 0,
        fertilized = 0;
      for (const plot of plots) {
        const phase = stage(plot, now);
        if (phase === "depleted") till++;
        else if (phase === "rotten") clear++;
        else if (plot.fertilized) fertilized++;
      }
      requiredElement(book, ".field-count").textContent = bounds
        ? `${bounds.maxCol - bounds.minCol + 1} × ${bounds.maxRow - bounds.minRow + 1} quadrados · ${plots.length - till - clear} canteiros preparados`
        : "Carregando terreno…";
      requiredElement(book, ".soil-count").textContent = bounds
        ? `${fertilized} com adubo · ${till} para arar · ${clear} para limpar`
        : "";
      const owned = Object.entries(farm?.inventory ?? {}).filter(
        ([, qty]) => qty > 0,
      );
      const products = Object.entries(farm?.products ?? {});
      const placed = new Map<string, number>();
      for (const object of farm?.objects ?? []) {
        if (!object.id.startsWith("base-"))
          placed.set(
            object.kind,
            (placed.get(object.kind) ?? 0) + object.quantity,
          );
      }
      drawHistory(farm?.levelPrizes ?? []);
      const key = JSON.stringify([
        owned,
        products,
        [...placed],
        level,
        items.size,
        pending,
        state.status,
        !!state.visiting,
      ]);
      if (key === inventoryKey) return;
      inventoryKey = key;
      const paid = new Set(farm?.levelPrizes?.map((p) => p.level));
      const next = rewards.find((r) => r.level > level && !paid.has(r.level));
      for (const n of paid) {
        const row = track.children[n - 1];
        if (row) requiredElement(row, "p").textContent = "Prêmio já recebido";
      }
      track
        .querySelector('[aria-current="step"]')
        ?.removeAttribute("aria-current");
      const current = track.children[level - 1];
      current?.setAttribute("aria-current", "step");
      current?.querySelector("strong")?.append(badge);
      for (const offer of track.querySelectorAll<HTMLElement>(".level-offer")) {
        markLocked(offer, Number(offer.closest("li")?.dataset.level) > level);
      }
      const preview = requiredElement(book, ".next-gift");
      preview.hidden = !next;
      if (next) {
        const heading = document.createElement("h3");
        heading.textContent = `Nível ${next.level} · +${greenNotes(next.greenCoins)} e 1 presente`;
        preview.replaceChildren(heading, odds(next));
      }
      const labels = new Map(
        farm?.objects.flatMap((o) =>
          o.production
            ? [[o.production.product, o.production.label] as const]
            : [],
        ),
      );
      const produce = requiredElement(book, ".products");
      produce.replaceChildren();
      for (const [product, count] of products) {
        const li = document.createElement("li");
        li.textContent = `${labels.get(product) ?? product} × ${count}`;
        produce.append(li);
      }
      if (!products.length) {
        const li = document.createElement("li");
        li.textContent = "Nenhum produto recolhido.";
        produce.append(li);
      }
      const list = requiredElement(book, ".inventory");
      list.replaceChildren();
      if (!owned.length) {
        const row = document.createElement("li");
        row.textContent = "Nenhum item guardado.";
        list.append(row);
      }
      for (const [id, qty] of owned) {
        const item = items.get(id);
        if (item) list.append(itemRow(item, qty, placed.get(id) ?? 0));
        else {
          const row = document.createElement("li");
          row.textContent = `${id} × ${qty}`;
          list.append(row);
        }
      }
    }
    refresh = update;
    update();
    try {
      const catalog = await shopCatalog();
      if (ticket !== serial || !book.isConnected) return;
      for (const item of catalog.items) items.set(item.id, item);
      rewards = catalog.rewards;
      drawPools(catalog.rewardTiers);
      drawLevels();
      for (const item of catalog.starterItems ?? []) items.set(item.id, item);
      update();
      if (!plan.hidden) scrollToLevel();
    } catch {
      if (!book.isConnected) return;
      status.textContent = "Não foi possível carregar os preços.";
      retryButton(status, openNotebook);
    }
  }
  function retryButton(parent: HTMLElement, run: () => unknown) {
    const retry = document.createElement("button");
    retry.className = "button";
    retry.textContent = "Tentar novamente";
    retry.onclick = run;
    parent.append(retry);
  }
  return { openShop, openNotebook, openPacks, update: () => refresh?.() };
}
