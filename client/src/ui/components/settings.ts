import { requiredElement } from "@platform/components/index";
import type { createSounds } from "../../audio/sound.ts";
import { hudCredits } from "../hud/hud.ts";
import type { gamePanels } from "./panels.ts";
export function settings(
  board: HTMLElement,
  scene: { focusPlayer(): void },
  sounds: ReturnType<typeof createSounds>,
) {
  const key = "terreiro.fazenda.preferencias";
  let preferences = { glow: true, hints: true };
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(key) ?? "{}");
    if (saved && typeof saved === "object")
      preferences = {
        glow: !("glow" in saved) || saved.glow !== false,
        hints: !("hints" in saved) || saved.hints !== false,
      };
  } catch {
    /* Armazenamento indisponível. */
  }
  function apply() {
    board.classList.toggle("muted-effects", !preferences.glow);
    board.classList.toggle("hide-hints", !preferences.hints);
  }
  apply();
  return (panels: ReturnType<typeof gamePanels>, onCenter: () => void) => {
    const body = panels.open(
      "settings",
      "Configurações",
      `<label class="game-pref"><input type="checkbox" id="game-glow"> Brilho dos botões</label>
    <label class="game-pref"><input type="checkbox" id="game-hints"> Dicas das ferramentas</label>
    <label class="game-pref"><input type="checkbox" id="game-sound"> Sons da roça</label>
    <button type="button" class="button" id="center-view">Centrar no personagem</button><details><summary>Créditos da arte</summary>${hudCredits}
    <small class="hud-credits">Ilustrações, personagens e sons criados para Minha Roça, Minha Vida com auxílio de IA. Efeitos gerados no navegador.</small></details>`,
    );
    const audio = requiredElement<HTMLInputElement>(body, "#game-sound");
    audio.checked = sounds.enabled();
    audio.disabled = !(
      globalThis.AudioContext || "webkitAudioContext" in globalThis
    );
    audio.onchange = async () => {
      audio.checked = sounds.toggle();
      if (audio.checked && (await sounds.start())) sounds.play("ativar");
    };
    for (const name of ["glow", "hints"] as const) {
      const option = requiredElement<HTMLInputElement>(body, `#game-${name}`);
      option.checked = preferences[name];
      option.onchange = () => {
        preferences[name] = option.checked;
        apply();
        try {
          localStorage.setItem(key, JSON.stringify(preferences));
        } catch {
          /* Mantém a preferência durante a partida. */
        }
      };
    }
    requiredElement(body, "#center-view").onclick = () => {
      panels.close();
      scene.focusPlayer();
      onCenter();
    };
  };
}
