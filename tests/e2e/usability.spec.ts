import { shopCatalog } from "./catalog.ts";
import { expect, prepareFarm, test, testUrl } from "./platform.ts";

test.use({ viewport: { width: 320, height: 650 } });

test.beforeEach(async ({ page }) => {
  const base = testUrl();
  const response = await page.request.post(`${base}/api/register`, {
    data: {
      name: "Joaquina",
      email: `${crypto.randomUUID()}@example.test`,
      password: "12345",
    },
  });
  expect(response.ok()).toBeTruthy();
  await page.goto(`${base}/#fazenda`);
  await expect(page.locator("#connection")).toHaveText("Sincronizado");
});

test("a busca da loja combina filtros e permite recuperar a lista vazia", async ({
  page,
}) => {
  await page.locator("#shop").click();
  const search = page.locator(".market-search input");
  await search.fill("FEIJAO");
  await expect(page.locator(".ware:visible")).toHaveCount(1);
  await expect(page.locator('[data-buy="feijao"]')).toBeVisible();
  await page.locator(".market-unlocked input").check();
  await page.locator(".market-empty button").click();
  await expect(search).toHaveValue("");
  await expect(search).toBeFocused();
  await expect(page.locator(".ware:visible")).toHaveCount(85);
  await page.keyboard.press("Escape");
  await page.locator("#seed-picker").click();
  const filters = page.getByRole("group", { name: "Filtrar sementes" });
  await filters.getByText("Posso plantar").click();
  await expect(page.locator("[data-seed]:disabled:visible")).toHaveCount(0);
  await expect(page.locator("[data-seed=cenoura]")).toBeVisible();
  await filters.getByText("Todas").click();
  await expect(page.locator("[data-seed]:visible")).toHaveCount(40);
});

test("ficha mostra o custo da colheita precoce antes de confirmar", async ({
  page,
}) => {
  const { user } = await (
    await page.request.get(`${testUrl()}/api/session`)
  ).json();
  const berry = (await shopCatalog(page)).item("mirtilo");
  prepareFarm(
    user.id,
    `plots=jsonb_set(plots,'{0}',(plots->0) || jsonb_build_object(
    'plantedAt', now()-interval '18 minutes', 'readyAt', now()+interval '2 minutes', 'rotAt', now()+interval '12 hours 2 minutes'))`,
  );
  await page.reload();
  await expect(page.locator("#connection")).toHaveText("Sincronizado");
  await page.locator('[data-plot="0"]').click();
  const info = page.locator(".entity-info");
  await expect(info).toContainText(`Agora (50%) · ${berry.reward * 5} moedas`);
  await expect(info).toContainText(`= ${berry.reward * 10} moedas`);
  await expect(info).toContainText(`${berry.xp} XP em ambos os casos`);
  await expect(
    page.getByRole("button", { name: "Colher agora (50%)" }),
  ).toBeEnabled();
});

test("guia em 320 px compara culturas sem misturar moedas e XP", async ({
  page,
}) => {
  await page.locator("#guide").click();
  await expect(page.locator(".guide-topic .guide li")).toHaveCount(25);
  await expect(page.locator(".crop-stages canvas")).toHaveCount(6);
  await page.getByText("Rendimento de cada cultura").click();
  const table = page.locator(".crop-yields");
  await expect(table.locator("tbody tr")).toHaveCount(40);
  const carrot = table.getByRole("row", { name: /Cenoura/ });
  const coins = carrot.locator("td").nth(1);
  const xp = (await carrot.locator("td").last().textContent()) ?? "";
  const read = async () =>
    Number(((await coins.textContent()) ?? "").replaceAll(".", ""));
  const reward = await read();
  await page.locator(".yield-mode select").selectOption("single");
  expect((await read()) * 10).toBe(reward);
  await page.locator(".yield-mode select").selectOption("boost");
  expect((await read()) * 10).toBe(reward * 13);
  await expect(carrot.locator("td").last()).toHaveText(xp);
  const sort = table.getByRole("button", { name: /Moedas/ });
  await sort.click();
  const values = async () =>
    (await table.locator("tbody td:nth-child(3)").allTextContents()).map(
      (value) => Number(value.replaceAll(".", "")),
    );
  expect(await values()).toEqual((await values()).sort((a, b) => b - a));
  await sort.press("Enter");
  expect(await values()).toEqual((await values()).sort((a, b) => a - b));
  expect(
    await table.evaluate((el) =>
      [el, ...el.querySelectorAll("td,button")].every(
        (cell) => cell.scrollWidth <= cell.clientWidth + 1,
      ),
    ),
  ).toBe(true);
  await page.keyboard.press("Escape");
  await expect(page.locator("#guide")).toBeFocused();
});

test("tela cheia pelo botão e pelo teclado, inclusive sem suporte nativo", async ({
  page,
}) => {
  const button = page.locator("#fullscreen");
  const board = page.locator(".game-board");
  await button.click();
  await expect(button).toHaveAccessibleName("Sair da tela cheia");
  if (await page.evaluate(() => document.fullscreenEnabled)) {
    await expect(page.locator(".game-board:fullscreen")).toHaveCount(1);
  }
  await page.keyboard.press("f");
  await expect(button).toHaveAccessibleName("Tela cheia");
  await page.evaluate(() =>
    Object.defineProperty(document, "fullscreenEnabled", {
      value: false,
      configurable: true,
    }),
  );
  await page.keyboard.press("f");
  await expect(board).toHaveClass(/is-expanded/);
  await expect(button).toBeVisible();
  await expect(page.locator("#viewport")).toBeHidden();
  await page.keyboard.press("Escape");
  await expect(board).not.toHaveClass(/is-expanded/);
  await page.locator("#shop").click();
  await page.locator(".market-search input").pressSequentially("feijao");
  await expect(board).not.toHaveClass(/is-expanded/);
});
