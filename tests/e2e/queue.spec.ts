import { expect, test, testURL } from "./platform.ts";

test("a fila conserva a ordem, a espécie e a ferramenta até a confirmação de cada trabalho", async ({
  page,
}) => {
  const base = testURL();
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const commands: [string, string | number | undefined][] = [];
  page.on("websocket", (ws) =>
    ws.on("framesent", ({ payload }) => {
      const command = JSON.parse(payload.toString()) as {
        type: string;
        crop?: string;
        plot?: number;
        col?: number;
      };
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
  await page.goto(base);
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
  await seed("milho");
  await lot(0).click();
  await page.locator("#book").click();
  await page.locator("[data-use-fertilizer=adubo]").click();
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
    ["plant", "milho"],
    ["fertilize", 0],
  ]);
  await expect(lot(0)).toHaveAccessibleName(/Adubado.*Milho/);
  await expect(lot(1)).toHaveAccessibleName(/esgotada/);
  await expect(page.locator("#coins")).toHaveText("323");
  expect(errors).toEqual([]);
});

test("novo destino substitui a caminhada sem cancelar o trabalho", async ({
  page,
}) => {
  const base = testURL();
  const reg = await page.request.post(`${base}/api/register`, {
    data: {
      name: "Luana",
      email: `andar-${crypto.randomUUID()}@example.test`,
      password: "0145",
    },
  });
  expect(reg.status()).toBe(201);
  await page.goto(base);
  await expect(page.locator("#connection")).toHaveText("Sincronizado");
  await page.locator("#whole-view").click();
  const scene = page.locator(".scene");
  const field = page.locator(".plot-buttons");
  await field.focus();
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("ArrowDown");
  await expect(scene).toHaveAttribute("data-queue", "1");
  await expect(scene).toHaveAttribute("data-player-col", "-1");
  await expect(scene).toHaveAttribute("data-player-row", "0");
  await page.locator('[data-kind="coqueiro"]').click({ button: "right" });
  await field.focus();
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("ArrowLeft");
  await expect(scene).toHaveAttribute("data-queue", "2");
  await expect(page.locator("#coins")).toHaveText("45", { timeout: 8500 });
  await expect(scene).toHaveAttribute("data-queue", "0");
});
