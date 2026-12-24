import { requiredElement } from "@platform/components/index";
import type { createSounds } from "../../audio/sound.ts";
import { hudCredits } from "../hud/hud.ts";
import type { gamePanels } from "./panels.ts";
import "./settings.css";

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
      `<fieldset class="farm-settings">
      <legend>Tela</legend>
      <label>Brilho dos botões <input type="checkbox" id="game-glow"></label>
      <label>Dicas das ferramentas <input type="checkbox" id="game-hints"></label>
    </fieldset>
    <fieldset class="farm-settings">
      <legend>Áudio</legend>
      <label>Sons da roça <input type="checkbox" id="game-sound"></label>
      <label>Música · Canto do Pomar <input type="checkbox" id="game-music"></label>
      <div class="farm-volume">
        <label for="music-volume">Volume da música</label>
        <output for="music-volume" aria-live="off"></output>
        <input type="range" id="music-volume" min="0" max="100">
      </div>
      <small role="status" id="music-status"></small>
    </fieldset>
    <button type="button" class="button" id="center-view">Centrar no personagem</button><details><summary>Créditos da arte</summary>${hudCredits}
    <small class="hud-credits">Ilustrações, personagens e sons criados para Minha Roça, Minha Vida com auxílio de IA. Efeitos gerados no navegador.</small></details>`,
    );
    const audio = requiredElement<HTMLInputElement>(body, "#game-sound");
    audio.checked = sounds.enabled();
    audio.disabled = !(
      globalThis.AudioContext || "webkitAudioContext" in globalThis
    );
    const music = requiredElement<HTMLInputElement>(body, "#game-music");
    const volume = requiredElement<HTMLInputElement>(body, "#music-volume");
    const status = requiredElement(body, "#music-status");
    function showAudioError(message: string) {
      status.textContent = message;
      status.scrollIntoView({ block: "nearest", behavior: "instant" });
    }
    audio.onchange = async () => {
      status.textContent = "";
      audio.checked = sounds.toggle();
      if (!audio.checked) return;
      const started = await sounds.start();
      if (!audio.isConnected || !audio.checked) return;
      if (started) sounds.play("ativar");
      else {
        if (sounds.enabled()) sounds.toggle();
        audio.checked = false;
        showAudioError("Não foi possível ativar os sons. Tente novamente.");
      }
    };
    music.checked = sounds.music.enabled();
    music.disabled = volume.disabled = audio.disabled;
    volume.value = String(sounds.music.volume());
    const display = requiredElement<HTMLOutputElement>(
      body,
      'output[for="music-volume"]',
    );
    function showVolume() {
      display.value = `${volume.value}%`;
      volume.setAttribute("aria-valuetext", display.value);
    }
    showVolume();
    volume.oninput = () => {
      showVolume();
      sounds.music.setVolume(volume.valueAsNumber);
    };
    if (audio.disabled)
      status.textContent = "Áudio indisponível neste navegador.";
    music.onchange = async () => {
      status.textContent = "";
      sounds.music.setEnabled(music.checked);
      if (!music.checked) return;
      await sounds.start();
      if (music.isConnected && music.checked && !sounds.music.playing()) {
        sounds.music.setEnabled(false);
        music.checked = false;
        showAudioError("Não foi possível tocar a música. Tente novamente.");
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
