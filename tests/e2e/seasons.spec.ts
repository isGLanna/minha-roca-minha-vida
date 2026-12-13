import { seasonAt } from "../../client/src/engine/seasons.ts";
import { expect, test, testURL } from "./platform.ts";

test("a estação muda no primeiro dia de cada mês em Brasília", () => {
  const expected = ["summer", "autumn", "winter", "spring"];
  for (let i = 0; i < 12; i++) {
    const start = Date.UTC(2027, i, 1, 3);
    expect(seasonAt(start - 1)).toBe(expected[i % 4]);
    expect(seasonAt(start)).toBe(expected[(i + 1) % 4]);
  }
});

test("o cenário muda com a aba aberta e o chão não exibe coordenadas", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.clock.setFixedTime(new Date("2026-12-31T23:59:59-03:00"));
  await page.goto(testURL());
  const scene = page.locator(".scene");
  await expect(scene).toHaveAttribute("data-season", "summer");
  const snapshots = new Set();
  for (const [i, key] of ["autumn", "winter", "spring", "summer"].entries()) {
    await page.clock.setFixedTime(new Date(Date.UTC(2027, i, 1, 3)));
    await expect(scene).toHaveAttribute("data-season", key);
    await scene.hover({ position: { x: 180, y: 280 } });
    await expect(
      page.locator(".plot-buttons[title], .plot-target[title]"),
    ).toHaveCount(0);
    snapshots.add(
      await scene.locator(".soil-canvas").evaluate((canvas) => {
        if (!(canvas instanceof HTMLCanvasElement))
          throw Error("Canvas ausente.");
        return canvas.toDataURL().length;
      }),
    );
  }
  expect(snapshots.size).toBe(4);
  expect(errors).toEqual([]);
});
