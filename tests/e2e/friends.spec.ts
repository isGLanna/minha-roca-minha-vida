import { expect, test, testUrl } from "./platform.ts";

test("tábua de amigos mantém uma única fileira com acesso ao último avatar", async ({
  page,
}) => {
  const base = testUrl();
  const reg = await page.request.post(`${base}/api/register`, {
    data: {
      name: "Dora",
      email: `tabua-${crypto.randomUUID()}@example.test`,
      password: "5544",
    },
  });
  expect(reg.status()).toBe(201);
  const friends = Array.from({ length: 16 }, (_, i) => ({
    id: crypto.randomUUID(),
    name:
      [
        "Olívia",
        "Luiz Fernando",
        "Cecília",
        "João",
        "Iolanda",
        "Miguel",
        "Rita",
        "Bruna",
      ][i % 8] + (i > 7 ? " Silva" : ""),
    level: i === 15 ? 100 : i + 2,
    avatar: {
      pele: ["clara", "media", "escura"][i % 3],
      roupa: ["verde", "terracota", "azul"][i % 3],
      chapeu: ["palha", "nenhum", "pano"][i % 3],
    },
  }));
  await page.route("**/api/friends", (route) =>
    route.fulfill({ json: { friends, incoming: [], outgoing: [] } }),
  );
  await page.goto(`${base}/#fazenda`);
  await expect(page.locator("#connection")).toHaveText("Sincronizado");
  for (const [width, height] of [
    [1366, 768],
    [390, 750],
  ]) {
    await page.setViewportSize({ width, height });
    await page.locator("#friends").click();
    const cards = page.locator(".friend-card");
    await expect(cards).toHaveCount(16);
    await expect(cards.last().locator(".friend-level")).toContainText(
      "Nível 100",
    );
    expect(
      await cards.evaluateAll(
        (nodes: HTMLElement[]) => new Set(nodes.map((n) => n.offsetTop)).size,
      ),
    ).toBe(1);
    if (process.env.ROCA_TABUA)
      await page.screenshot({
        path: `${process.env.ROCA_TABUA}/amigos-${width}.png`,
        animations: "disabled",
      });
    const search = page.locator(".friend-search");
    await search.fill("olivia");
    await expect(page.locator(".friend-card:visible")).toHaveCount(2);
    await page.locator(".friend-lists").press("End");
    await expect(page.locator(".friend-card:focus-within")).toContainText(
      "Olívia Silva",
    );
    await page.keyboard.press("ArrowLeft");
    await expect(cards.first().locator("button").first()).toBeFocused();
    await search.clear();
    await expect(page.locator(".friend-card:visible")).toHaveCount(16);
    await cards.last().scrollIntoViewIfNeeded();
    await expect(cards.last()).toBeInViewport({ ratio: 0.85 });
    await page.keyboard.press("Escape");
  }
});
