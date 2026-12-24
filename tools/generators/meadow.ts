import { writeFileSync } from "node:fs";
import { wav } from "./wav.ts";

// "Varanda de manhã" — 48 compassos em 6/8, semínima pontuada a 64 bpm.
// A cauda das notas e as reflexões atravessam a emenda da gravação.
const rate = 32000;
const eighth = 60 / 64 / 3;
const chords = {
  G: [43, 50, 59, 62, 69],
  D: [42, 50, 57, 62, 66],
  Em: [40, 47, 55, 59, 62],
  C: [36, 48, 55, 64, 71],
  Am: [45, 52, 55, 60, 64],
  Bm: [47, 54, 57, 62, 66],
  G6: [35, 47, 55, 62, 64],
  D7: [38, 50, 57, 60, 66],
};
const { G, D, Em, C, Am, Bm, G6, D7 } = chords;
const verse = [G, D, Em, C, G6, Am, C, D7];
const bridge = [C, Bm, Am, G, C, Em, Am, D];
const score = [
  ...verse,
  ...bridge,
  ...verse,
  ...verse,
  ...bridge,
  C,
  G6,
  Am,
  Em,
  C,
  Am,
  D,
  D7,
];
const track = new Float32Array(score.length * 6 * eighth * rate);
const tau = 2 * Math.PI;
type Voice = "bass" | "guitar" | "flute" | "bell" | "reed";
function note(
  voice: Voice,
  start: number,
  key: number,
  length: number,
  level: number,
) {
  const at = Math.round(start * eighth * rate);
  const hz = 440 * 2 ** ((key - 69) / 12);
  const held = voice === "reed" || voice === "flute";
  const duration = length * eighth + (held ? 0.12 : 0.5);
  const attack = held ? 0.095 : 0.009;
  for (let i = 0; i < duration * rate; i++) {
    const t = i / rate;
    const p =
      tau * hz * t +
      (held ? 0.09 * Math.sin(tau * 4.7 * t) * Math.min(1, t * 3) : 0);
    const pluck = Math.exp(-4 * t);
    let value = Math.sin(p);
    switch (voice) {
      case "bass":
        value += 0.32 * Math.sin(2 * p) * Math.exp(-2 * t);
        break;
      case "guitar":
        value +=
          0.45 * Math.sin(2 * p) * Math.exp(-1.8 * t) +
          pluck *
            (0.24 * Math.sin(3.001 * p) +
              0.15 * Math.sin(5.003 * p) +
              0.09 * Math.sin(7.01 * p));
        break;
      case "bell":
        value +=
          0.17 * Math.sin(3.97 * p) * pluck + 0.08 * Math.sin(6.13 * p) * pluck;
        break;
      case "reed":
        value =
          0.56 * value +
          0.44 * Math.sin(p * 1.003) +
          0.19 * Math.sin(2 * p) +
          0.11 * Math.sin(3 * p);
        break;
      case "flute":
        value += 0.14 * Math.sin(2 * p) + 0.04 * Math.sin(3 * p);
        break;
    }
    const envelope =
      Math.min(1, t / attack) *
      Math.min(1, (duration - t) / (held ? 0.18 : 0.45)) *
      Math.exp(-(held ? 0.32 : voice === "guitar" ? 2.7 : 1.65) * t);
    track[(at + i) % track.length] += value * envelope * level;
  }
}
const phrases: number[][][] = [
  [
    [71, 3, 74, 2],
    [69, 3, 66, 2],
    [67, 2, 71, 1, 76, 3],
    [74, 2, 72, 1, 71, 2],
    [],
    [0, 2, 69, 1, 72, 2],
    [71, 3, 67, 2],
    [66, 2, 64, 1, 62, 2],
  ],
  [
    [76, 4, 74, 1],
    [71, 2, 69, 1, 66, 2],
    [0, 1, 67, 1, 69, 1, 72, 3],
    [71, 4],
    [],
    [67, 2, 71, 1, 74, 2],
    [72, 2, 71, 1, 69, 2],
    [0, 3, 66, 2],
  ],
  [[], [], [71, 2, 67, 3], [], [62, 2, 64, 1, 67, 2], [69, 3], [], []],
  [
    [0, 1, 74, 2, 71, 2],
    [69, 4],
    [67, 2, 71, 1, 74, 2],
    [76, 3, 72, 2],
    [71, 2, 67, 3],
    [],
    [64, 2, 67, 1, 72, 2],
    [69, 4],
  ],
  [
    [72, 2, 76, 3],
    [74, 2, 71, 3],
    [69, 2, 67, 1, 64, 2],
    [],
    [67, 2, 72, 3],
    [71, 2, 67, 2],
    [64, 2, 67, 1, 69, 2],
    [66, 4],
  ],
  [
    [67, 2, 64, 2],
    [62, 3],
    [60, 2, 64, 1, 69, 2],
    [67, 4],
    [],
    [64, 2, 69, 2],
    [66, 2, 62, 2],
    [],
  ],
];
for (const [bar, chord] of score.entries()) {
  const section = Math.floor(bar / 8);
  const beat = bar * 6;
  note("bass", beat, chord[0], 4.5, 0.115);
  const order =
    bar % 3 === 0
      ? [1, 2, 3, 4, 3, 2]
      : bar % 3 === 1
        ? [1, 3, 2, 4, 2, 3]
        : [1, 2, 4, 3, 2, 1];
  for (const [i, string] of order.entries()) {
    if ((i === 5 && bar % 2) || (i === 4 && section === 2)) continue;
    note(
      "guitar",
      beat + i + 0.036 * Math.sin(bar * 4 + i),
      chord[string],
      3,
      i === 0 ? 0.108 : i === 3 ? 0.084 : 0.061,
    );
  }
  if (section === 1 || section === 4 || section === 5) {
    for (const pitch of chord.slice(2, 4))
      note("reed", beat + 0.07, pitch, 5.5, 0.025);
  }
  const melody = phrases[section][bar % 8];
  let pos = beat;
  for (let i = 0; i < melody.length; i += 2) {
    const pitch = melody[i],
      span = melody[i + 1];
    if (pitch)
      note(
        section === 2 || section === 5
          ? "bell"
          : section === 3
            ? "reed"
            : "flute",
        pos,
        pitch,
        span - 0.22,
        section === 2 ? 0.056 : 0.075,
      );
    pos += span;
  }
  if (bar % 8 === 7) note("bell", beat + 4, 69, 3, 0.042);
}
const mix = track.slice();
for (const [delay, volume] of [
  [0.049, 0.12],
  [0.091, 0.09],
  [0.181, 0.065],
  [0.316, 0.055],
  [0.467, 0.035],
  [0.611, 0.025],
]) {
  const shift = Math.round(delay * rate);
  for (let i = 0; i < track.length; i++)
    mix[(i + shift) % mix.length] += track[i] * volume;
}
writeFileSync(process.argv[2], wav(Array.from(mix), rate));
