import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import type { Catalog } from "../../client/src/entities/model.ts";
import { expect, test, testUrl } from "./platform.ts";

test("quatro árvores dividem um quadrado e mantêm fichas e colheitas independentes", async ({
  page,
}) => {
  const project = process.env.ROCA_TEST_COMPOSE;
  if (!project) return test.skip(true, "Requer o banco descartável de testes.");
  const base = testUrl();
  const registration = await page.request.post(`${base}/api/register`, {
    data: {
      name: "Lena",
      email: `pomar-${crypto.randomUUID()}@example.test`,
      password: "1212",
    },
  });
  expect(registration.status()).toBe(201);
  const { user } = await registration.json();
  const { items, rewards }: Catalog = await (
    await page.request.get(`${base}/api/shop`)
  ).json();
  const seedling = items.find((item) => item.id === "goiabeira");
  if (!seedling) throw Error("Goiabeira ausente no catálogo");
  execFileSync(
    "docker",
    [
      "compose",
      "-p",
      project,
      "-f",
      "compose.yaml",
      "exec",
      "-T",
      "postgres",
      "psql",
      "-U",
      "terreiro",
      "-d",
      "terreiro",
      "-v",
      "ON_ERROR_STOP=1",
      "-v",
      `id=${user.id}`,
      "-v",
      `xp=${rewards[seedling.level - 1].xpRequired}`,
    ],
    {
      cwd: fileURLToPath(new URL("../../../Terreno Games/", import.meta.url)),
      input:
        "UPDATE farms SET xp=:'xp'::integer, coins=10000 WHERE user_id=:'id'::uuid;",
    },
  );
  const sync = async () => {
    await expect(page.locator("#connection")).toHaveText("Sincronizado");
    await page.locator("#whole-view").click();
  };
  await page.goto(`${base}/#fazenda`);
  await sync();
  await page.locator("#shop").click();
  await page.locator("[data-category=arvores]").click();
  await page.locator("[data-buy=goiabeira]").click();
  await expect(page.locator("#coins")).toHaveText(
    String(10000 - seedling.price),
  );
  await page.keyboard.press("Escape");
  const scene = page.locator(".scene");
  const trees = ["Macieira", "Coqueiro", "Mangueira", "Goiabeira"];
  const tree = (slot: number) =>
    page.locator(`button[data-kind="${trees[slot].toLowerCase()}"]`);
  const col = 4,
    row = 1;
  async function drag(index: number, slot: number, valid = true) {
    const target = tree(index);
    const box = await scene.boundingBox();
    if (!box) throw Error("Cena invisível");
    const { cameraX, cameraY, cameraScale } = await scene.evaluate(
      (el: HTMLElement) => el.dataset,
    );
    const x = col + (slot & 1 ? 0.25 : -0.25),
      y = row + (slot & 2 ? 0.25 : -0.25);
    await target.hover();
    await page.mouse.down();
    await page.mouse.move(
      box.x + Number(cameraX) + (x - y) * 77 * Number(cameraScale),
      box.y + Number(cameraY) + (x + y) * 32 * Number(cameraScale),
      { steps: 7 },
    );
    await expect(scene).toHaveAttribute(
      "data-drag",
      valid ? "valid" : "blocked",
    );
    await page.mouse.up();
    if (valid) {
      await expect(target).toHaveAttribute("data-col", String(col));
      await expect(target).toHaveAttribute("data-row", String(row));
      await expect(target).toHaveAttribute("data-slot", String(slot));
    }
  }
  for (const i of trees.keys()) await drag(i, i);
  await drag(2, 1, false);
  await page.reload();
  await sync();
  await expect(
    page.locator(`[data-col="${col}"][data-row="${row}"][data-slot]`),
  ).toHaveCount(4);
  for (const i of trees.keys()) {
    await expect(tree(i)).toHaveAttribute("data-slot", String(i));
    await tree(i).click();
    await expect(page.locator(".game-panel h2")).toHaveText(trees[i]);
    await page.keyboard.press("Escape");
  }
  await tree(2).click({ button: "right" });
  await expect(tree(2)).toHaveAttribute("data-production-ready", "false", {
    timeout: 12000,
  });
  await expect(tree(0)).toHaveAttribute("data-production-ready", "true");
  await expect(tree(1)).toHaveAttribute("data-production-ready", "true");
  const { farm } = await (await page.request.get(`${base}/api/farm`)).json();
  expect(farm.products).toMatchObject({ manga: 1 });
});
