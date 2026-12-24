import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { shopCatalog } from "./catalog.ts";
import { expect, prepareFarm, test, testUrl } from "./platform.ts";

test("nível 60, compra de pacote, colheita e preparo em lote", async ({
  page,
}) => {
  const project = process.env.ROCA_TEST_COMPOSE;
  if (!project) return test.skip(true, "Requer o banco descartável de testes.");
  const base = testUrl();
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const { user } = await (
    await page.request.post(`${base}/api/register`, {
      data: {
        name: "Joana",
        email: `maquinas-${crypto.randomUUID()}@example.test`,
        password: "0185",
      },
    })
  ).json();
  const { rewards, item } = await shopCatalog(page);
  const pitayaPrice = item("pitaya").price;
  const remainingNotes = 100 - pitayaPrice - item("gasolina").price;
  const fuelPrice = item("gasolina").coinPrice;
  expect(fuelPrice).toBe(350);
  const machineBudget =
    item("arador").price + item("colheitadeira").price + 140;
  expect(rewards).toHaveLength(100);
  expect(rewards[99].xpRequired).toBe(367559);
  expect(rewards[99].greenCoins).toBe(101);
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
      `xp=${rewards[59].xpRequired}`,
    ],
    {
      cwd: fileURLToPath(new URL("../../../Terreno Games/", import.meta.url)),
      input: `UPDATE farms SET xp=:'xp'::integer, coins=${machineBudget + Number(fuelPrice)}, green_coins=100,
          plots=jsonb_set(jsonb_set(plots,'{4}',(plots->0)||'{"id":4,"row":1,"col":0}'::jsonb),
          '{5}',(plots->0)||'{"id":5,"row":1,"col":1}'::jsonb)
          WHERE user_id=:'id'::uuid;`,
    },
  );
  await page.goto(`${base}/#fazenda`);
  await expect(page.locator("#connection")).toHaveText("Sincronizado");
  await page.locator("#book").click();
  await page.locator("[data-book-tab=levels]").click();
  await expect(page.locator(".level-track [data-level]")).toHaveCount(100);
  await expect(
    page.locator(".level-track [aria-current=step]"),
  ).toHaveAttribute("data-level", "60");
  await expect(page.locator(".level-track [data-level='45']")).toContainText(
    "Acerola",
  );
  await page.keyboard.press("Escape");
  await page.locator("#shop").click();
  await expect(page.locator(".machine-stats")).toHaveCount(12);
  const largeMachine = page
    .locator(".ware")
    .filter({ has: page.locator("[data-buy=colheitadeira]") });
  await expect(
    largeMachine.locator(".machine-stats [role=img]").first(),
  ).toHaveAccessibleName(/1 galão/);
  await expect(
    largeMachine.locator(".machine-stats [role=img]").last(),
  ).toHaveAccessibleName(/9 canteiros/);
  for (const id of ["carambola", "lichia", "uva"]) {
    await expect(page.locator(`[data-buy=${id}]`)).toHaveAttribute(
      "data-currency",
      "coins",
    );
  }
  const pitaya = page
    .locator(".ware")
    .filter({ has: page.locator("[data-buy=pitaya]") });
  await expect(pitaya.locator(".pack-size")).toHaveText(
    "Pacote de 15 sementes",
  );
  await expect(pitaya.locator(".offer-level")).toContainText("Rara");
  await page.locator("[data-buy=pitaya]").click();
  await expect(page.locator("#green-coins")).toHaveText(
    String(100 - pitayaPrice),
  );
  await page.locator("[data-buy=gasolina]").click();
  await expect(page.locator("#green-coins")).toHaveText(
    String(100 - pitayaPrice - item("gasolina").price),
  );
  await page
    .getByRole("button", { name: "Comprar 1 galão por 350 moedas" })
    .click();
  await expect(page.locator("#green-coins")).toHaveText(String(remainingNotes));
  await expect(page.locator("#coins")).toHaveText(String(machineBudget));
  await page.locator("[data-buy=arador]").click();
  await expect(page.locator("#coins")).toHaveText(
    String(machineBudget - item("arador").price),
  );
  await page.locator("[data-buy=colheitadeira]").click();
  await expect(page.locator("#coins")).toHaveText("140");
  const unowned = page
    .locator(".ware")
    .filter({ has: page.locator("[data-buy=fertilizador-4]") });
  await expect(unowned.locator("button")).toBeDisabled();
  await expect(unowned.locator("button")).not.toHaveAccessibleName(/Falta/);
  await expect(unowned.locator(".offer-note")).toBeEmpty();
  await expect(
    unowned.locator(".machine-stats [role=img]").last(),
  ).toHaveAccessibleName(/4 canteiros/);
  await page.locator("[data-machine=colheitadeira]").click();
  const first = page.locator('[data-plot="0"]');
  const insufficient = page.locator('[data-plot="2"]');
  await insufficient.hover();
  await expect(page.locator(".scene")).toHaveAttribute("data-targets", "2");
  await insufficient.click();
  await expect(page.locator("#tool-hint")).toContainText("2 galões");
  await first.hover();
  await expect(page.locator(".scene")).toHaveAttribute("data-targets", "4");
  if (process.env.ROCA_CAPTURES)
    await page.screenshot({
      path: "../Minha Roça, Minha Vida/docs/art/colheitadeira.png",
    });
  await first.click();
  await expect(page.locator("#coins")).toHaveText(
    String(140 + 10 * (3 * item("mirtilo").reward + item("cenoura").reward)),
  );
  await expect(page.locator("#green-coins")).toHaveText(String(remainingNotes));
  await expect(first).toHaveAccessibleName(/esgotada/);
  await page.locator("#book").click();
  await page.locator("[data-machine=arador]").click();
  await first.click();
  await expect(first).toHaveAccessibleName(/Livre/);
  await expect(page.locator("#tool-hint")).toContainText("0 galões");
  await page.locator("#book").click();
  await expect(page.locator(".inventory")).toContainText("Pitaya × 15");
  await expect(page.locator(".inventory")).not.toContainText("Gasolina × 1");
  await page.locator("[data-use-seed=pitaya]").click();
  for (const id of [0, 1, 2]) await page.locator(`[data-plot="${id}"]`).click();
  await expect(page.locator('[data-plot="2"]')).toHaveAccessibleName(/Pitaya/, {
    timeout: 10000,
  });
  await page.reload();
  await expect(page.locator("#green-coins")).toHaveText(String(remainingNotes));
  await page.locator("#book").click();
  await expect(page.locator(".inventory")).toContainText("Pitaya × 12");
  await page.keyboard.press("Escape");
  await page.locator("#shop").click();
  const mutant = page
    .locator(".ware")
    .filter({ has: page.locator("[data-buy=mutante]") });
  await expect(mutant.locator(".offer-production")).toContainText(
    String(item("mutante").xp),
  );
  await expect(mutant.locator("[data-buy=mutante]")).toHaveAttribute(
    "data-currency",
    "greenCoins",
  );
  await mutant.locator("[data-buy=mutante]").click();
  await expect(page.locator("#green-coins")).toHaveText(String(remainingNotes));
  await page.locator('[data-plot="3"]').click();
  await expect(page.locator("#green-coins")).toHaveText(
    String(remainingNotes - item("mutante").price),
    {
      timeout: 8500,
    },
  );
  const { farm } = await (await page.request.get(`${base}/api/farm`)).json();
  const crop = farm.plots[3];
  expect(crop.crop).toBe("mutante");
  expect(Date.parse(crop.readyAt) - Date.parse(crop.plantedAt)).toBe(
    72 * 3600 * 1000,
  );
  expect(errors).toEqual([]);
});

test("cultivador 4×4 semeia dezesseis campos com um galão", async ({
  page,
}) => {
  if (!process.env.ROCA_TEST_COMPOSE)
    return test.skip(true, "Requer banco descartável");
  const base = testUrl();
  const { user } = await (
    await page.request.post(`${base}/api/register`, {
      data: {
        name: "Rita",
        email: `${crypto.randomUUID()}@example.test`,
        password: "0456",
      },
    })
  ).json();
  const { item } = await shopCatalog(page);
  prepareFarm(
    user.id,
    "xp=350000, coins=2000000, plots=(SELECT jsonb_agg(jsonb_build_object('id',i,'col',i%4,'row',i/4,'crop',null,'rotAt',null,'readyAt',null,'plantedAt',null) ORDER BY i) FROM generate_series(0,15) i)",
  );
  await page.goto(`${base}/#fazenda`);
  await page.locator("#shop").click();
  await expect(page.locator("[data-buy=curral]")).toBeEnabled();
  await page
    .getByRole("button", { name: "Comprar 1 galão por 350 moedas" })
    .click();
  await expect(page.locator("#coins")).toHaveText("1999650");
  await page.locator("[data-buy=cultivador-16]").click();
  await page.locator("[data-machine=cultivador-16]").click();
  await page.locator("[data-seed=cenoura]").click();
  const first = page.locator('[data-plot="0"]');
  await first.hover();
  await expect(page.locator(".scene")).toHaveAttribute("data-targets", "16");
  await first.click();
  await expect(page.locator('[data-plot="15"]')).toHaveAccessibleName(
    /Cenoura/,
  );
  await expect(page.locator("#coins")).toHaveText(
    String(1999650 - item("cultivador-16").price - 16 * item("cenoura").price),
  );
  await expect(page.locator("#tool-hint")).toContainText("0 galões");
  await page.keyboard.press("Escape");
  await page.locator("#shop").click();
  await page.locator("[data-category=construcoes]").click();
  await page.locator("[data-buy=curral]").click();
  await expect(page.locator("#coins")).toHaveText(
    String(
      1999650 -
        item("cultivador-16").price -
        16 * item("cenoura").price -
        item("curral").price,
    ),
  );
  const { farm } = await (await page.request.get(`${base}/api/farm`)).json();
  expect(
    farm.objects.filter((o: { kind: string }) => o.kind === "curral"),
  ).toHaveLength(2);
});
