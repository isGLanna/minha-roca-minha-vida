import { api } from "@platform/api/index";
import { requiredElement } from "@platform/components/index";
import type { GameState } from "../../entities/model.ts";
import type { Command, Friend, Friends } from "../../network/contracts";
import { drawAvatar } from "../../rendering/characters/avatar.ts";
import type { gamePanels } from "../components/panels.ts";
import "./friends.css";

interface Actions {
  enter(): void;
  visit(friend: Friend): void;
  home(): void;
}
const plank = `
  <div class="friend-plank">
    <div class="friend-start">
    <strong class="friend-title">Amigos</strong>
    <form class="friend-invite">
      <label id="friend-email-label" for="friend-email">Convide por e-mail</label>
      <input id="friend-email" type="email" placeholder="E-mail do amigo" autocomplete="off" required>
      <button type="submit" class="button primary">Convidar</button>
    </form>
    <p role="status" class="friend-feedback"></p>
    <input hidden class="friend-search" type="search" aria-label="Buscar amigos e convites por nome" placeholder="Buscar por nome" autocomplete="off">
    <span class="friend-match-count" role="status"></span>
    </div>
    <div class="friend-rail">
      <button type="button" class="friend-scroll" aria-label="Amigos anteriores" disabled>‹</button>
      <ul class="friend-lists" tabindex="0" aria-label="Amigos e convites" aria-keyshortcuts="ArrowLeft ArrowRight Home End"></ul>
      <button type="button" class="friend-scroll" aria-label="Próximos amigos" disabled>›</button>
    </div>
  </div>`;

function searchName(value: string) {
  return value.trim().normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

function navigateCards(event: KeyboardEvent, lists: HTMLElement) {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
  const cards = Array.from(
    lists.querySelectorAll<HTMLElement>("li[data-name]:not([hidden])"),
  );
  if (!cards.length) return;
  event.preventDefault();
  event.stopPropagation();
  const current = cards.findIndex((card) =>
    card.contains(document.activeElement),
  );
  const first =
    event.key === "Home" || (current < 0 && event.key === "ArrowRight");
  const last =
    event.key === "End" || (current < 0 && event.key === "ArrowLeft");
  const index = first
    ? 0
    : last
      ? cards.length - 1
      : current + (event.key === "ArrowRight" ? 1 : -1);
  const card = cards[index];
  if (!card) return;
  const target =
    card.querySelector<HTMLButtonElement>("button:enabled") ?? card;
  target.focus({ preventScroll: true });
  card.scrollIntoView({
    block: "nearest",
    inline: "nearest",
    behavior: "instant",
  });
}

export function mountFriends(
  board: HTMLElement,
  state: Pick<GameState, "user" | "offset"> & { visiting: Friend | null },
  panels: ReturnType<typeof gamePanels>,
  actions: Actions,
) {
  const trigger = requiredElement<HTMLButtonElement>(board, "#friends");
  const badge = requiredElement(trigger, ".friend-count");
  const home = requiredElement<HTMLButtonElement>(board, "#return-home");
  const visitName = requiredElement(board, "#visit-name");
  const character = requiredElement<HTMLButtonElement>(board, "#character");
  let userId: string | undefined;
  let data: Friends | null = null;
  let revision = 0;
  let sending = false;
  let pendingRefresh = false;
  let feedback = "";
  const rendered = new WeakMap<HTMLElement, string>();

  function syncRail() {
    const lists = board.querySelector<HTMLElement>(".friend-lists");
    if (!lists) return;
    const arrows = board.querySelectorAll<HTMLButtonElement>(".friend-scroll");
    arrows[0].disabled = lists.scrollLeft < 1;
    arrows[1].disabled =
      lists.scrollLeft + lists.clientWidth >= lists.scrollWidth - 1;
  }

  function filterCards(panel: HTMLElement, lists: HTMLElement, offset = 0) {
    const search = requiredElement<HTMLInputElement>(panel, ".friend-search");
    const query = searchName(search.value);
    const cards = lists.querySelectorAll<HTMLElement>("li[data-name]");
    search.hidden = cards.length < 2 && !search.value;
    // A tábua abre de baixo para cima. Evite deslocar a busca enquanto se digita.
    if (!query) lists.style.minHeight = "";
    else if (!lists.style.minHeight)
      lists.style.minHeight = `${lists.offsetHeight}px`;
    let matches = 0;
    for (const card of cards) {
      card.hidden = !card.dataset.name?.includes(query);
      if (!card.hidden) matches++;
    }
    const tip = requiredElement(lists, ".friend-empty");
    tip.hidden = matches > 0;
    tip.textContent = query
      ? "Nenhum nome encontrado. Tente outra busca."
      : "Convide alguém para visitar sua fazenda. Ajude na colheita e ganhe o mesmo XP que seu amigo!";
    const count = requiredElement(panel, ".friend-match-count");
    count.textContent = !query
      ? ""
      : matches === 0
        ? tip.textContent
        : matches === 1
          ? "1 resultado"
          : `${matches} resultados`;
    lists.scrollLeft = offset;
    syncRail();
  }

  function render(message = feedback, retry = false) {
    const count = data?.incoming.length ?? 0;
    badge.hidden = !count;
    badge.textContent = String(count);
    trigger.setAttribute(
      "aria-description",
      count ? `Convites recebidos: ${count}` : "Visitar e convidar amigos",
    );
    const panel = board.querySelector<HTMLElement>(".friend-plank");
    if (!panel) return;
    const lists = requiredElement(panel, ".friend-lists");
    const status = requiredElement(panel, ".friend-feedback");
    status.textContent = message || (data ? "" : "Carregando amigos…");
    if (retry) {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = "Tentar novamente";
      button.onclick = () => {
        button.disabled = true;
        void refresh();
      };
      status.append(" ", button);
    }
    const form = requiredElement(panel, "form");
    requiredElement(form, "button").disabled = sending;
    requiredElement(form, "input").readOnly = sending;
    // A atualização ao abrir a tábua pode devolver a mesma lista em cache.
    // Preserve os cartões, o foco e a rolagem que já estiver em andamento.
    const key = JSON.stringify([data, state.visiting?.id, sending]);
    if (rendered.get(lists) === key) return;
    rendered.set(lists, key);
    const active = document.activeElement;
    const focusKey =
      active instanceof HTMLElement && lists.contains(active)
        ? active.dataset.focusKey
        : undefined;
    const offset = lists.scrollLeft;
    lists.replaceChildren();
    if (!data) return;
    requiredElement(panel, ".friend-title").textContent =
      `Amigos (${data.friends.length})`;
    for (const kind of ["incoming", "friends", "outgoing"] as const) {
      for (const person of data[kind]) {
        const row = document.createElement("li");
        row.dataset.name = searchName(person.name);
        row.dataset.focusKey = `person-${person.id}`;
        row.tabIndex = -1;
        row.className = kind === "friends" ? "friend-card" : "friend-request";
        if (kind === "friends") {
          const portrait = document.createElement("canvas");
          portrait.width = portrait.height = 112;
          portrait.setAttribute("aria-hidden", "true");
          drawAvatar(portrait, person.avatar);
          const level = document.createElement("small");
          level.className = "friend-level";
          level.textContent = `Nível ${person.level ?? 1}`;
          row.append(portrait, level);
        } else {
          const caption = document.createElement("small");
          caption.textContent =
            kind === "incoming" ? "Convite recebido" : "Convite enviado";
          row.append(caption);
        }
        const name = document.createElement("b");
        name.textContent = person.name;
        name.title = person.name;
        row.append(name);
        const option = (label: string, click: () => void) => {
          const button = document.createElement("button");
          button.type = "button";
          button.className = label === "Recusar" ? "button" : "button primary";
          button.textContent = label;
          button.dataset.focusKey = `${label}-${person.id}`;
          button.setAttribute("aria-label", `${label} · ${person.name}`);
          button.onclick = click;
          button.disabled = sending;
          row.append(button);
          return button;
        };
        if (kind === "incoming") {
          option("Aceitar", () =>
            send({ action: "accept", userId: person.id }),
          );
          option("Recusar", () =>
            send({ action: "decline", userId: person.id }),
          );
        } else if (kind === "friends" && person.id !== state.visiting?.id) {
          option("Visitar", () => {
            panels.close();
            actions.visit(person);
          });
        } else {
          const note = document.createElement("small");
          note.textContent = kind === "friends" ? "Em visita" : "Pendente";
          row.append(note);
        }
        if (kind === "friends") {
          const button = option("Presentear", () =>
            send({ action: "gift", userId: person.id }),
          );
          button.dataset.giftAt = person.nextGiftAt ?? "";
          button.setAttribute(
            "aria-description",
            "Enviar uma semente surpresa grátis a cada 24 horas",
          );
        }
        lists.append(row);
      }
    }
    const tip = document.createElement("li");
    tip.className = "friend-empty";
    lists.append(tip);
    updateGifts();
    filterCards(panel, lists, offset);
    if (focusKey) {
      const focus = Array.from(
        lists.querySelectorAll<HTMLElement>("[data-focus-key]"),
      ).find((element) => element.dataset.focusKey === focusKey);
      const card = focus?.closest<HTMLElement>("li:not([hidden])");
      const target =
        card && focus
          ? focus.matches(":disabled")
            ? card
            : focus
          : (panel.querySelector<HTMLElement>(".friend-search:not([hidden])") ??
            lists);
      target.focus({ preventScroll: true });
    }
  }

  async function refresh() {
    if (!userId) return;
    if (sending) {
      pendingRefresh = true;
      return;
    }
    const current = ++revision;
    try {
      const list = await api("friends");
      if (current !== revision) return;
      data = list;
      render();
    } catch {
      if (current === revision) render("Não foi possível atualizar.", true);
    }
  }

  async function send(command: Command) {
    if (sending || !userId) return;
    sending = true;
    const current = ++revision;
    const form = board.querySelector<HTMLFormElement>(".friend-invite");
    if (form) {
      requiredElement(form, "input").readOnly = true;
      const active = document.activeElement;
      // O navegador descarta o foco ao desativar o botão durante o envio.
      if (active instanceof HTMLButtonElement && form.contains(active))
        requiredElement(form, "input").focus({ preventScroll: true });
      if (
        active instanceof HTMLButtonElement &&
        active.hasAttribute("data-gift-at")
      )
        active
          .closest<HTMLElement>(".friend-card")
          ?.focus({ preventScroll: true });
      requiredElement(form, "button").disabled = true;
      const panel = requiredElement(board, ".friend-plank");
      requiredElement(panel, ".friend-feedback").textContent = "Salvando…";
    }
    try {
      const list = await api("friends", command);
      if (current !== revision) return;
      data = list;
      if (command.action === "invite") form?.reset();
      feedback = {
        gift: `Presente enviado! ${list.gift} × 1`,
        accept: "Convite aceito!",
        decline: "Convite recusado.",
        invite:
          list.delivery === "sent"
            ? "Convite enviado no jogo e por e-mail!"
            : list.delivery === "failed"
              ? "Convite salvo no jogo. Falha no envio do e-mail."
              : "Convite salvo no jogo. E-mail não configurado.",
      }[command.action];
    } catch (error) {
      if (current !== revision) return;
      feedback = error instanceof Error ? error.message : "Tente novamente.";
    }
    sending = false;
    render();
    if (pendingRefresh) {
      pendingRefresh = false;
      void refresh();
    }
  }

  trigger.onclick = () => {
    if (!state.user) {
      panels.close();
      actions.enter();
      return;
    }
    if (board.querySelector(".friend-plank")) {
      panels.close();
      return;
    }
    feedback = "";
    const panel = panels.open("friends", "Amigos", plank);
    const form = requiredElement(panel, "form");
    const lists = requiredElement<HTMLElement>(panel, ".friend-lists");
    const search = requiredElement<HTMLInputElement>(panel, ".friend-search");
    search.oninput = () => filterCards(panel, lists);
    lists.onkeydown = (event) => navigateCards(event, lists);
    lists.onscroll = syncRail;
    panel
      .querySelectorAll<HTMLButtonElement>(".friend-scroll")
      .forEach((button, i) => {
        button.onclick = () =>
          lists.scrollBy({
            left: (i ? 1 : -1) * Math.max(118, lists.clientWidth - 50),
            behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
              ? "instant"
              : "smooth",
          });
      });
    form.onsubmit = (event) => {
      event.preventDefault();
      void send({
        action: "invite",
        email: requiredElement(form, "input").value.trim(),
      });
    };
    render();
    void refresh();
  };
  home.onclick = () => {
    panels.close();
    actions.home();
  };

  function updateGifts() {
    for (const button of board.querySelectorAll<HTMLButtonElement>(
      "[data-gift-at]",
    )) {
      const left =
        Date.parse(button.dataset.giftAt ?? "") - (Date.now() + state.offset);
      const minutes = Math.ceil(left / 60000);
      const label =
        left > 0
          ? `Em ${Math.floor(minutes / 60)}h ${minutes % 60}m`
          : "Presentear";
      button.disabled = sending || left > 0;
      if (button.textContent !== label) {
        button.textContent = label;
        button.setAttribute(
          "aria-label",
          `${label} · ${button.closest("li")?.querySelector("b")?.textContent}`,
        );
      }
    }
  }
  function update() {
    updateGifts();
    character.disabled = !!state.visiting;
    const title = state.visiting ? `Fazenda de ${state.visiting.name}` : "";
    if (visitName.textContent !== title) {
      visitName.textContent = title;
    }
    if (userId === state.user?.id) return;
    revision++;
    sending = pendingRefresh = false;
    userId = state.user?.id;
    data = null;
    if (board.querySelector(".friend-plank")) panels.close();
    render();
    void refresh();
  }
  window.addEventListener("resize", syncRail);
  function close() {
    window.removeEventListener("resize", syncRail);
    revision++;
    userId = undefined;
    trigger.onclick = home.onclick = null;
  }
  update();
  return { update, refresh, close };
}
