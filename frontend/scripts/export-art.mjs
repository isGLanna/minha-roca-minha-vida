import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { chromium } from "@playwright/test";
import { createServer } from "vite";

const root = new URL("../../docs/", import.meta.url);
const ref = new URL("referencia-mini-fazenda/materiais/", root);
const pack = new URL("arte/oficina/", root);
const json = async (file) => JSON.parse(await readFile(file, "utf8"));
const atlas = await json(new URL("recortes.json", ref));
const source = await readFile(new URL(atlas.source, ref));
if (createHash("sha256").update(source).digest("hex") !== atlas.sha256)
  throw Error("A captura mudou. Confira as coordenadas.");
const stock = await json(
  new URL("../../backend/catalogo/itens.json", import.meta.url),
);

function wav(values, rate) {
  const data = Buffer.alloc(44 + values.length * 2);
  data.write("RIFF");
  data.writeUInt32LE(data.length - 8, 4);
  data.write("WAVEfmt ", 8);
  data.writeUInt32LE(16, 16);
  data.writeUInt16LE(1, 20);
  data.writeUInt16LE(1, 22);
  data.writeUInt32LE(rate, 24);
  data.writeUInt32LE(rate * 2, 28);
  data.writeUInt16LE(2, 32);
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

async function generate(page) {
  const rate = 44100;
  const portraitSource = await readFile(
    new URL("../assets/grandmother.png", import.meta.url),
    "base64",
  );
  const { icons, cuts, svg, sounds, portrait } = await page.evaluate(
    async ({ atlas, stock, png, rate, portraitSource }) => {
      const { drawItem } = await import(
        "/farm-source/pages/farm/components/notebook.ts"
      );
      const { renderWorldItem } = await import(
        "/farm-source/rendering/world.ts"
      );
      const { drawCrop } = await import("/farm-source/rendering/crops.js");
      const { botany } = await import("/farm-source/rendering/botany.js");
      const { pictograms } = await import("/farm-source/rendering/icons.ts");
      const { renderSamples } = await import("/farm-source/services/sound.js");
      const { drawAvatar, avatarPalettes } = await import(
        "/farm-source/rendering/avatar.js"
      );
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      const icons = {},
        cuts = {};
      const reset = (w = 144, h = w) => {
        canvas.width = w;
        canvas.height = h;
      };
      const save = (key) => {
        if (
          !ctx
            .getImageData(0, 0, canvas.width, canvas.height)
            .data.some((x, i) => i % 4 === 3 && x > 128)
        )
          throw Error(key);
        icons[key] = canvas.toDataURL().split(",")[1];
      };
      for (const item of stock) {
        reset();
        drawItem(canvas, item);
        save(`loja/${item.id}`);
        if (item.category !== "sementes") continue;
        for (const phase of [
          "seed",
          "growing1",
          "growing2",
          "ready",
          "rotten",
        ]) {
          reset();
          drawCrop(ctx, item.id, 72, 144, 144, phase);
          save(`plantas/${item.id}-${phase}`);
        }
      }
      for (const key of [
        "mangueira",
        "macieira",
        "bananeira",
        "cerejeira",
        "coqueiro",
        "citrus",
        "curral",
      ]) {
        for (const ready of key === "curral" ? [true] : [false, true]) {
          renderWorldItem(canvas, key, ready);
          save(`campo/${key}${ready ? "" : "-sem-frutos"}`);
        }
      }
      for (const [id, painter] of Object.entries(botany)) {
        reset();
        ctx.scale(1.44, 1.44);
        painter(ctx);
        save(`bilhetes/${id}`);
      }
      for (const pele of Object.keys(avatarPalettes.pele))
        for (const roupa of Object.keys(avatarPalettes.roupa))
          for (const chapeu of ["palha", "pano", "nenhum"]) {
            reset();
            drawAvatar(canvas, { pele, roupa, chapeu });
            save(`retratos/${pele}-${roupa}-${chapeu}`);
          }
      const face = new Image();
      face.src = `data:image/png;base64,${portraitSource}`;
      await face.decode();
      reset(256, Math.round((256 * face.naturalHeight) / face.naturalWidth));
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(face, 0, 0, canvas.width, canvas.height);
      const portrait = canvas.toDataURL("image/webp", 0.89).split(",")[1];
      // Reprodução 1:1 das regiões do anexo. Ficam fora do pacote do jogo.
      const refImage = new Image();
      refImage.src = `data:image/png;base64,${png}`;
      await refImage.decode();
      if (refImage.width !== atlas.width || refImage.height !== atlas.height)
        throw Error("Dimensões da fonte");
      for (const { id, x, y, w, h } of atlas.frames) {
        if (x < 0 || y < 0 || x + w > atlas.width || y + h > atlas.height)
          throw Error(id);
        reset(w, h);
        ctx.drawImage(refImage, x, y, w, h, 0, 0, w, h);
        cuts[id] = canvas.toDataURL().split(",")[1];
      }
      return {
        icons,
        cuts,
        svg: pictograms,
        sounds: await renderSamples(rate),
        portrait,
      };
    },
    { atlas, stock, png: source.toString("base64"), rate, portraitSource },
  );
  for (const folder of [
    "loja",
    "bilhetes",
    "campo",
    "retratos",
    "plantas",
    "sons",
    "ferramentas",
  ])
    await mkdir(new URL(folder, pack), { recursive: true });
  await mkdir(new URL("recortes", ref), { recursive: true });
  const send = async (path, data) =>
    writeFile(path, Buffer.from(data, "base64"));
  for (const [id, data] of Object.entries(icons))
    await send(new URL(`${id}.png`, pack), data);
  for (const [id, data] of Object.entries(cuts))
    await send(new URL(`recortes/${id}.png`, ref), data);
  for (const [id, data] of Object.entries(svg))
    await writeFile(new URL(`ferramentas/${id}.svg`, pack), data);
  for (const [id, data] of Object.entries(sounds))
    await writeFile(new URL(`sons/${id}.wav`, pack), wav(data, rate));
  await send(new URL("../assets/grandmother.webp", import.meta.url), portrait);
  await send(new URL("vo-zefa.webp", pack), portrait);
  const counts = [icons, cuts, svg, sounds].map((v) => Object.keys(v).length);
  console.log("PNG do jogo, recortes do anexo, SVG e WAV", counts);
}
const vite = await createServer({
  server: { host: "127.0.0.1", port: 0, hmr: false },
  logLevel: "error",
});
let browser;
try {
  await vite.listen();
  browser = await chromium.launch({
    channel: process.env.ROCA_BROWSER_CHANNEL || "chrome",
  });
  const page = await browser.newPage();
  await page.route("**/oficina.html", (route) =>
    route.fulfill({
      contentType: "text/html",
      body: "<!doctype html><title>Oficina</title>",
    }),
  );
  await page.goto(new URL("oficina.html", vite.resolvedUrls.local[0]).href);
  await generate(page);
} finally {
  await browser?.close();
  await vite.close();
}
