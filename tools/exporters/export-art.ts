import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import type { Browser, Page } from "@farm-playwright-types";
import type { Item } from "../../client/src/entities/model.ts";
import { wav } from "../generators/wav.ts";
import type { Atlas } from "../validators/atlas.ts";
import { validateAtlas } from "../validators/atlas.ts";

const requirePlatform = createRequire(
  new URL("../../../Terreno Games/apps/frontend/package.json", import.meta.url),
);
const { chromium } = requirePlatform(
  "@playwright/test",
) as typeof import("@farm-playwright-types");
const { createServer } = (await import(
  pathToFileURL(requirePlatform.resolve("vite")).href
)) as typeof import("@farm-vite-types");

const root = new URL("../../docs/", import.meta.url);
const ref = new URL("development/referencia-mini-fazenda/materiais/", root);
const pack = new URL("art/oficina/", root);
const json = async <T>(file: URL): Promise<T> =>
  JSON.parse(await readFile(file, "utf8")) as T;
const atlas = await json<Atlas>(new URL("recortes.json", ref));
const source = await readFile(new URL(atlas.source, ref));
validateAtlas(atlas, source);
const stock = await json<Item[]>(
  new URL("../../shared/catalogs/items.json", import.meta.url),
);

async function generate(page: Page) {
  const rate = 44100;
  const portraitSource = await readFile(
    new URL("../../assets/characters/grandmother.png", import.meta.url),
    "base64",
  );
  const { icons, cuts, svg, sounds, portrait } = await page.evaluate(
    async ({ atlas, stock, png, rate, portraitSource }) => {
      const { drawItem } = await import("/farm-source/ui/screens/notebook.ts");
      const { renderWorldItem } = await import(
        "/farm-source/rendering/camera/world.ts"
      );
      const { drawCrop } = await import(
        "/farm-source/rendering/environment/crops.ts"
      );
      const { botany } = await import(
        "/farm-source/rendering/environment/botany.ts"
      );
      const { pictograms } = await import("/farm-source/ui/hud/icons.ts");
      const { renderSamples } = await import("/farm-source/audio/sound.ts");
      const { drawAvatar, avatarPalettes } = await import(
        "/farm-source/rendering/characters/avatar.ts"
      );
      const canvas = document.createElement("canvas");
      const context = canvas.getContext("2d", { willReadFrequently: true });
      if (!context) throw Error("Canvas indisponível.");
      const ctx: CanvasRenderingContext2D = context;
      const icons: Record<string, string> = {},
        cuts: Record<string, string> = {};
      const reset = (w = 144, h = w) => {
        canvas.width = w;
        canvas.height = h;
      };
      const save = (key: string) => {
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
      for (const skin of Object.keys(avatarPalettes.pele))
        for (const shirt of Object.keys(avatarPalettes.roupa))
          for (const hat of ["palha", "pano", "nenhum"]) {
            reset();
            drawAvatar(canvas, { pele: skin, roupa: shirt, chapeu: hat });
            save(`retratos/${skin}-${shirt}-${hat}`);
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
  const send = async (path: URL, data: string) =>
    writeFile(path, Buffer.from(data, "base64"));
  for (const [id, data] of Object.entries(icons))
    await send(new URL(`${id}.png`, pack), data);
  for (const [id, data] of Object.entries(cuts))
    await send(new URL(`recortes/${id}.png`, ref), data);
  for (const [id, data] of Object.entries(svg))
    await writeFile(new URL(`ferramentas/${id}.svg`, pack), data);
  for (const [id, data] of Object.entries(sounds))
    await writeFile(new URL(`sons/${id}.wav`, pack), wav(data, rate));
  await send(
    new URL("../../assets/characters/grandmother.webp", import.meta.url),
    portrait,
  );
  await send(new URL("vo-zefa.webp", pack), portrait);
  const counts = [icons, cuts, svg, sounds].map((v) => Object.keys(v).length);
  console.log("PNG do jogo, recortes do anexo, SVG e WAV", counts);
}
const vite = await createServer({
  configFile: fileURLToPath(
    new URL(
      "../../../Terreno Games/apps/frontend/vite.config.ts",
      import.meta.url,
    ),
  ),
  server: { host: "127.0.0.1", port: 0, hmr: false },
  logLevel: "error",
});
let browser: Browser | undefined;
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
  const url = vite.resolvedUrls?.local[0];
  if (!url) throw Error("O servidor da oficina não retornou um endereço.");
  await page.goto(new URL("oficina.html", url).href);
  await generate(page);
} finally {
  await browser?.close();
  await vite.close();
}
