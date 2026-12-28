import { createMusic } from "./music.ts";

const key = "terreiro.som";
const silence = 0.0001;
const masterVolume = 0.58;

type Engine = ReturnType<typeof createEngine>;
type Effect = {
  duration: number;
  play(instruments: Engine["instruments"], time: number, step?: number): void;
};
// Ré maior pentatônico, a mesma tonalidade da trilha.
const selectionScale = [
  293.66, 329.63, 369.99, 440, 493.88, 587.33, 659.25, 739.99, 880, 987.77,
  1174.66,
];
// Intervalo entre notas e atraso máximo de uma passada rápida, em segundos.
const selectionGap = 0.055;
const selectionDelay = 0.28;

// A melodia sobe a cada canteiro e volta pelo mesmo caminho, sem ficar estridente.
export function selectionNote(step: number) {
  const top = selectionScale.length - 1;
  const turn = step % (2 * top);
  return selectionScale[turn > top ? 2 * top - turn : turn];
}

export type SoundName = keyof typeof effects;
const effects = {
  ativar: {
    duration: 0.27,
    play({ stringTone }, t) {
      stringTone(t, 293.66, 0.095, 0.12);
      stringTone(t + 0.076, 440, 0.19, 0.12);
    },
  },
  plantar: {
    duration: 0.32,
    play({ noise, tone, stringTone }, t) {
      noise(t, 0.099, 0.13, 1950, 750);
      noise(t + 0.059, 0.064, 0.072, 2540, 1400);
      tone(t + 0.05, 0.125, 0.12, 220, 146.83);
      stringTone(t + 0.085, 185, 0.14, 0.071);
      stringTone(t + 0.15, 220, 0.17, 0.076);
    },
  },
  arar: {
    duration: 0.29,
    play({ noise, tone }, t) {
      tone(t, 0.14, 0.19, 146, 77);
      noise(t + 0.01, 0.17, 0.24, 1450, 350);
      noise(t + 0.108, 0.17, 0.13, 860, 410);
    },
  },
  colher: {
    duration: 0.43,
    play({ stringTone, noise }, t) {
      noise(t, 0.127, 0.18, 3150, 1100);
      // Fá sustenido, lá e si retomam o início do assobio.
      stringTone(t + 0.034, 369.99, 0.17, 0.104);
      stringTone(t + 0.106, 440, 0.18, 0.108);
      stringTone(t + 0.192, 493.88, 0.235, 0.093);
    },
  },
  adubar: {
    duration: 0.26,
    play({ noise, tone }, t) {
      noise(t, 0.12, 0.17, 980, 460);
      noise(t + 0.057, 0.115, 0.13, 1250, 640);
      noise(t + 0.131, 0.12, 0.095, 820, 380);
      tone(t + 0.061, 0.13, 0.083, 156, 113);
    },
  },
  comprar: {
    duration: 0.39,
    play({ tone }, t) {
      tone(t, 0.18, 0.15, 659.25);
      tone(t, 0.084, 0.028, 1549, 1501);
      tone(t + 0.096, 0.29, 0.15, 987.77);
      tone(t + 0.096, 0.106, 0.024, 2320, 2244);
    },
  },
  nivel: {
    duration: 0.73,
    play({ stringTone, accordion, tone }, t) {
      // Uma frase curta com acentos de baião, fole e ataque de corda dedilhada.
      tone(t, 0.14, 0.16, 133, 71);
      stringTone(t, 220, 0.28, 0.11);
      accordion(t + 0.028, 0.127, 0.14, 440);
      accordion(t + 0.165, 0.102, 0.12, 554.37);
      stringTone(t + 0.225, 329.63, 0.22, 0.075);
      accordion(t + 0.287, 0.106, 0.12, 493.88);
      tone(t + 0.396, 0.16, 0.13, 128, 69);
      stringTone(t + 0.396, 440, 0.27, 0.095);
      accordion(t + 0.409, 0.304, 0.17, 659.25);
    },
  },
  abrir: {
    duration: 0.17,
    play({ noise, tone }, t) {
      noise(t, 0.044, 0.11, 1580, 880);
      tone(t, 0.077, 0.11, 274, 177);
      tone(t + 0.056, 0.107, 0.094, 348, 264);
    },
  },
  andar: {
    duration: 0.16,
    play({ noise, tone }, t) {
      noise(t, 0.094, 0.08, 1100, 500);
      tone(t, 0.12, 0.062, 122, 76);
    },
  },
  pronto: {
    duration: 0.45,
    play({ stringTone, tone }, t) {
      tone(t, 0.125, 0.061, 1175, 1568, 0.032);
      tone(t + 0.135, 0.145, 0.052, 1568, 1318, 0.04);
      stringTone(t + 0.19, 587.33, 0.25, 0.079);
    },
  },
  selecionar: {
    duration: 0.24,
    play({ stringTone, noise }, t, step = 0) {
      const note = selectionNote(step);
      noise(t, 0.028, 0.055, 2400, 1300);
      stringTone(t, note, 0.21, 0.092);
      stringTone(t + 0.012, note * 2, 0.11, 0.02);
    },
  },
} satisfies Record<string, Effect>;

function readPreference() {
  try {
    return globalThis.localStorage?.getItem(key) === "1";
  } catch {
    return false;
  }
}

function savePreference(enabled: boolean) {
  try {
    globalThis.localStorage?.setItem(key, enabled ? "1" : "0");
  } catch {
    // A preferência continua valendo nesta sessão quando o armazenamento está bloqueado.
  }
}

function createEngine(context: AudioContext | OfflineAudioContext) {
  const output = context.createGain();
  output.gain.value = masterVolume;
  output.connect(context.destination);

  const accordionWave = context.createPeriodicWave(
    new Float32Array(6),
    Float32Array.of(0, 1, 0.31, 0.18, 0.085, 0.045),
  );
  // Um único buffer alimenta todos os ruídos, com trechos aleatórios a cada toque.
  const sampleBuffer = context.createBuffer(
    1,
    context.sampleRate,
    context.sampleRate,
  );
  const channel = sampleBuffer.getChannelData(0);
  for (let i = 0; i < channel.length; i++) {
    channel[i] = Math.random() * 2 - 1;
  }

  const sources = new Map<AudioScheduledSourceNode, () => void>();

  function envelope(
    t: number,
    duration: number,
    volume: number,
    attack: number,
  ) {
    const gain = context.createGain();
    gain.gain.setValueAtTime(silence, t);
    gain.gain.linearRampToValueAtTime(volume, t + attack);
    gain.gain.exponentialRampToValueAtTime(silence, t + duration);
    gain.connect(output);
    return gain;
  }

  function schedule(
    source: AudioBufferSourceNode | OscillatorNode,
    nodes: AudioNode[],
    t: number,
    duration: number,
    startTime?: number,
  ) {
    function disconnect() {
      sources.delete(source);
      source.disconnect();
      for (const node of nodes) node.disconnect();
    }

    sources.set(source, disconnect);
    source.addEventListener("ended", disconnect, { once: true });
    if (startTime === undefined) source.start(t);
    else source.start(t, startTime);
    source.stop(t + duration + 0.006);
  }

  function tone(
    t: number,
    duration: number,
    volume: number,
    frequency: number,
    final = frequency,
    attack = 0.006,
    wave: OscillatorType | PeriodicWave = "sine",
  ) {
    const voice = context.createOscillator();
    if (typeof wave === "object") voice.setPeriodicWave(wave);
    else voice.type = wave;
    voice.frequency.setValueAtTime(frequency, t);
    if (frequency !== final) {
      voice.frequency.exponentialRampToValueAtTime(final, t + duration * 0.83);
    }
    const gain = envelope(t, duration, volume, attack);
    voice.connect(gain);
    schedule(voice, [gain], t, duration);
  }

  function stringTone(
    t: number,
    frequency: number,
    duration: number,
    volume: number,
  ) {
    tone(t, duration, volume, frequency, frequency, 0.004, "triangle");
    tone(t, duration * 0.43, volume * 0.23, frequency * 2.007);
  }

  function accordion(
    t: number,
    duration: number,
    volume: number,
    frequency: number,
  ) {
    tone(
      t,
      duration,
      volume,
      frequency * 0.998,
      frequency,
      0.026,
      accordionWave,
    );
  }

  function noise(
    t: number,
    duration: number,
    volume: number,
    frequency: number,
    final: number,
  ) {
    const source = context.createBufferSource();
    source.buffer = sampleBuffer;
    const filter = context.createBiquadFilter();
    filter.type = "bandpass";
    filter.Q.value = 0.65;
    filter.frequency.setValueAtTime(frequency, t);
    filter.frequency.exponentialRampToValueAtTime(final, t + duration);
    const gain = envelope(t, duration, volume, 0.01);
    source.connect(filter);
    filter.connect(gain);
    schedule(source, [filter, gain], t, duration, Math.random() * 0.7);
  }

  return {
    context,
    instruments: { stringTone, accordion, noise, tone },
    volume(enabled: boolean) {
      const t = context.currentTime;
      output.gain.cancelScheduledValues(t);
      output.gain.setTargetAtTime(enabled ? masterVolume : 0, t, 0.008);
      if (!enabled) {
        for (const source of sources.keys()) source.stop(t + 0.034);
      }
    },
    dispose() {
      for (const [source, disconnect] of sources) {
        source.stop();
        source.removeEventListener("ended", disconnect);
        disconnect();
      }
      output.disconnect();
      if ("close" in context) void context.close().catch(() => {});
    },
  };
}

// A oficina exporta os mesmos instrumentos da partida sem usar a saída de áudio.
export async function renderSamples(rate: number) {
  const samples: Record<string, number[]> = {};
  for (const [id, effect] of Object.entries(effects)) {
    const ctx = new OfflineAudioContext(
      1,
      Math.ceil((effect.duration + 0.04) * rate),
      rate,
    );
    effect.play(createEngine(ctx).instruments, 0.005);
    const buffer = await ctx.startRendering();
    samples[id] = Array.from(buffer.getChannelData(0));
  }
  return samples;
}

export function createSounds() {
  const music = createMusic();
  let enabled = readPreference();
  let engine: Engine | undefined;
  let disposed = false;
  const lastPlayed = new Map<SoundName, number>();
  let playing: number[] = [];
  let nextSelection = 0;

  // Chame a partir de um gesto do jogador, inclusive se a preferência já estiver ligada.
  async function start() {
    const Audio =
      globalThis.AudioContext ??
      (
        globalThis as typeof globalThis & {
          webkitAudioContext?: typeof AudioContext;
        }
      ).webkitAudioContext;
    if ((!enabled && !music.enabled()) || disposed || !Audio) return false;

    try {
      engine ??= createEngine(new Audio());
      const context = engine.context;
      if (context.state !== "running") await context.resume();
      if (!disposed && context.state === "running") await music.start(context);
      return enabled && !disposed && context.state === "running";
    } catch {
      return false;
    }
  }

  function toggle() {
    if (disposed) return false;
    enabled = !enabled;
    savePreference(enabled);
    engine?.volume(enabled);
    if (enabled) {
      void start();
    } else {
      lastPlayed.clear();
      playing = [];
    }
    return enabled;
  }

  function play(name: SoundName | undefined, step?: number) {
    if (!enabled || engine?.context.state !== "running" || !name) return;

    const now = engine.context.currentTime;
    if (name === "selecionar") {
      // Vários canteiros no mesmo quadro soam como um arpejo, não como um acorde.
      const time = Math.max(now + 0.004, nextSelection);
      if (time - now > selectionDelay) return;
      nextSelection = time + selectionGap;
      effects.selecionar.play(engine.instruments, time, step);
      return;
    }
    const walking = name === "andar";
    playing = playing.filter((end) => end > now);
    if (
      playing.length >= (walking ? 1 : 2) ||
      now - (lastPlayed.get(name) ?? -Infinity) < (walking ? 0.3 : 0.145)
    )
      return;

    const startTime = now + 0.004;
    const effect = effects[name];
    lastPlayed.set(name, now);
    playing.push(startTime + effect.duration);
    effect.play(engine.instruments, startTime);
  }

  function dispose() {
    disposed = true;
    enabled = false;
    music.dispose();
    engine?.dispose();
    engine = undefined;
    lastPlayed.clear();
    playing = [];
  }

  return { music, start, toggle, play, enabled: () => enabled, dispose };
}
