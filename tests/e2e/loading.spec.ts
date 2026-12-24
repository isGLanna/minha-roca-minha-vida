import { expect, test, testUrl } from "./platform.ts";

for (const signedIn of [false, true]) {
  test(`abertura progressiva e painéis sob demanda para ${signedIn ? "jogador" : "visitante"}`, async ({
    page,
  }, info) => {
    const url = testUrl();
    if (signedIn) {
      const registration = await page.request.post(`${url}/api/register`, {
        data: {
          name: "Lia",
          email: `${crypto.randomUUID()}@example.test`,
          password: "456123",
        },
      });
      expect(registration.status()).toBe(201);
    } else {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.emulateMedia({ reducedMotion: "reduce" });
    }
    const urls: string[] = [];
    page.on("request", (request) => urls.push(request.url()));
    await page.addInitScript(() => {
      const observer = new MutationObserver(() => {
        const loading = document.querySelector(".farm-loading");
        if (loading && !performance.getEntriesByName("farmStart").length)
          performance.mark("farmStart");
        if (!loading && performance.getEntriesByName("farmStart").length) {
          performance.measure("farmDuration", "farmStart");
          observer.disconnect();
        }
      });
      observer.observe(document.documentElement ?? document, {
        subtree: true,
        childList: true,
        attributes: true,
        attributeFilter: ["class"],
      });
    });
    await page.goto(`${url}/#fazenda`);
    const bar = page.getByRole("progressbar", { name: "Carregando a fazenda" });
    await expect(bar).toBeVisible();
    await expect(page.locator("#conteudo")).toHaveAttribute("inert", "");
    if (process.env.ROCA_CAPTURES) {
      await page.waitForTimeout(330);
      await page.screenshot({ path: info.outputPath("opening.png") });
    }
    await expect(bar).toHaveCount(0);
    expect(
      await page.evaluate(
        () => performance.getEntriesByName("farmDuration")[0].duration,
      ),
    ).toBeGreaterThanOrEqual(1000);
    await expect(page.locator("#conteudo")).toBeVisible();
    expect(
      urls.some((url) =>
        /\/assets\/(notebook|offer|character|tools|inspector)-/.test(url),
      ),
    ).toBe(false);
    await page.locator("#book").click();
    await expect(page.locator(".notebook")).toBeVisible();
    await expect(page.locator(".level-track li")).toHaveCount(0);
    await page.locator("#tab-levels").click();
    await expect(page.locator(".level-track li")).toHaveCount(100);
    await page.locator("#tab-field").click();
    await page.locator("#tab-levels").click();
    await expect(page.locator(".level-track li")).toHaveCount(100);
    await page.keyboard.press("Escape");
    await page.locator("#shop").click();
    await expect(
      page.locator(".ware canvas[data-sprite]").first(),
    ).toBeAttached();
    expect(
      await page.locator(".ware canvas[data-sprite]").count(),
    ).toBeLessThan(73);
  });
}

test("a abertura pode ser interrompida e retomada após falha de catálogo", async ({
  page,
}) => {
  const base = testUrl();
  await page.route(
    "**/api/crops",
    (route) => route.fulfill({ status: 503, json: { error: "Indisponível" } }),
    { times: 1 },
  );
  await page.goto(`${base}/#fazenda`);
  await page.getByRole("button", { name: "Tentar novamente" }).click();
  await expect(page.locator(".farm-loading")).toBeVisible();
  await page.evaluate(() => {
    location.hash = "jogos";
  });
  await expect(page.locator(".farm-loading")).toHaveCount(0);
  await expect(page.locator(".game-board")).toHaveCount(0);
  await page.evaluate(() => {
    location.hash = "fazenda";
  });
  await expect(page.locator(".game-board")).toBeVisible();
  await expect(page.locator(".game-board")).toHaveCount(1);
  await expect(page.locator(".game-panel")).toHaveCount(1);
});
