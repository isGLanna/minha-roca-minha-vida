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
    <label class="game-pref"><input type="checkbox" id="game-music"> Música · Canto do Pomar</label>
    <label class="game-pref">Volume da música <input type="range" id="music-volume" min="0" max="100"></label>
    <small role="status" id="music-status"></small>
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
    const music = requiredElement<HTMLInputElement>(body, "#game-music");
    const volume = requiredElement<HTMLInputElement>(body, "#music-volume");
    const status = requiredElement(body, "#music-status");
    music.checked = sounds.music.enabled();
    music.disabled = volume.disabled = audio.disabled;
    volume.value = String(sounds.music.volume());
    volume.oninput = () => sounds.music.setVolume(volume.valueAsNumber);
    music.onchange = async () => {
      status.textContent = "";
      sounds.music.setEnabled(music.checked);
      if (!music.checked) return;
      await sounds.start();
      if (music.isConnected && music.checked && !sounds.music.playing()) {
        sounds.music.setEnabled(false);
        music.checked = false;
        status.textContent =
          "Não foi possível tocar a música. Tente novamente.";
      }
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
