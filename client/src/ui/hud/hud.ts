import { progressOf } from "../../entities/model.ts";
import { currencyIcon } from "./currency.ts";
import { pictograms } from "./icons.ts";
import "./hud.css";

type Pictogram = keyof typeof pictograms;
interface Control {
  id: string;
  label: string;
  caption?: string;
  face: Pictogram | (() => string);
  tone: "aqua" | "leaf" | "ruby" | "gold";
  style?: string;
  tool?: boolean;
}

function neighbors() {
  const farmer = (skin: string, shirt: string) => `
    <path fill="${shirt}" d="M2 37q0-11 14-11t14 11v2H2Z"/>
    <circle cx="16" cy="17" r="11" fill="${skin}"/>
    <path fill="#ffd660" d="M5 11 8 3q8-3 16 0l3 8q8 1 3 4H2q-5-3 3-4Z"/>
    <path stroke="#c64d32" d="M7 10h18"/>
    <path stroke-linecap="round" d="M12 19v1m8-1v1m-6 3q2 2 4 0"/>
  `;
  return `<svg class="hud-picture" viewBox="0 0 58 48" aria-hidden="true"
    stroke="#57341f" stroke-width="2.2" stroke-linejoin="round">
    <g transform="translate(25 1)">${farmer("#da915c", "#7bd354")}</g>
    <g transform="translate(1 5) scale(1.06)">${farmer("#ffca88", "#f2674e")}</g>
  </svg><span class="friend-count" hidden></span>`;
}

function control({
  id,
  label,
  caption,
  face,
  tone,
  style = "",
  tool,
}: Control) {
  const drawing = typeof face === "function" ? face() : pictograms[face];
  return `<button id="${id}" class="hud-control ${tone} ${style}" type="button"
    aria-label="${label}" ${tool ? 'aria-pressed="false"' : ""}>
    ${drawing}<span class="hud-caption${caption ? "" : " sr-only"}">${caption ?? label}</span>
  </button>`;
}

export const hudCredits =
  '<small class="hud-credits">Bases dos botões por <a href="https://kenney.nl/assets/ui-pack" target="_blank" rel="noopener noreferrer">Kenney</a> (CC0). Pictogramas desenhados para a fazenda.</small>';

export function showProgress(main: HTMLElement, totalXP?: number): void {
  const level = main.querySelector<HTMLElement>("#level");
  const fraction = main.querySelector<HTMLElement>("#xp-fraction");
  const bar = main.querySelector<HTMLProgressElement>("#xp-progress");
  if (!level || !fraction || !bar) return;
  const profile = level.closest("button");
  if (level.dataset.xp === String(totalXP)) return;
  level.dataset.xp = String(totalXP);
  if (totalXP === undefined) {
    level.textContent = "Carregando…";
    fraction.textContent = "";
    bar.removeAttribute("value");
    bar.removeAttribute("aria-valuetext");
    profile?.removeAttribute("aria-description");
    profile?.removeAttribute("title");
    delete fraction.dataset.compact;
    return;
  }
  const {
    level: current,
    max,
    earned,
    needed,
    remaining,
  } = progressOf(totalXP);
  const total = document.createElement("span");
  total.className = "sr-only";
  total.textContent = ` · ${totalXP} XP acumulados`;
  level.replaceChildren(`Nível ${current}`, total);
  fraction.textContent = max ? "Máximo" : `${earned}/${needed} XP`;
  // No celular, a porcentagem permanece abaixo de 100 até a troca de nível.
  fraction.dataset.compact = max
    ? "Máximo"
    : `${Math.floor((earned * 100) / needed)}%`;
  bar.max = needed;
  bar.value = earned;
  const progress = max
    ? "Nível máximo."
    : `${earned} de ${needed} XP neste nível.`;
  bar.setAttribute("aria-valuetext", `${progress} ${totalXP} XP no total.`);
  const next = max
    ? ""
    : ` Falta${remaining === 1 ? "" : "m"} ${remaining} XP para o nível ${current + 1}.`;
  const summary = `Nível ${current}. ${progress}${next} ${totalXP} XP acumulados.`;
  profile?.setAttribute("aria-description", summary);
  if (profile) profile.title = summary;
}

export function markLocked(card: HTMLElement, locked: boolean) {
  if (card.classList.contains("locked") === locked) return;
  card.classList.toggle("locked", locked);
  if (!locked) {
    card.querySelector(".item-lock")?.remove();
    return;
  }
  card.querySelector(".item-art")?.insertAdjacentHTML(
    "beforeend",
    `
    <span class="item-lock" aria-hidden="true">
      <svg viewBox="0 0 48 52" stroke="#392711" stroke-width="3.2" stroke-linejoin="round">
        <path fill="none" stroke-width="11" d="M12 24v-6a12 12 0 1 1 24 0v6"/>
        <path fill="none" stroke-width="5.5" stroke="#fffcde" d="M12 24v-6a12 12 0 1 1 24 0v6"/>
        <rect x="4" y="20" width="40" height="29" rx="6" fill="#ffb71f"/>
        <path fill="#ffe36c" stroke="none" d="M6 35v-9q0-4 5-4h26q5 0 5 4v3z"/>
        <path fill="#392711" stroke="none" d="M21 36a5 5 0 1 1 6 0l1 6h-8z"/>
      </svg>
    </span>`,
  );
}

export function buildHUD(main: HTMLElement): void {
  main.classList.add("game-page");
  main.innerHTML = `<section class="game-board" data-dialog-scope aria-label="Minha Roça, Minha Vida">
    <h1 class="sr-only">Minha Roça, Minha Vida</h1>
    <div class="scene"><canvas class="soil-canvas" aria-hidden="true"></canvas><canvas class="entity-canvas" aria-hidden="true"></canvas><div class="plot-buttons" role="group" aria-label="Terreno da fazenda"></div></div>
    <div class="game-hud">
      <div class="hud-profile">
        <button type="button" id="character" class="hud-person" aria-label="Personalizar personagem">
          <canvas class="person-art" width="96" height="96" aria-hidden="true"></canvas>
          <span class="hud-nameplate"><b id="land-name"></b><span class="hud-progress-line"><small id="level"></small><small id="xp-fraction"></small></span><progress id="xp-progress" aria-label="Progresso do nível"></progress></span>
        </button>
        <span class="connection" id="connection" role="status"></span>
      </div>
      <div class="hud-balances" role="group" aria-label="Carteira">
        <span class="hud-wallet common">${currencyIcon("coins")}<span class="sr-only">Moedas de ouro</span><b id="coins">—</b></span>
        <button class="hud-wallet green" id="wallet-green" type="button" aria-describedby="green-coins" aria-label="Notas verdes e pacotes">${currencyIcon("greenCoins")}<b id="green-coins">—</b></button>
      </div>
      <div class="hud-library" role="group" aria-label="Visão e painéis da fazenda">
        ${control({ id: "viewport", label: "Expandir no navegador", face: "viewport", tone: "aqua" })}
        ${control({ id: "fullscreen", label: "Tela cheia", caption: "Tela cheia", face: "fullscreen", tone: "aqua" })}
        ${control({ id: "whole-view", label: "Visão inteira do terreno", face: "map", tone: "gold", style: "map-toggle", tool: true })}
        ${control({ id: "book", label: "Caderno", face: "notebook", tone: "gold" })}
        ${control({ id: "guide", label: "Guia de cultivo", face: "compass", tone: "aqua" })}
        ${control({ id: "settings", label: "Configurações", face: "settings", tone: "leaf" })}
      </div>
      <div class="hud-social">
        ${control({ id: "friends", label: "Amigos", caption: "Amigos", face: neighbors, tone: "aqua", style: "hud-main-action" })}
      </div>
      <div class="hud-visit">
        <b id="visit-name" role="status"></b>
        <button type="button" id="return-home" aria-label="Voltar à minha fazenda">↩ Minha fazenda</button>
      </div>
      <div class="hud-market" role="group" aria-label="Ações da fazenda">
        ${control({ id: "tool-till", label: "Cavar ou limpar a terra com a pá", caption: "Cavar", face: "shovel", tone: "gold", tool: true })}
        ${control({ id: "seed-picker", label: "Abrir sementeira", caption: "Plantar", face: "seedling", tone: "leaf", tool: true })}
        ${control({ id: "inventory", label: "Inventário", caption: "Baú", face: "chest", tone: "aqua" })}
        ${control({ id: "gifts", label: "Presentes", caption: "Presentes", face: "gift", tone: "gold" })}
        ${control({ id: "shop", label: "Loja", caption: "Loja", face: "market", tone: "ruby", style: "hud-main-action" })}
        <button type="button" id="release-tool" aria-label="Guardar ferramenta" hidden>×</button>
      </div>
      <span id="tool-hint" class="hud-hint"></span>
    </div>
  </section>`;
}
