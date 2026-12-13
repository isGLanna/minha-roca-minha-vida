import { api } from "@platform/api/index.js";
import { requiredElement } from "@platform/components/index.js";
import type { Farm, GameState } from "../../entities/model.ts";
import { drawAvatar } from "../../rendering/characters/avatar.js";
import type { gamePanels } from "../components/panels.ts";

type Friend = Pick<NonNullable<GameState["user"]>, "id" | "name"> & {
  avatar?: Farm["avatar"];
  level?: number;
  nextGiftAt?: string;
};
interface Friends {
  gift?: string;
  delivery?: "sent" | "failed" | "disabled";
  friends: Friend[];
  incoming: Friend[];
  outgoing: Friend[];
}
interface Actions {
  enter(): void;
  visit(friend: Friend): void;
  home(): void;
}
type Command =
  | { action: "invite"; email: string }
  | { action: "accept" | "decline" | "gift"; userId: string };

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
    </div>
    <div class="friend-rail">
      <button type="button" class="friend-scroll" aria-label="Amigos anteriores" disabled>‹</button>
      <ul class="friend-lists" aria-label="Amigos e convites"></ul>
      <button type="button" class="friend-scroll" aria-label="Próximos amigos" disabled>›</button>
    </div>
  </div>`;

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
    if (!lists.childElementCount) {
      const tip = document.createElement("li");
      tip.className = "friend-empty";
      tip.textContent =
        "Convide alguém para visitar sua fazenda. Ajude na colheita e ganhe o mesmo XP que seu amigo!";
      lists.append(tip);
    }
    updateGifts();
    lists.scrollLeft = offset;
    syncRail();
    if (focusKey) {
      const focus = Array.from(lists.querySelectorAll("button")).find(
        (button) => button.dataset.focusKey === focusKey,
      );
      (focus ?? requiredElement(form, "input")).focus({ preventScroll: true });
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
