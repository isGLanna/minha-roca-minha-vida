import { writeFileSync } from "node:fs";
import { wav } from "./wav.ts";

// Canto do Pomar. Ré maior, 4/4 a 80 bpm. Cada par indica nota MIDI e duração em colcheias.
const rate = 32000;
const eighth = 60 / 80 / 2;
const tau = 2 * Math.PI;
const D = [38, 50, 57, 62, 66, 69];
const A = [37, 52, 57, 61, 64, 69];
const Bm = [35, 47, 54, 59, 62, 66];
const Fsm = [42, 49, 57, 61, 66, 69];
const G = [43, 50, 55, 59, 62, 69];
const DF = [42, 50, 57, 62, 66, 69];
const Em = [40, 47, 55, 59, 64, 67];
const A7 = [45, 52, 55, 61, 64, 69];
const path = [D, A, Bm, Fsm, G, DF, Em, A7];
const hill = [G, D, Bm, A, G, Fsm, Em, A7];
const creek = [Bm, Fsm, G, D, Em, Bm, G, A7];
const end = [D, Fsm, G, DF, Em, Bm, G, A7];
const score = [...path, ...hill, ...creek, ...path, ...hill, ...end];
const frames = score.length * 8 * eighth * rate;
const dry = new Float32Array(frames * 2);
const songs = [
  // O assobio começa em contratempo. A viola responde nas pausas.
  [
    [0, 1, 66, 1, 69, 1, 71, 2, 69, 1, 66, 2],
    [64, 3, 61, 1, 64, 2],
    [0, 1, 62, 1, 66, 1, 69, 2, 66, 1, 62, 2],
    [61, 4],
    [59, 2, 62, 1, 67, 3, 66, 1, 64, 1],
    [66, 3, 62, 2],
    [0, 2, 59, 1, 62, 1, 64, 2, 67, 1, 66, 1],
    [64, 4],
  ],
  [
    [71, 3, 69, 1, 67, 2, 62, 2],
    [66, 2, 69, 3, 0, 1, 66, 2],
    [62, 2, 66, 1, 71, 3, 69, 2],
    [64, 4],
    [0, 1, 62, 1, 67, 1, 69, 2, 71, 1, 74, 2],
    [73, 2, 69, 2, 66, 3],
    [67, 3, 64, 1, 62, 2, 59, 2],
    [61, 3, 64, 2],
  ],
  // Trecho mais aberto, com espaço para os sons do campo.
  [
    [],
    [0, 3, 61, 1, 66, 2, 69, 2],
    [67, 4],
    [],
    [59, 2, 64, 2, 67, 2],
    [66, 3, 62, 2],
    [],
    [0, 4, 64, 2, 61, 2],
  ],
  [
    [62, 1, 66, 1, 69, 1, 71, 2, 69, 1, 66, 2],
    [64, 3, 61, 1, 64, 2, 69, 2],
    [66, 2, 62, 1, 59, 3],
    [0, 4, 61, 2, 64, 2],
    [67, 3, 71, 1, 69, 2, 67, 2],
    [66, 2, 62, 3, 0, 1, 57, 2],
    [59, 2, 62, 1, 64, 3, 66, 1, 67, 1],
    [69, 3, 64, 2],
  ],
  [
    [0, 2, 67, 1, 69, 1, 71, 3],
    [69, 2, 66, 2, 62, 3],
    [0, 1, 62, 1, 66, 1, 69, 2, 71, 1, 74, 2],
    [73, 3, 69, 2],
    [71, 2, 69, 1, 67, 3],
    [66, 3, 61, 1, 64, 2, 66, 2],
    [67, 2, 64, 1, 62, 2, 59, 1, 62, 2],
    [61, 3, 64, 2],
  ],
  [
    [0, 1, 66, 1, 69, 1, 71, 2, 69, 1, 66, 2],
    [61, 3],
    [59, 2, 62, 2, 67, 3],
    [66, 2, 62, 3],
    [],
    [0, 1, 59, 1, 62, 1, 66, 3],
    [62, 4],
    [],
  ],
];

// A semente fixa mantém a interpretação idêntica a cada exportação.
let seed = 8317;
function random() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 4294967296;
}
function add(frame: number, value: number, pan: number) {
  const index = (frame % frames) * 2;
  dry[index] += value * (1 - pan);
  dry[index + 1] += value * (1 + pan);
}
type Voice = "bass" | "nylon" | "viola" | "whistle" | "accordion" | "keys";
function play(
  voice: Voice,
  pos: number,
  pitch: number,
  span: number,
  gain: number,
  pan = 0,
) {
  const start = Math.round(pos * eighth * rate);
  const hz = 440 * 2 ** ((pitch - 69) / 12);
  const held = voice === "whistle" || voice === "accordion";
  const duration = span * eighth + (held ? 0.07 : 0.35);
  const attack = held ? 0.072 : voice === "bass" ? 0.024 : 0.006;
  const decay = voice === "nylon" ? 3.3 : voice === "viola" ? 2.55 : 1.95;
  const vibrato = 4.5 + random() * 0.55;
  let phase = 0;
  for (let i = 0; i < duration * rate; i++) {
    const t = i / rate;
    const bend = held
      ? 0.0028 * Math.sin(t * tau * vibrato) * Math.min(t * 2, 1) -
        0.016 * Math.exp(-36 * t)
      : 0;
    phase += ((tau * hz) / rate) * (1 + bend);
    const p = phase;
    const hit = Math.exp(-8 * t);
    let sample = Math.sin(p);
    switch (voice) {
      case "bass":
        sample +=
          0.36 * Math.sin(2 * p) * Math.exp(-2 * t) +
          0.12 * Math.sin(3 * p) * hit;
        break;
      case "nylon":
      case "viola":
        sample +=
          0.43 * Math.sin(2.0006 * p) * Math.exp(-2 * t) +
          0.24 * Math.sin(3.003 * p) * Math.exp(-4 * t) +
          hit *
            (0.15 * Math.sin(4.01 * p) +
              0.12 * Math.sin(6.02 * p) +
              0.075 * Math.sin(8.047 * p));
        if (voice === "viola")
          sample =
            0.67 * sample +
            0.33 * Math.sin(1.002 * p) +
            0.42 * Math.sin(1.997 * p) * Math.exp(-1.7 * t);
        break;
      case "whistle":
        sample +=
          0.085 * Math.sin(2 * p) +
          0.035 * Math.sin(3 * p) +
          0.009 * (random() - 0.5);
        break;
      case "accordion":
        sample =
          0.54 * sample +
          0.46 * Math.sin(1.003 * p) +
          0.26 * Math.sin(2 * p) +
          0.15 * Math.sin(3 * p) +
          0.065 * Math.sin(4 * p);
        break;
      case "keys":
        sample =
          Math.sin(p + 0.46 * Math.sin(2.002 * p) * hit) +
          0.16 * Math.sin(3.01 * p) * Math.exp(-2 * t);
        break;
    }
    const envelope =
      Math.min(1, t / attack) *
      Math.min(1, (duration - t) / (held ? 0.115 : 0.32)) *
      (held
        ? 0.82 + 0.18 * Math.sin((Math.PI * t) / duration)
        : Math.exp(-decay * t));
    add(start + i, sample * gain * envelope, pan);
  }
}

// A escovinha usa ruído filtrado. O canto dos pássaros desliza entre duas alturas.
function brush(pos: number, level: number) {
  let avg = 0;
  for (let i = 0; i < 0.12 * rate; i++) {
    const n = random() - 0.5;
    avg += 0.68 * (n - avg);
    add(
      Math.round(pos * eighth * rate) + i,
      (n - avg) * level * Math.min(1, i / 160) * Math.exp((-38 * i) / rate),
      0.27,
    );
  }
}
function bird(pos: number, from: number, to: number, pan: number) {
  let phase = 0;
  const size = Math.round(rate * 0.15);
  for (let i = 0; i < size; i++) {
    const u = i / size;
    phase +=
      (tau * (from + (to - from) * u + 140 * Math.sin(Math.PI * u))) / rate;
    add(
      Math.round(pos * eighth * rate) + i,
      0.012 * Math.sin(Math.PI * u) ** 2 * Math.sin(phase),
      pan,
    );
  }
}
const leads: Voice[] = [
  "whistle",
  "accordion",
  "keys",
  "viola",
  "whistle",
  "keys",
];
for (const [bar, chord] of score.entries()) {
  const section = Math.floor(bar / 8),
    beat = bar * 8;
  const quiet = section === 2 || section === 5;
  const flow = quiet ? 0.78 : 1;
  play("bass", beat, chord[0], 3.7, 0.098 * flow);
  const answer =
    chord === D || chord === A
      ? 45
      : chord === Bm
        ? 42
        : chord === Em
          ? 35
          : chord[1] - 12;
  if (!quiet || bar % 2) play("bass", beat + 4, answer, 2.7, 0.065 * flow);
  const order = bar % 2 ? [1, 3, 2, 4, 1, 3, 5, 4] : [1, 2, 4, 3, 2, 5, 4, 3];
  for (const [step, string] of order.entries()) {
    if (
      (step === 7 && bar % 4 !== 3) ||
      (quiet && step % 3 === 2) ||
      (!quiet && step === 2)
    )
      continue;
    play(
      "nylon",
      beat + step + (step % 2 ? 0.054 : 0) + random() * 0.021,
      chord[string],
      3,
      flow * (step % 4 === 0 ? 0.095 : 0.058) * (1 + random() * 0.17),
      -0.26,
    );
  }
  if (!quiet) {
    for (const step of [2, 6]) {
      const strum = step === 6 && bar % 4 === 2 ? 5.48 : step;
      if (step === 2 || bar % 4 !== 3)
        for (let i = 2; i < 5; i++)
          play(
            "viola",
            beat + strum + 0.042 * (i - 2),
            chord[i],
            0.87,
            step === 2 ? 0.024 : 0.018,
            0.33,
          );
      brush(beat + step, 0.12);
      if (section === 1 || section === 4) brush(beat + step + 1.07, 0.065);
    }
  }
  if (section === 1 || section === 4 || section === 2) {
    for (const pitch of chord.slice(2, 4))
      play("accordion", beat + 0.06, pitch, 7.45, 0.019, 0.23);
  }
  let pos = 0;
  const phrase = songs[section][bar % 8];
  const voice = leads[section];
  for (let i = 0; i < phrase.length; i += 2) {
    const pitch = phrase[i],
      span = phrase[i + 1];
    if (pitch)
      play(
        voice,
        beat + pos + 0.03,
        pitch,
        span - 0.17,
        (voice === "viola"
          ? 0.133
          : voice === "keys"
            ? 0.093
            : voice === "accordion"
              ? 0.072
              : 0.082) * (span === 1 ? 0.84 : 1),
        0.04,
      );
    pos += span;
  }
  if (pos > 8) throw Error(`Compasso longo demais: ${bar + 1}`);
  if (pos <= 5 && bar % 2) {
    play("viola", beat + 5.05, chord[3], 2, 0.068, 0.31);
    play("viola", beat + 6.07, chord[4], 2, 0.079, 0.31);
    play("viola", beat + 7.08, chord[5], 2, 0.062, 0.31);
  }
}
for (const [bar, pan] of [
  [3, -0.56],
  [16, 0.51],
  [22, -0.46],
  [35, 0.5],
  [44, -0.45],
]) {
  bird(bar * 8 + 4.7, 1540, 2110, pan);
  bird(bar * 8 + 5.32, 2020, 1640, pan);
}
// As reflexões e o final das cordas passam pela emenda do ciclo em estéreo.
const mix = dry.slice();
for (const [delay, gain] of [
  [0.037, 0.12],
  [0.071, 0.09],
  [0.137, 0.073],
  [0.226, 0.062],
  [0.348, 0.041],
  [0.531, 0.025],
  [0.73, 0.015],
]) {
  const lag = Math.round(rate * delay);
  for (let i = 0; i < frames; i++) {
    const j = 2 * ((i + lag) % frames);
    mix[j] += dry[i * 2 + 1] * gain;
    mix[j + 1] += dry[i * 2] * gain;
  }
}
writeFileSync(process.argv[2], wav(mix, rate, 2));
