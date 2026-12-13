import type { Farm, GameState } from "../../entities/model.ts";
import { levelOf } from "../../entities/model.ts";
import { botany } from "../../rendering/environment/botany.ts";
import { stage } from "../../systems/farming/crops.ts";

const portrait = new URL(
  "../../../../assets/characters/grandmother.webp",
  import.meta.url,
).href;
const image = `<img alt="" width="86" height="86" src="${portrait}">`;
const stamps = Object.values(botany);
const pause = 72 * 60 * 60 * 1000;

// Cada bilhete é uma lembrança que só se abre a pedido do jogador.
interface Memory {
  steps: string[];
  read: number;
  last: number;
  muted: boolean;
}
export const letters: [number, string][] = [
  [2, "No fundo da lata de café, achei um saquinho azul."],
  [4, "Tem doze grãos de milho dentro. E uma data."],
  [7, "Foi o ano em que o rio levou a ponte."],
  [10, "A chuva entrou no paiol. Perdi a semente toda."],
  [14, "Naquela manhã, ouvi um assobio do outro lado."],
  [19, "Era a Nair. Trazia uma lata na cabeça."],
  [25, "Cruzou de canoa. O milho chegou sequinho."],
  [32, "Perguntei quanto devia. Ela pediu uma espiga."],
  [40, "Guardei a mais bonita. Nair nem quis."],
  [49, "“É pra próxima casa que precisar”, ela disse."],
  [59, "De casa em casa, esse milho rodou o vale."],
  [70, "Ontem, a neta da Nair bateu aqui no portão."],
  [82, "Quer começar uma horta. Trouxe uma lata vazia."],
  [93, "Pus onze grãos na lata. Sobrou um pra você."],
  [100, "Quando der espiga, meu bem, você escolhe a próxima casa."],
];

export function nextLetter(
  memory: Pick<Memory, "read" | "last">,
  level: number,
  now: number,
) {
  const next = letters[memory.read];
  if (!next || level < next[0] || (memory.read && now < memory.last + pause))
    return null;
  return next[1];
}

const lessons = {
  harvest: "Pra colher, clique com o direito ou segure o toque.",
  till: "Pegue a pá e are a terra rachada.",
  clear: "Use a pá pra tirar a planta seca.",
  plant: "Escolha a semente em Plantar. Toque na terra arada.",
  wait: "Agora é dar tempo ao tempo. A planta vai crescer.",
  done: "É isso, meu bem! Vou deixar bilhetes no Guia.",
};

function lesson(steps: string[], plots: Farm["plots"], now: number) {
  const phases = new Set(plots.map((p) => stage(p, now)));
  if (steps.length === 3) return "done";
  if (!steps.includes("harvest") && phases.has("ready")) return "harvest";
  if (!steps.includes("till") && phases.has("depleted")) return "till";
  if (!steps.includes("plant") && phases.has("empty")) return "plant";
  if (phases.has("rotten")) return "clear";
  if (phases.has("depleted")) return "till";
  if (phases.has("ready")) return "harvest";
  return "wait";
}

export function grandmother(board: HTMLElement, state: GameState) {
  const card = document.createElement("aside");
  card.className = "zefa";
  card.hidden = true;
  card.setAttribute("aria-label", "Conselho da Vó Jandira");
  card.innerHTML = `${image}<div><strong>Vó Jandira</strong><p aria-live="polite"></p></div>
    <button type="button" aria-label="Dispensar dicas da Vó Jandira">×</button>`;
  board.append(card);
  const text = card.querySelector("p");
  const button = board.querySelector("#guide");
  const dismiss = card.querySelector("button");
  if (!text || !button || !dismiss)
    throw new Error("Controles do guia ausentes.");
  let owner: string | undefined, memory: Memory;
  // Preserve os bilhetes já lidos e as preferências gravadas antes da troca de nome.
  const key = () => `terreiro.zefa.1.${owner}`;
  const save = () => {
    try {
      localStorage.setItem(key(), JSON.stringify(memory));
    } catch {
      /* A conversa continua nesta sessão. */
    }
  };
  const now = () => Date.now() + state.offset;
  function load() {
    const id = state.user?.id ?? "visita";
    const previous = owner === id ? memory : undefined;
    owner = id;
    memory = previous ?? {
      steps: [],
      muted: Boolean(state.farm?.xp),
      read: 0,
      last: 0,
    };
    try {
      const data: unknown = JSON.parse(localStorage.getItem(key()) ?? "null");
      if (
        data &&
        typeof data === "object" &&
        "steps" in data &&
        Array.isArray(data.steps)
      ) {
        const steps: unknown[] = data.steps;
        memory.steps = ["harvest", "till", "plant"].filter((s) =>
          steps.includes(s),
        );
        memory.muted = "muted" in data && data.muted === true;
        if (
          "read" in data &&
          typeof data.read === "number" &&
          Number.isInteger(data.read) &&
          data.read >= 0 &&
          data.read <= letters.length &&
          "last" in data &&
          typeof data.last === "number" &&
          Number.isFinite(data.last)
        ) {
          memory.read = data.read;
          memory.last = data.last;
        }
      }
    } catch {
      /* Um registro inválido não impede o jogo. */
    }
  }
  function sync(event: StorageEvent) {
    if (owner && event.key === key() && state.farm && !state.visiting) {
      load();
      update();
    }
  }
  window.addEventListener("storage", sync);
  const update = () => {
    if (!state.farm || state.visiting) {
      card.hidden = true;
      button.classList.remove("has-letter");

      button.removeAttribute("aria-description");
      return;
    }
    if (owner !== (state.user?.id ?? "visita")) load();
    const next = nextLetter(memory, levelOf(state.farm.xp), now());
    button.classList.toggle("has-letter", !!state.user && !!next);

    if (next)
      button.setAttribute("aria-description", "Novo bilhete da Vó Jandira");
    else button.removeAttribute("aria-description");
    card.hidden = memory.muted;
    if (card.hidden) return;
    const step = lesson(memory.steps, state.farm.plots, now());
    const welcome = "Agora é você que vai tocar a vida na roça.";
    const hint = !state.user
      ? `${welcome} Entre pra começar.`
      : (memory.steps.length ? "" : `${welcome} `) + lessons[step];
    if (text.textContent !== hint) text.textContent = hint;
    card.dataset.step = step;
  };
  dismiss.onclick = () => {
    memory.muted = true;
    save();
    update();
  };
  function action(kind: string) {
    if (
      !state.user ||
      state.user.id !== owner ||
      state.visiting ||
      memory.muted
    )
      return;
    if (
      !["harvest", "till", "plant"].includes(kind) ||
      memory.steps.includes(kind)
    )
      return;
    memory.steps.push(kind);
    save();
    update();
  }
  function guide(body: HTMLElement, close: () => void) {
    const intro = document.createElement("section");
    intro.className = "zefa-guide";
    intro.innerHTML = `<div>${image}<div><h3>Vó Jandira</h3><p>Agora é você que vai tocar a vida na roça.</p></div></div>
      <ol><li>Colha com o botão direito ou segure o toque.</li>
      <li>Use a pá na terra rachada.</li><li>Abra Plantar e escolha uma semente.</li>
      <li>Toque na terra arada. Prontinho!</li></ol>`;
    body.prepend(intro);
    if (!state.farm || state.visiting || !memory) return;
    const replay = document.createElement("button");
    replay.type = "button";
    replay.className = "button";
    replay.textContent =
      memory.muted || memory.steps.length === 3
        ? "Rever dicas no campo"
        : "Dispensar dicas no campo";
    replay.onclick = () => {
      memory.muted = !(memory.muted || memory.steps.length === 3);
      if (!memory.muted) memory.steps = [];
      save();
      update();
      close();
    };
    intro.append(replay);
    if (!state.user) return;
    const box = document.createElement("details");
    box.className = "letters";
    intro.append(box);
    function show() {
      if (!state.farm) return;
      const next = nextLetter(memory, levelOf(state.farm.xp), now());
      const summary = document.createElement("summary");
      summary.textContent =
        "O saquinho azul" +
        (next ? " · Novo bilhete" : ` · ${memory.read}/${letters.length}`);
      box.replaceChildren(summary);
      if (next) {
        const open = document.createElement("button");
        open.type = "button";
        open.className = "button primary";
        open.textContent = "Ler bilhete da vó";
        open.onclick = () => {
          load();
          if (
            state.farm &&
            next === nextLetter(memory, levelOf(state.farm.xp), now())
          ) {
            memory.read++;
            memory.last = now();
            save();
          }
          update();
          show();
          box.querySelector("summary")?.focus({ preventScroll: true });
        };
        box.append(open);
      } else if (!memory.read) {
        box.append("O primeiro bilhete chega no nível 2.");
      } else if (memory.read < letters.length) {
        box.append("A vó escreve de vez em quando. Pode ir cuidando da roça.");
      }
      const list = document.createElement("ol");
      list.reversed = true;
      for (const [, line] of letters.slice(0, memory.read).reverse()) {
        const note = document.createElement("li");
        const stamp = document.createElement("canvas");
        stamp.width = stamp.height = 100;
        stamp.setAttribute("aria-hidden", "true");
        const ctx = stamp.getContext("2d");
        if (ctx)
          stamps[(memory.read - 1 - list.childElementCount) % stamps.length](
            ctx,
          );
        note.append(stamp, line);
        list.append(note);
      }
      if (memory.read) box.append(list);
    }
    show();
  }
  return {
    update,
    guide,
    action,
    close: () => window.removeEventListener("storage", sync),
  };
}
