import { shopCatalog } from "./catalog.ts";
import { expect, prepareFarm, test, testUrl } from "./platform.ts";

test("a fila conserva a ordem, a espécie e a ferramenta até a confirmação de cada trabalho", async ({
  page,
}) => {
  const base = testUrl();
  const { item } = await shopCatalog(page);
  const berry = item("mirtilo"),
    carrot = item("cenoura"),
    corn = item("milho");
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const commands: [string, string | number][] = [];
  page.on("websocket", (ws) =>
    ws.on("framesent", ({ payload }) => {
      const command = JSON.parse(payload.toString());
      if (command.type === "presence") return;
      commands.push([
        command.type,
        command.crop ?? command.plot ?? command.col,
      ]);
    }),
  );
  const reg = await page.request.post(`${base}/api/register`, {
    data: {
      name: "Dani",
      email: `fila-${crypto.randomUUID()}@example.test`,
      password: "8792",
    },
  });
  expect(reg.status()).toBe(201);
  // A seleção reserva as duas sementes antes de receber a colheita.
  const budget = carrot.price + corn.price;
  prepareFarm((await reg.json()).user.id, `xp=182,coins=${budget}`);
  await page.goto(`${base}/#fazenda`);
  await expect(page.locator("#connection")).toHaveText("Sincronizado");
  const lot = (id: number) => page.locator(`[data-plot="${id}"]`);
  const seed = async (id: string) => {
    await page.locator("#seed-picker").click();
    await page.locator(`[data-seed="${id}"]`).click();
  };
  await page.locator("#shop").click();
  await page.locator("[data-category=insumos]").click();
  await page.locator("[data-buy=adubo]").click();
  await expect(page.locator("#green-coins")).toHaveText("4");
  await page.keyboard.press("Escape");
  commands.length = 0;
  await seed("cenoura");
  await lot(11).click();
  await lot(11).click();
  await lot(0).click({ button: "right" });
  await lot(1).click({ button: "right" });
  await page.locator("#tool-till").click();
  await lot(0).click();
  await page.locator("#book").click();
  await page.locator("[data-use-fertilizer=adubo]").click();
  await lot(0).click();
  await seed("milho");
  await lot(0).click();
  if (process.env.ROCA_CAPTURES)
    await page.screenshot({
      path: "../Minha Roça, Minha Vida/docs/art/fila-mista.png",
    });
  await expect(page.locator(".task-board")).toHaveCount(0);
  await expect(page.locator(".scene")).toHaveAttribute("data-queue", "0", {
    timeout: 18000,
  });
  expect(commands).toEqual([
    ["plant", "cenoura"],
    ["harvest", 0],
    ["harvest", 1],
    ["till", 0],
    ["fertilize", 0],
    ["plant", "milho"],
  ]);
  await expect(lot(0)).toHaveAccessibleName(/Adubado.*Milho/);
  await expect(lot(1)).toHaveAccessibleName(/esgotada/);
  await expect(page.locator("#coins")).toHaveText(
    String(10 * (berry.reward + carrot.reward)),
  );
  expect(errors).toEqual([]);
});

test("novo destino substitui a caminhada sem cancelar o trabalho", async ({
  page,
}) => {
  const base = testUrl();
  const reg = await page.request.post(`${base}/api/register`, {
    data: {
      name: "Luana",
      email: `andar-${crypto.randomUUID()}@example.test`,
      password: "0145",
    },
  });
  expect(reg.status()).toBe(201);
  await page.goto(`${base}/#fazenda`);
  await expect(page.locator("#connection")).toHaveText("Sincronizado");
  await page.locator("#whole-view").click();
  const scene = page.locator(".scene");
  const field = page.locator(".plot-buttons");
  await page.locator(".farm-loading").waitFor({ state: "detached" });
  await field.focus();
  // O curral ocupa a esquerda e os canteiros ocupam a linha de baixo.
  await page.keyboard.press("ArrowRight");
  // Troca a direção dentro do mesmo quadro para detectar qualquer salto.
  const positions = await scene.evaluate(async (element) => {
    const field = element.querySelector<HTMLElement>(".plot-buttons");
    if (!field) throw new Error("Controle da fazenda ausente");
    for (let frame = 0; frame < 120; frame++) {
      await new Promise(requestAnimationFrame);
      const before = Number(element.getAttribute("data-player-col"));
      if (before <= 0.1 || before >= 0.45) continue;
      field.dispatchEvent(
        new KeyboardEvent("keydown", { key: "ArrowUp", bubbles: true }),
      );
      return [before, Number(element.getAttribute("data-player-col"))];
    }
    throw new Error("O personagem não passou pelo primeiro trecho.");
  });
  expect(positions[1]).toBe(positions[0]);
  await expect(scene).toHaveAttribute("data-queue", "1");
  await expect(scene).toHaveAttribute("data-player-col", "1");
  await expect(scene).toHaveAttribute("data-player-row", "-2");
  await page.locator('[data-kind="coqueiro"]').click({ button: "right" });
  await field.focus();
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("ArrowLeft");
  await expect(scene).toHaveAttribute("data-queue", "2");
  await expect(page.locator("#coins")).toHaveText("248", { timeout: 8500 });
  await expect(scene).toHaveAttribute("data-queue", "0");
});
