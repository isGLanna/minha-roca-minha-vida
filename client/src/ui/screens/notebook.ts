import { api } from "@platform/api/index";
import { requiredElement } from "@platform/components/index";
import {
  type Catalog,
  type FarmCommand,
  fertilizerDoses,
  type GameState,
  greenNotes,
  type Item,
  type LevelPrize,
  levelOf,
  percent,
  progressOf,
  tierNames,
  walletName,
} from "../../entities/model.ts";
import { stage } from "../../systems/farming/crops.ts";
import { shopCatalog, shopCategory } from "../../systems/inventory/catalog.ts";
import { drawItem, visibleItems } from "../components/item-art.ts";
import { displayOffer, machineStats } from "../components/offer.ts";
import type { gamePanels } from "../components/panels.ts";
import { currencyIcon, noteStack } from "../hud/currency.ts";
import { markLocked } from "../hud/hud.ts";
import { filterMarket, market } from "./market.ts";

interface Actions {
  account: () => void;
  enter: () => void;
  send: (cmd: FarmCommand) => Promise<unknown>;
}

const brl = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});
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
  values[0].textContent = state.farm?.coins.toLocaleString("pt-BR") ?? "—";
  values[1].textContent = state.farm?.greenCoins.toLocaleString("pt-BR") ?? "—";
}
export function fieldDesk(
  state: GameState,
  actions: Actions,
  panels: ReturnType<typeof gamePanels>,
  placePath: (price: number) => void,
  pickSeed: (id: string) => void,
  pickMachine: (id: string) => void,
  pickFertilizer: () => void,
  pickAnimal: (item: Item, stored: boolean) => void,
) {
  const openPanel = panels.open;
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
      const render = visibleItems(panels.signal);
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
          const display = displayOffer(card, item, render);
          const buy = requiredElement(card, "button");
          buy.dataset.buy = item.id;
          buy.dataset.currency = item.currency;
          let pending = false;
          const fuel = item.coinPrice
            ? fuelButtons(card, buy, item.coinPrice, item.price)
            : null;
          const update = () => {
            const currency = item.currency,
              price = item.price;
            if (fuel) {
              const locked = levelOf(state.farm?.xp ?? 0) < item.level;
              display(
                locked,
                "",
                locked
                  ? "Bloqueado"
                  : `Estoque: ${state.farm?.inventory.gasolina ?? 0}`,
              );
              fuel.update(locked, pending, state);
              return;
            }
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
                : `${verb} ${pack ? "sementes de " : ""}${item.name} · ${price} ${walletName(currency)}${looseSeed ? " por plantio" : ""} · Nível ${item.level}`,
            );
            const insufficient =
              !usable && (state.farm?.[currency] ?? 0) < price;
            const notes = [];
            if (owned && !machine)
              notes.push(
                locked
                  ? "Presente disponível no caderno"
                  : `${owned} no inventário`,
              );
            if (looseSeed && usable) notes.push("sem cobrança");
            const lowBalance = Boolean(!locked && insufficient && state.user);
            card.classList.toggle("insufficient", lowBalance);
            if (lowBalance) {
              const missing = price - (state.farm?.[currency] ?? 0);
              const amount =
                currency === "greenCoins"
                  ? greenNotes(missing)
                  : `${missing.toLocaleString("pt-BR")} ${missing === 1 ? "moeda" : "moedas"} de ouro`;
              const shortage = `${missing === 1 ? "Falta" : "Faltam"} ${amount}`;
              if (!machine) notes.push(shortage);
              buy.setAttribute(
                "aria-label",
                `${buy.getAttribute("aria-label")} · ${machine ? "Saldo insuficiente" : shortage}`,
              );
            }
            display(
              locked,
              locked
                ? "Bloqueado"
                : lowBalance && machine
                  ? "Saldo insuficiente"
                  : verb,
              notes.join(" · "),
            );
            buy.disabled =
              pending ||
              locked ||
              Boolean(
                state.user && (state.status !== "Sincronizado" || insufficient),
              );
          };
          if (fuel) {
            for (const option of fuel.options)
              option.button.onclick = () => purchase(option);
          } else buy.onclick = () => purchase();
          async function purchase(payment?: {
            currency: Item["currency"];
            price: number;
          }) {
            if (pending) return;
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
            if (item.category === "animais") {
              pickAnimal(item, false);
              return;
            }
            if (item.id === "caminho") {
              placePath(item.price);
              return;
            }
            pending = true;
            update();
            try {
              await actions.send({
                type: "buy",
                item: item.id,
                ...(payment
                  ? { currency: payment.currency, expectedPrice: payment.price }
                  : {}),
              });
              message.textContent = payment
                ? `1 galão comprado por ${payment.currency === "coins" ? payment.price + " moedas" : greenNotes(payment.price)}.`
                : pack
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
          }
          listing.append(card);
          update();
          return {
            id: item.id,
            name: item.name,
            level: item.level,
            category: shopCategory(item),
            card,
            update,
          };
        });
      const updateLevel = filterMarket(
        body,
        cards,
        initialCategory,
        levelOf(state.farm?.xp ?? 0),
        panels.signal,
      );
      let previousFarm = state.farm;
      let previousStatus = state.status;
      refresh = () => {
        if (
          !listing.isConnected ||
          (previousFarm === state.farm && previousStatus === state.status)
        )
          return;
        previousFarm = state.farm;
        previousStatus = state.status;
        balanceRow(wallet, state);
        for (const c of cards) c.update();
        updateLevel(levelOf(state.farm?.xp ?? 0));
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
      const result = await api("green-coins");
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
  async function openNotebook(start: "book" | "inventory" | "gifts" = "book") {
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
    const render = visibleItems(panels.signal);
    const plan = requiredElement(body, "#book-levels");
    const historyPanel = requiredElement<HTMLElement>(body, "#book-history");
    let tiers: Catalog["rewardTiers"] = [];
    function showTab() {
      if (!rewards.length) return;
      if (!plan.hidden && !track.childElementCount) {
        drawLevels();
        inventoryKey = "";
      }
      if (!historyPanel.hidden && !pools.childElementCount) drawPools(tiers);
      update();
    }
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
        showTab();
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
            render(requiredElement(card, "canvas"), offer);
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
      requiredElement(row, "b").textContent =
        item.id === "adubo"
          ? `Adubo · ${fertilizerDoses(state.farm?.inventory)} doses (${qty} sacos fechados)`
          : `${item.name} × ${qty}`;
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
        note.textContent = "1 dose por canteiro antes do plantio";
        add("useFertilizer", "Adubar", pickFertilizer);
        if (!stored) return row;
      } else if (item.id !== "gasolina" && stored > 0) {
        add("place", "Colocar", () =>
          item.category === "animais"
            ? pickAnimal(item, true)
            : changeInventory("place", item),
        );
      }
      if (item.inventoryOnly) {
        const deadlines = (state.farm?.youngAnimals ?? [])
          .filter((a) => a.kind === item.id)
          .map((a) => Date.parse(a.growAt));
        const next = Math.min(...deadlines);
        note.textContent +=
          " · " +
          (Number.isFinite(next)
            ? "Cresce até " +
              new Date(next).toLocaleString("pt-BR", {
                day: "2-digit",
                month: "2-digit",
                hour: "2-digit",
                minute: "2-digit",
              })
            : item.description);
        return row;
      }
      if (!item.sellPrice) {
        note.textContent = "Peça inicial · sem revenda";
        return row;
      }
      if (!stored) {
        const last = state.farm?.objects.findLast(
          (o) => o.kind === item.id && !o.id.startsWith("base-"),
        );
        if (!last || last.residents?.length) {
          note.textContent = last
            ? "Retire os animais antes de vender."
            : "Retire do alojamento antes de vender.";
          return row;
        }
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
      const onFarm =
        farm?.objects.flatMap((o) => [o, ...(o.residents ?? [])]) ?? [];
      for (const object of onFarm) {
        if (!object.id.startsWith("base-"))
          placed.set(
            object.kind,
            (placed.get(object.kind) ?? 0) + object.quantity,
          );
      }
      if (!historyPanel.hidden) drawHistory(farm?.levelPrizes ?? []);
      const key = JSON.stringify([
        owned,
        farm?.youngAnimals,
        products,
        [...placed],
        farm?.objects
          .filter((o) => o.residents?.length)
          .map((o) => [o.id, o.residents?.map((a) => a.id)]),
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
        onFarm.flatMap((o) =>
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
        if (id === "adubo-dose") {
          if (!farm?.inventory.adubo) {
            const bag = items.get("adubo");
            if (bag) list.append(itemRow(bag, 0, 0));
          }
          continue;
        }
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
    if (start === "inventory") {
      const inventory = requiredElement<HTMLElement>(book, ".book-items");
      book.prepend(inventory);
      const heading = requiredElement<HTMLElement>(inventory, "h3");
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    } else if (start === "gifts") {
      const gifts = requiredElement<HTMLButtonElement>(body, "#tab-history");
      gifts.click();
      gifts.focus({ preventScroll: true });
    }
    update();
    try {
      const catalog = await shopCatalog();
      if (ticket !== serial || !book.isConnected) return;
      for (const item of catalog.items) items.set(item.id, item);
      rewards = catalog.rewards;
      tiers = catalog.rewardTiers;
      for (const item of catalog.youngItems ?? []) items.set(item.id, item);
      for (const item of catalog.starterItems ?? []) items.set(item.id, item);
      showTab();
      if (!plan.hidden) scrollToLevel();
    } catch {
      if (!book.isConnected) return;
      const error = historyPanel.hidden ? status : historyPanel;
      const warning = document.createElement("p");
      warning.setAttribute("role", "alert");
      warning.textContent = "Não foi possível carregar o caderno.";
      error.append(warning);
      retryButton(error, () => openNotebook(start));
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

function fuelButtons(
  card: HTMLElement,
  original: HTMLButtonElement,
  coins: number,
  notes: number,
) {
  card.classList.add("fuel-card");
  const group = document.createElement("div");
  group.className = "fuel-payment";
  group.setAttribute("role", "group");
  group.setAttribute("aria-label", "Pagamento da gasolina");
  requiredElement(card, ".offer-price").replaceWith(group);
  requiredElement(card, ".offer-stats").textContent = "Comprar 1 galão";
  original.remove();
  const notesButton = document.createElement("button");
  notesButton.dataset.buy = "gasolina";
  const options = [
    {
      button: document.createElement("button"),
      currency: "coins",
      price: coins,
      label: coins.toLocaleString("pt-BR") + " moedas",
    },
    {
      button: notesButton,
      currency: "greenCoins",
      price: notes,
      label: greenNotes(notes),
    },
  ] as const;
  for (const { button, currency, label } of options) {
    button.type = "button";
    button.dataset.currency = currency;
    button.dataset.fuel = currency;
    button.className =
      button === notesButton ? "fuel-option price" : "fuel-option";
    button.innerHTML = currencyIcon(currency) + label;
    group.append(button);
  }
  return {
    options,
    update(locked: boolean, pending: boolean, state: GameState) {
      for (const { button, currency, label, price } of options) {
        const short = Boolean(
          state.user && (state.farm?.[currency] ?? 0) < price,
        );
        button.disabled =
          locked ||
          pending ||
          short ||
          Boolean(state.user && state.status !== "Sincronizado");
        button.setAttribute(
          "aria-label",
          `Comprar 1 galão por ${label}${short ? " · saldo insuficiente" : ""}`,
        );
      }
    },
  };
}
