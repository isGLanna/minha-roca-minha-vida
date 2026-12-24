const preference = "terreiro.musica";
const volumeKey = "terreiro.volumeMusica";

export function createMusic() {
  let enabled = false,
    volume = 40;
  try {
    enabled = localStorage.getItem(preference) === "1";
    const value = Number(localStorage.getItem(volumeKey) ?? 40);
    if (Number.isFinite(value)) volume = Math.max(0, Math.min(100, value));
  } catch {
    /* Preferências só nesta partida. */
  }
  let gain: GainNode | undefined;
  let source: AudioBufferSourceNode | undefined;
  let loading: Promise<void> | undefined;
  const controller = new AbortController();
  function adjust() {
    if (!gain) return;
    const now = gain.context.currentTime;
    gain.gain.cancelScheduledValues(now);
    gain.gain.setTargetAtTime(
      enabled && !document.hidden ? volume / 180 : 0,
      now,
      0.045,
    );
  }
  document.addEventListener("visibilitychange", adjust, {
    signal: controller.signal,
  });
  function start(context: BaseAudioContext) {
    if (!enabled || source || controller.signal.aborted) return;
    loading ??= load(context).finally(() => {
      loading = undefined;
    });
    return loading;
  }
  async function load(context: BaseAudioContext) {
    try {
      const response = await fetch(
        new URL("../../../assets/audio/orchard.ogg", import.meta.url),
        { signal: controller.signal },
      );
      if (!response.ok) throw Error("Trilha indisponível");
      const buffer = await context.decodeAudioData(
        await response.arrayBuffer(),
      );
      if (controller.signal.aborted || !enabled) return;
      gain = context.createGain();
      gain.gain.value = 0;
      gain.connect(context.destination);
      source = context.createBufferSource();
      source.buffer = buffer;
      source.loop = true;
      source.connect(gain);
      source.start();
      adjust();
    } catch {
      if (!controller.signal.aborted) setEnabled(false);
    }
  }
  function setEnabled(value: boolean) {
    enabled = value;
    try {
      localStorage.setItem(preference, value ? "1" : "0");
    } catch {
      /* Sem persistência. */
    }
    adjust();
    if (!value && source) {
      source.stop(source.context.currentTime + 0.25);
      source = undefined;
      gain = undefined;
    }
  }
  return {
    start,
    playing: () => source?.context.state === "running",
    setEnabled,
    enabled: () => enabled,
    volume: () => volume,
    setVolume(value: number) {
      volume = Math.max(0, Math.min(100, value));
      try {
        localStorage.setItem(volumeKey, String(volume));
      } catch {
        /* Sem persistência. */
      }
      adjust();
    },
    dispose() {
      controller.abort();
      source?.stop();
      source?.disconnect();
      gain?.disconnect();
    },
  };
}
