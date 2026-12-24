import { mkdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import {
  letters,
  nextLetter,
} from "../../client/src/ui/components/grandmother.ts";
import { expect, test, testUrl } from "./platform.ts";

const output = fileURLToPath(new URL("../../docs/art/", import.meta.url));
const publish = process.env.ROCA_PRANCHAS === "1";

test("os quinze bilhetes respeitam o nível e a pausa, inclusive após saltos de XP", () => {
  const memory = { read: 0, last: 0 };
  const gap = 72 * 3600000;
  expect(letters).toHaveLength(15);
  for (const [level, text] of letters) {
    const time = memory.last + gap;
    expect(nextLetter(memory, level - 1, time)).toBeNull();
    if (memory.read) expect(nextLetter(memory, 100, time - 1)).toBeNull();
    expect(nextLetter(memory, level, time)).toBe(text);
    memory.read++;
    memory.last = time;
  }
  expect(nextLetter(memory, 100, memory.last + gap)).toBeNull();
});

test("dicas da avó acompanham a colheita, o preparo e o plantio. O som é opcional", async ({
  page,
}) => {
  const base = testUrl();
  const register = await page.request.post(`${base}/api/register`, {
    data: {
      name: "Rita",
      email: `zefa-${crypto.randomUUID()}@example.test`,
      password: "12345",
    },
  });
  expect(register.ok()).toBeTruthy();
  await page.goto(`${base}/#fazenda`);
  const card = page.locator(".zefa");
  await expect(page.locator("#connection")).toHaveText("Sincronizado");
  await expect(card).toHaveAccessibleName("Conselho da Vó Jandira");
  await expect(card.locator("strong")).toHaveText("Vó Jandira");
  await expect(card).toContainText("tocar a vida na roça");
  await expect(card).toHaveAttribute("data-step", "harvest");
  await expect(card).toContainText("mirtilo");
  const crop = page.locator('[data-plot="0"]');
  await crop.click({ button: "right" });
  await expect(card).toHaveAttribute("data-step", "till", { timeout: 12000 });
  await crop.click({ button: "right" });
  await expect(card).toHaveAttribute("data-step", "plant");
  await page.locator("#seed-picker").click();
  await page.locator("[data-seed=cenoura]").click();
  await crop.click();
  await expect(card).toHaveAttribute("data-step", "done");
  await card.getByRole("button").click();
  await page.locator("#settings").click();
  const audio = page.locator("#game-sound");
  await expect(audio).not.toBeChecked();
  await audio.check();
  await page.reload();
  await expect(page.locator("#connection")).toHaveText("Sincronizado");
  await expect(card).toBeHidden();
  await page.locator("#settings").click();
  await expect(audio).toBeChecked();
  await audio.uncheck();
  const music = page.locator("#game-music");
  await expect(music).toHaveAccessibleName("Música · Canto do Pomar");
  await expect(music).not.toBeChecked();
  const track = page.waitForResponse((response) =>
    /\/orchard(?:-[\w-]+)?\.ogg$/.test(response.url()),
  );
  await music.check();
  expect((await track).ok()).toBeTruthy();
  await page.locator("#music-volume").fill("23");
  await expect(page.locator('output[for="music-volume"]')).toHaveText("23%");
  await page.reload();
  await expect(page.locator("#connection")).toHaveText("Sincronizado");
  await page.locator("#settings").click();
  await expect(audio).not.toBeChecked();
  await expect(music).toBeChecked();
  await expect(page.locator("#music-volume")).toHaveValue("23");
  await music.uncheck();
  await page.keyboard.press("Escape");
  await page.locator("#guide").click();
  await page.getByRole("button", { name: "Rever dicas no campo" }).click();
  await expect(card).toBeVisible();
});

test("a feira exibe arte nas 85 ofertas e filtra as 40 sementes sem repetição", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(`${testUrl()}/#fazenda`);
  await expect(page.locator(".zefa")).toBeVisible();
  await page
    .locator(".zefa img")
    .evaluate((image: HTMLImageElement) => image.decode());
  const snap = async (name: string, selector = ".game-board") => {
    if (!publish) return;
    await page.mouse.move(1, 1);
    await page
      .locator(selector)
      .screenshot({ path: `${output + name}.png`, animations: "disabled" });
  };
  await snap("roca-zefa");
  await page.locator("#shop").click();
  const cards = page.locator(".ware");
  await expect(cards).toHaveCount(85);
  // A loja desenha cada item quando o cartão entra na área visível.
  await cards.evaluateAll(async (nodes) => {
    for (const node of nodes) {
      node.scrollIntoView({ block: "nearest", behavior: "instant" });
      await new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      );
    }
    nodes[0].scrollIntoView({ block: "start", behavior: "instant" });
  });
  const machines = await page
    .locator(".ware:has(.machine-stats) canvas")
    .evaluateAll((nodes: HTMLCanvasElement[]) =>
      nodes.map((canvas) => canvas.toDataURL()),
    );
  expect(machines).toHaveLength(12);
  expect(new Set(machines).size).toBe(12);
  const sheet = await cards.evaluateAll((nodes) => {
    const board = document.createElement("canvas");
    board.width = 8 * 144;
    board.height = Math.ceil(nodes.length / 8) * 144;
    const ctx = board.getContext("2d");
    if (!ctx) throw Error("Canvas indisponível");
    const manifest = nodes.map((node, i) => {
      const c = node.querySelector("canvas");
      const id = node.querySelector<HTMLElement>("[data-buy]")?.dataset.buy;
      const name = node.querySelector(".offer-name")?.textContent;
      if (!id || !c || !name) throw Error("Oferta incompleta");
      const x = (i % 8) * 144,
        y = Math.floor(i / 8) * 144;
      ctx.drawImage(c, x, y, 144, 144);
      const rgba = ctx.getImageData(x, y, 144, 144).data;
      if (!rgba.some((v, index) => index % 4 === 3 && v > 200))
        throw Error(`Sem ilustração em ${id}`);
      return {
        id,
        name,
        x,
        y,
        w: 144,
        h: 144,
      };
    });
    return { manifest, png: board.toDataURL().split(",")[1] };
  });
  if (publish) {
    await mkdir(output, { recursive: true });
    await writeFile(`${output}catalogo.png`, Buffer.from(sheet.png, "base64"));
    await writeFile(
      `${output}catalogo.json`,
      `${JSON.stringify(sheet.manifest, null, 2)}\n`,
    );
  }
  await page.locator("[data-category=sementes]").click();
  await snap("feira-sementes", ".game-panel");
  await page.locator('[data-scroll="1"]').click();
  await expect
    .poll(() => page.locator(".wares").evaluate((el) => el.scrollTop))
    .toBeGreaterThan(50);
  await page.locator('[data-scroll="-1"]').click();
  await expect
    .poll(() => page.locator(".wares").evaluate((el) => el.scrollTop))
    .toBe(0);
  const ids = [];
  const groups = page.locator(".seed-filters button");
  for (let i = 1; i < (await groups.count()); i++) {
    await groups.nth(i).click();
    await expect(groups.nth(i)).toHaveAttribute("aria-pressed", "true");
    ids.push(
      ...(await page
        .locator(".ware:visible [data-buy]")
        .evaluateAll((nodes) => nodes.map((n) => n.getAttribute("data-buy")))),
    );
  }
  expect(ids).toHaveLength(40);
  expect(new Set(ids).size).toBe(40);
  expect(ids).not.toContain("goiaba");
  await page.locator("[data-category=arvores]").click();
  await expect(page.locator(".ware:visible")).toHaveCount(8);
  for (const [id, days] of Object.entries({
    macieira: 2,
    bananeira: 2,
    mangueira: 3,
    cerejeira: 3,
    coqueiro: 4,
    goiabeira: 4,
    cajueiro: 5,
    cajazeira: 6,
  })) {
    const card = page
      .locator(".ware:visible")
      .filter({ has: page.locator(`[data-buy="${id}"]`) });
    await expect(card.locator("time")).toHaveText(`${days} dias`);
  }
  await snap("feira-arvores", ".game-panel");
  await page.locator("[data-category=animais]").click();
  await expect(page.locator(".seed-filters")).toBeHidden();
  await expect(page.locator(".ware:visible")).toHaveCount(10);
  for (const id of ["pintinho", "leitao", "cordeiro", "potro", "bezerro"])
    await expect(page.locator(`[data-buy="${id}"]`)).toHaveCount(0);
  await snap("feira-animais", ".game-panel");
  await page.locator("[data-category=sementes]").click();
  for (const [width, height] of [
    [390, 844],
    [320, 568],
    [844, 390],
  ]) {
    await page.setViewportSize({ width, height });
    const panel = page.locator(".game-panel");
    await expect(panel).toBeInViewport({ ratio: 0.99 });
    await page.locator('[data-group="Frutas"]').click();
    await expect(page.locator(".ware:visible")).toHaveCount(13);
    await expect
      .poll(() => panel.evaluate((el) => el.scrollWidth - el.clientWidth))
      .toBeLessThanOrEqual(1);
    if (width === 390) await snap("feira-celular");
    await page.locator('[data-group="Raras"]').click();
    await expect(page.locator(".ware:visible")).toHaveCount(2);
    await expect(page.locator(".ware:visible [data-buy=pitaya]")).toBeVisible();
    await expect(
      page.locator(".ware:visible [data-buy=mutante]"),
    ).toBeVisible();
    await page.locator("[data-group='']").click();
  }
  expect(errors).toEqual([]);
});
