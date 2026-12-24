export function wav(
  values: readonly number[] | Float32Array,
  rate: number,
  channels: 1 | 2 = 1,
) {
  if (values.length % channels) throw Error("Quadro de áudio incompleto");
  const data = Buffer.alloc(44 + values.length * 2);
  data.write("RIFF");
  data.writeUInt32LE(data.length - 8, 4);
  data.write("WAVEfmt ", 8);
  data.writeUInt32LE(16, 16);
  data.writeUInt16LE(1, 20);
  data.writeUInt16LE(channels, 22);
  data.writeUInt32LE(rate, 24);
  data.writeUInt32LE(rate * 2 * channels, 28);
  data.writeUInt16LE(2 * channels, 32);
  data.writeUInt16LE(16, 34);
  data.write("data", 36);
  data.writeUInt32LE(values.length * 2, 40);
  if (!values.some((v) => Math.abs(v) > 0.001))
    throw Error("Amostra em silêncio");
  for (const [i, v] of values.entries()) {
    if (!Number.isFinite(v) || Math.abs(v) >= 1) throw Error("Sinal inválido");
    data.writeInt16LE(Math.round(v * 32767), 44 + i * 2);
  }
  return data;
}
