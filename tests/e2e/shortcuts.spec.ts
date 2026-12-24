import { expect, test, testUrl } from "./platform.ts";

test.use({ hasTouch: true, viewport: { width: 390, height: 780 } });

test("atalhos do campo abrem presentes e inventário e devolvem o foco", async ({
  page,
}) => {
  const base = testUrl();
  const response = await page.request.post(`${base}/api/register`, {
    data: {
      name: "Clara",
      email: `atalhos-${crypto.randomUUID()}@example.test`,
      password: "5725",
    },
  });
  expect(response.status()).toBe(201);
  await page.goto(`${base}/#fazenda`);
  await expect(page.locator("#connection")).toHaveText("Sincronizado");
  await expect(page.locator(".farm-loading")).toHaveCount(0);
  const gifts = page.locator("#gifts");
  await gifts.focus();
  await expect(gifts).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#tab-history")).toHaveAttribute(
    "aria-selected",
    "true",
  );
  await expect(page.locator(".prize-history li").first()).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(gifts).toBeFocused();

  await page.locator("#inventory").tap();
  await expect(page.locator(".book-items h3")).toBeInViewport();
  await expect(page.locator(".inventory li").first()).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("#inventory")).toBeFocused();

  await page.setViewportSize({ width: 320, height: 740 });
  const shovel = page.locator("#tool-till");
  await shovel.tap();
  await expect(shovel).toHaveAttribute("aria-pressed", "true");
  await page.locator("#release-tool").tap();
  await expect(shovel).toHaveAttribute("aria-pressed", "false");
});
