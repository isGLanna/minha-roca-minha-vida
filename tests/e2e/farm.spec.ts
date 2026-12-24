import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import type { Locator, Page } from "@farm-playwright";
import {
  harvestCountdown,
  stage,
} from "../../client/src/systems/farming/crops.ts";
import { shopCatalog } from "./catalog.ts";
import { expect, prepareFarm, test, testUrl } from "./platform.ts";

declare global {
  interface Window {
    gameSocket: WebSocket;
    collections: { id: string; col: number; row: number }[];
    times: number[];
    clicked: number;
    workLog: { event: "send" | "ack"; plot: number; time: number }[];
  }
}
test("loja, caderno, terreno inteiro e sessão recuperada em outra janela", async ({
  page,
  request,
  browser,
}) => {
  const { item, items } = await shopCatalog(page);
  const balance = String(40 - 2 * item("cenoura").price);
  const base = testUrl();
  const res = await request.post(`${base}/api/register`, {
    data: {
      name: "Lia",
      email: `loja-${crypto.randomUUID()}@example.test`,
      password: "senha-do-teste",
    },
  });
  expect(res.status()).toBe(201);
  expect((await res.json()).user.id).toMatch(
    /^[a-f0-9]{8}-[a-f0-9]{4}-7[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/,
  );
  const { cookies } = await request.storageState();
  expect(
    cookies.find((c) => c.name === "roca_session")?.expires,
  ).toBeGreaterThan(Date.now() / 1000 + 24 * 3600);
  await page.context().addCookies(cookies);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(`${base}/#fazenda`);
  await expect(page.locator("#connection")).toHaveText("Sincronizado");
  await page.getByRole("button", { name: "Visão inteira do terreno" }).click();
  await expect(page.locator(".game-board")).toHaveClass(/world-view/);
  await page.getByRole("button", { name: "Loja", exact: true }).click();
  await expect(page.locator(".ware")).toHaveCount(items.length);
  const categories = page.getByRole("navigation", {
    name: "Categorias da loja",
  });
  await expect(categories.getByRole("button")).toHaveCount(8);
  await expect(page.locator('.price[data-currency="greenCoins"]')).toHaveCount(
    items.filter((offer) => offer.currency === "greenCoins").length,
  );
  await expect(page.locator('.price[data-currency="coins"]')).toHaveCount(
    items.filter((offer) => offer.currency === "coins").length,
  );
  await categories.getByRole("button", { name: "Decorações" }).click();
  await expect(page.locator(".ware:visible")).toHaveCount(5);
  await page.locator('[data-buy="cerca"]').click();
  await expect(page.locator(".shop-message")).toContainText("adquirido");
  await categories.getByRole("button", { name: "Sementes" }).click();
  await expect(page.locator(".ware:visible")).toHaveCount(40);
  const starterSeeds = page.locator(".ware:visible .price:enabled");
  await expect(starterSeeds).toHaveCount(2);
  await expect(starterSeeds.nth(0)).toHaveAttribute("data-buy", "mirtilo");
  await expect(starterSeeds.nth(1)).toHaveAttribute("data-buy", "cenoura");
  await expect(page.locator(".ware").first()).toContainText("XP");
  await expect(page.locator(".ware").first()).toContainText("10 un. ×");
  await expect(page.locator(".game-panel")).not.toContainText("Lucro por dia");
  await expect(page.locator('[data-buy="mutante"]')).toBeDisabled();
  await expect(page.locator('[data-buy="uva"]')).toBeDisabled();
  await expect(page.locator(".ware.locked .item-lock").first()).toBeVisible();
  await page.locator('[data-buy="cenoura"]').click();
  await expect(page.locator(".game-panel")).toBeHidden();
  await expect(page.locator(".plot-buttons")).toHaveAttribute(
    "data-hand",
    "cenoura",
  );
  await expect(page.locator("#coins")).toHaveText("40");
  await expect(page.locator("#green-coins")).toHaveText("4");
  for (const id of [2, 3]) await page.locator(`[data-plot="${id}"]`).click();
  await expect(page.locator(".scene")).toHaveAttribute("data-queue", /[23]/);
  await expect(page.locator("#coins")).toHaveText(balance, { timeout: 10000 });
  for (const id of [2, 3])
    await expect(page.locator(`[data-plot="${id}"]`)).toHaveAccessibleName(
      /Cenoura/i,
    );
  await page.keyboard.press("Escape");
  await expect(page.locator(".plot-buttons")).toHaveAttribute("data-hand", "");
  await page.locator("#book").click();
  await expect(page.locator(".inventory")).toContainText("Cerca de lascas × 1");
  await expect(page.locator(".inventory")).not.toContainText("Cenoura");
  await expect(page.locator(".level-line")).toHaveText("Nível 1 · 0 XP");
  await expect(page.locator('[data-sell="gasolina"]')).toHaveCount(0);
  await expect(page.locator("#coins")).toHaveText(balance);
  await page.getByRole("button", { name: "Fechar janela" }).click();
  await page.getByRole("button", { name: "Voltar aos canteiros" }).click();
  const again = await browser.newContext({
    storageState: await page.context().storageState(),
  });
  try {
    const reopened = await again.newPage();
    await reopened.goto(`${base}/#fazenda`);
    await expect(reopened.locator("#nome-conta")).toHaveText("Lia");
    await expect(reopened.locator("#green-coins")).toHaveText("4");
    await expect(reopened.locator("#coins")).toHaveText(balance);
    await expect(reopened.locator('[data-plot="2"]')).toHaveAttribute(
      "aria-label",
      /Cenoura/,
    );
    await reopened.locator("#wallet-green").click();
    await expect(reopened.locator(".hud-wallet[data-tooltip]")).toHaveCount(0);
    await expect(reopened.locator(".packs button strong")).toHaveText([
      "10 notas",
      "25 notas",
      "50 notas",
      "100 notas",
    ]);
    await expect(reopened.locator(".packs button span")).toHaveText([
      "R$ 2,49",
      "R$ 4,90",
      "R$ 8,90",
      "R$ 15,90",
    ]);
    await expect(reopened.locator(".packs button").first()).toBeDisabled();
  } finally {
    await again.close();
  }
  expect(errors).toEqual([]);
});

test("recupera o estado confirmado após a queda da conexão", async ({
  page,
  request,
}) => {
  const { item } = await shopCatalog(page);
  const berry = item("mirtilo");
  const afterHarvest = String(40 + 10 * berry.reward);
  const base = testUrl();
  const email = `retorno-${crypto.randomUUID()}@example.test`;
  const response = await request.post(`${base}/api/register`, {
    data: { name: "Ana", email, password: "senha-de-teste-12" },
  });
  expect(response.status()).toBe(201);
  prepareFarm((await response.json()).user.id, "xp=182");
  const { cookies } = await request.storageState();
  await page.context().addCookies(cookies);
  // A interrupção simulada fecha o socket real. A retomada usa a rede e o banco reais.
  await page.addInitScript(() => {
    const NativeSocket = window.WebSocket;
    window.WebSocket = class extends NativeSocket {
      constructor(...args: ConstructorParameters<typeof WebSocket>) {
        super(...args);
        window.gameSocket = this;
      }
    };
  });
  await page.goto(`${base}/#fazenda`);
  await expect(page.locator("#connection")).toHaveText("Sincronizado");
  await page.locator('[data-plot="0"]').click({ button: "right" });
  await expect(page.locator("#coins")).toHaveText(afterHarvest);
  await page.evaluate(() => window.gameSocket.close());
  await expect(page.locator("#connection")).toHaveText("Reconectando");
  await expect(page.locator("#connection")).toHaveText("Sincronizado");
  await expect(page.locator("#coins")).toHaveText(afterHarvest);
  await expect(page.locator('[data-plot="0"]')).toHaveAttribute(
    "aria-label",
    /esgotada/i,
  );
  await page.locator("#nav-jogos").click();
  await page.locator('.game-card a[href="#fazenda"]').click();
  await expect(page.locator("#connection")).toHaveText("Sincronizado");
  await expect(page.locator("#coins")).toHaveText(afterHarvest);
});

test("visita, catálogo e seleção por teclado em tela estreita", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`${testUrl()}/#fazenda`);
  await expect(page.getByText("Fazenda de visita")).toBeVisible();
  await page.locator("#whole-view").click();
  await expect(page.locator("[data-plot]")).toHaveCount(12);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBeTruthy();
  await page.getByRole("button", { name: "Guia de cultivo" }).click();
  await expect(
    page.getByRole("heading", { name: "Da semente à colheita" }),
  ).toBeVisible();
  await page.getByText("Rendimento de cada cultura").click();
  await expect(page.getByRole("table")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(
    page.getByRole("button", { name: "Guia de cultivo" }),
  ).toBeFocused();
  await page.locator("#seed-picker").click();
  await expect(page.locator('[data-seed="milho"]')).toBeDisabled();
  await page.locator('[data-seed="cenoura"]').focus();
  await page.keyboard.press("Space");
  await expect(page.locator("#seed-picker")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await page.locator('[data-plot="2"]').click();
  await expect(page.getByRole("dialog")).toContainText(
    "Entrar no Terreno Game",
  );
  await page.keyboard.press("Escape");
  await page.locator("#nav-jogos").click();
  await page.locator('.game-card a[href="#fazenda"]').click();
  await expect(page.getByText("Fazenda de visita")).toBeVisible();
});

test("conta planta e colhe uma safra real, sincroniza abas e recupera o personagem", async ({
  context,
  page,
}) => {
  const { item } = await shopCatalog(page);
  const berry = item("mirtilo");
  const afterHarvest = String(40 + 10 * berry.reward);
  const corn = item("milho");
  const afterPlanting = 40 + 10 * berry.reward - corn.price;
  const email = `jogador-${crypto.randomUUID()}@example.test`,
    password = "0426";
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(`${testUrl()}/#fazenda`);
  await expect(page.locator('[data-plot="0"]')).toHaveAttribute(
    "aria-label",
    /Mirtilo/,
  );
  if (process.env.ROCA_CAPTURA)
    await page.screenshot({ path: process.env.ROCA_CAPTURA, fullPage: true });
  await page.locator("#conta").click();
  await page.getByRole("button", { name: "Criar uma conta" }).click();
  await page.getByLabel("Nome de jogador").fill("Bia");
  await page.getByLabel("E-mail").fill(email);
  await page.getByLabel("Senha", { exact: true }).fill(password);
  const other = await context.newPage();
  await other.goto(`${testUrl()}/#fazenda`);
  await expect(other.locator("#land-name")).toHaveText("Fazenda de visita");
  await page.getByRole("button", { name: "Criar conta e jogar" }).click();
  await expect(page.locator("#connection")).toHaveText("Sincronizado");
  await expect(other.locator("#connection")).toHaveText("Sincronizado");
  await page.locator('[data-plot="0"]').click({ button: "right" });
  await expect(other.locator("#coins")).toHaveText(afterHarvest);
  const gain = page.locator(".harvest-gain");
  await expect(gain.locator(".gain-xp")).toContainText(String(berry.xp));
  await expect(gain.locator(".gain-gold")).toContainText(
    String(10 * berry.reward),
  );
  const lot = page.locator('[data-plot="0"]');
  await expect(lot).toHaveAttribute("data-stage", "depleted");
  await lot.hover();
  await expect(page.locator(".plot-buttons")).toHaveAttribute(
    "data-cursor",
    "till",
  );
  await lot.click();
  await page
    .getByRole("button", { name: "Arar com a pá", exact: true })
    .click();
  await expect(lot).toHaveAttribute("data-stage", "empty");
  const { user } = await (
    await page.request.get(`${testUrl()}/api/session`)
  ).json();
  // O adubo só é vendido a partir do nível 4.
  prepareFarm(user.id, "xp=182");
  await page.reload();
  await expect(page.locator("#level")).toContainText("182 XP");
  await page.locator("#shop").click();
  await page.locator("[data-category=insumos]").click();
  await page.locator("[data-buy=adubo]").click();
  await expect(page.locator("#green-coins")).toHaveText("4");
  await expect(page.locator("#coins")).toHaveText(afterHarvest);
  await page.keyboard.press("Escape");
  await page.locator("#book").click();
  await page.locator("[data-use-fertilizer=adubo]").click();
  await lot.hover();
  await expect(page.locator(".plot-buttons")).toHaveAttribute(
    "data-cursor",
    "fertilize",
  );
  await lot.click();
  await expect(lot).toHaveAttribute("data-fertilized", "true");
  await page.locator("#seed-picker").click();
  await page.locator('[data-seed="milho"]').click();
  await page.locator('[data-plot="0"]').click();
  await expect(other.locator("#coins")).toHaveText(String(afterPlanting));
  await expect(other.locator('[data-plot="0"]')).toHaveAttribute(
    "aria-label",
    /Milho/i,
  );
  await page.locator("#character").click();
  await expect(page.locator("#connection")).toBeHidden();
  const editorButtons = page.locator(".character-sheet").getByRole("button");
  await expect(editorButtons).toHaveCount(1);
  await page.getByRole("radio", { name: "Feminino" }).check();
  await expect(editorButtons).toHaveCount(1);
  await expect(page.locator(".shape-list input")).toHaveCount(3);
  await page.getByRole("radio", { name: "Coração" }).check();
  await page.getByRole("radio", { name: "Ondulado" }).check();
  await page.getByRole("radio", { name: "Rosa", exact: true }).check();
  await page.getByRole("radio", { name: "Óculos" }).check();
  await page
    .getByRole("group", { name: "Camisa" })
    .getByRole("radio", { name: "Azul" })
    .check();
  await page.getByRole("radio", { name: "Sem acessório" }).check();
  await page.getByRole("button", { name: "Salvar personagem" }).click();
  await expect(page.getByRole("dialog")).not.toBeVisible();
  await page.locator("#conta").click();
  await page.getByRole("button", { name: "Sair da conta" }).click();
  await expect(other.locator("#land-name")).toHaveText("Fazenda de visita");
  await page.locator("#conta").click();
  await page.getByLabel("E-mail").fill(email);
  await page.getByLabel("Senha", { exact: true }).fill(password);
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Entrar", exact: true })
    .click();
  await expect(page.locator("#coins")).toHaveText(String(afterPlanting));
  await page.locator("#character").click();
  await expect(
    page.getByRole("radio", { name: "Rosa", exact: true }),
  ).toBeChecked();
  await expect(page.getByRole("radio", { name: "Óculos" })).toBeChecked();
  await expect(page.getByRole("radio", { name: "Coração" })).toBeChecked();
  await expect(page.getByRole("radio", { name: "Feminino" })).toBeChecked();
  await expect(page.getByRole("radio", { name: "Ondulado" })).toBeChecked();
  await expect(
    page
      .getByRole("group", { name: "Camisa" })
      .getByRole("radio", { name: "Azul" }),
  ).toBeChecked();
  await expect(
    page.getByRole("radio", { name: "Sem acessório" }),
  ).toBeChecked();
  const skinColor = page.getByLabel("Cor da pele em RGB");
  const shirtColor = page.getByLabel("Cor da roupa em RGB");
  await expect(skinColor).toHaveValue("#ff91c4");
  await expect(shirtColor).toHaveValue("#3f6d8b");
  await skinColor.fill("#381c12");
  await shirtColor.fill("#00ceff");
  await expect(page.getByText("RGB 56, 28, 18")).toBeVisible();
  await expect(page.getByText("RGB 0, 206, 255")).toBeVisible();
  await page.getByRole("button", { name: "Salvar personagem" }).click();
  await expect(page.getByRole("dialog")).not.toBeVisible();
  await page.reload();
  await expect(page.locator("#connection")).toHaveText("Sincronizado");
  await page.locator("#character").click();
  await expect(skinColor).toHaveValue("#381c12");
  await expect(shirtColor).toHaveValue("#00ceff");
  await page.keyboard.press("Escape");
  prepareFarm(
    user.id,
    `plots=jsonb_set(plots,'{0}',(plots->0) || jsonb_build_object('plantedAt', now()-interval '32 hours', 'readyAt', now()-interval '1 second', 'rotAt', now()+interval '32 hours'))`,
  );
  await page.reload();
  await expect(page.locator('[data-plot="0"]')).toHaveAttribute(
    "aria-label",
    /Milho.*(madur|colher|pront)/i,
    { timeout: 55000 },
  );
  await page.locator('[data-plot="0"]').click({ button: "right" });
  await expect(page.locator("#coins")).toHaveText(
    String(afterPlanting + 13 * corn.reward),
  );
  await expect(page.locator("#green-coins")).toHaveText("4");
  await expect(lot).toHaveAttribute("data-fertilized", "false");
  await expect(lot).toHaveAttribute("data-stage", "depleted");
  await expect(page.locator("#level")).toContainText(`${182 + corn.xp} XP`);
  expect(errors).toEqual([]);
});
test("pá, personagem, objetos, zoom e expansão pelas duas bordas inferiores", async ({
  page,
  request,
  context,
}) => {
  const { items } = await shopCatalog(page);
  const base = testUrl();
  const res = await request.post(`${base}/api/register`, {
    data: {
      name: "Nina",
      email: `mundo-${crypto.randomUUID()}@example.test`,
      password: "senha-dos-canteiros",
    },
  });
  expect(res.status()).toBe(201);
  prepareFarm((await res.json()).user.id, "xp=1230,green_coins=12");
  await context.addCookies((await request.storageState()).cookies);
  const other = await context.newPage();
  await Promise.all([
    page.goto(`${base}/#fazenda`),
    other.goto(`${base}/#fazenda`),
  ]);
  await expect(page.locator("#connection")).toHaveText("Sincronizado");
  await expect(other.locator("#connection")).toHaveText("Sincronizado");
  const scene = page.locator(".scene"),
    field = page.locator(".plot-buttons");
  const zoom = await scene.getAttribute("data-zoom");
  await expect(page.locator("#zoom-in,#zoom-out")).toHaveCount(0);
  await page.locator('[data-plot="0"]').hover();
  const anchor = await page.locator('[data-plot="0"]').boundingBox();
  await page.mouse.wheel(0, -120);
  await expect
    .poll(async () => Number(await scene.getAttribute("data-zoom")))
    .toBeGreaterThan(Number(zoom));
  const enlarged = await page.locator('[data-plot="0"]').boundingBox();
  if (!anchor || !enlarged) throw Error("Canteiro invisível");
  expect(
    Math.abs(anchor.x + anchor.width / 2 - enlarged.x - enlarged.width / 2),
  ).toBeLessThan(2);
  await page.mouse.wheel(0, 120);
  await expect
    .poll(async () => Number(await scene.getAttribute("data-zoom")))
    .toBeCloseTo(Number(zoom));
  await page.locator("#whole-view").click();
  const objects = page.locator("[data-object]");
  await expect(objects).toHaveCount(5);
  for (const [kind, label] of [
    ["estabulo", "Estábulo"],
    ["curral", "Curral"],
  ]) {
    const target = page.locator(`button[data-kind="${kind}"]`);
    await target.focus();
    await page.keyboard.press("Enter");
    await expect(
      page.getByRole("heading", { name: label, exact: true }),
    ).toBeVisible();
    await page.keyboard.press("Escape");
  }
  await page.reload();
  await expect(page.locator("#connection")).toHaveText("Sincronizado");
  await page.locator("#whole-view").click();
  await expect(page.locator("#tool-walk, #tool-fertilize")).toHaveCount(0);
  await field.focus();
  await page.keyboard.press("ArrowRight");
  await expect(scene).toHaveAttribute("data-player-col", "1");
  const before = await page.locator("[data-plot]").count();
  await page.locator("#tool-till").click();
  await field.focus();
  await page.keyboard.press("Enter");
  await expect(other.locator("[data-plot]")).toHaveCount(before + 1);
  await expect(
    page.locator("#expand-land,[data-direction=north],[data-direction=west]"),
  ).toHaveCount(0);
  const preview = page.locator(".edge-preview");
  const layer = page.locator(".expansion-layer");
  await expect(layer.locator(".land-edge")).toHaveCount(2);
  for (const [dir, size, result] of [
    ["south", "8 × 8 → 8 × 10", "8 × 10"],
    ["east", "8 × 10 → 10 × 10", "10 × 10"],
  ]) {
    const edge = layer.locator(`[data-direction="${dir}"]`);
    await edge.hover();
    await expect(preview).toContainText(size);
    await expect(layer).toHaveAttribute("data-preview", dir);
    if (process.env.ROCA_CAPTURES && dir === "south")
      await page.screenshot({
        path: "../Minha Roça, Minha Vida/docs/art/vista-expansao.png",
      });
    await edge.click();
    await page
      .locator('[data-panel="expansion"] [data-currency="greenCoins"]')
      .click();
    await expect(layer).toHaveAttribute("data-size", result);
    await page.mouse.move(0, 0);
  }
  await expect(layer).toBeHidden();
  await expect(preview).toBeHidden();
  await other.reload();
  await other.locator("#book").click();
  await expect(other.locator(".field-count")).toHaveText(
    "10 × 10 quadrados · 13 canteiros preparados",
  );
  await page.bringToFront();
  // A projeção das duas células vizinhas localiza o centro da nova faixa inferior esquerda no Canvas.
  const position = await page.evaluate(() => {
    const center = (id: number) => {
      const r = document
        .querySelector(`[data-plot="${id}"]`)
        ?.getBoundingClientRect();
      if (!r) throw Error("Canteiro ausente");
      return [r.x + r.width / 2, r.y + r.height / 2];
    };
    const origin = center(0),
      east = center(1),
      south = center(4);
    return origin.map((v, i) => v + 2 * (east[i] - v) + 6 * (south[i] - v));
  });
  await page.locator("#tool-till").click();
  await page.mouse.click(position[0], position[1]);
  await expect(
    page.locator('[data-plot][data-col="2"][data-row="6"]'),
  ).toHaveCount(1, { timeout: 15000 });
  await expect(other.locator(".field-count")).toHaveText(
    "10 × 10 quadrados · 14 canteiros preparados",
  );
  await page.locator("#settings").click();
  await expect(page.locator(".game-panel")).toHaveAttribute(
    "aria-modal",
    "false",
  );
  await page.locator("#game-glow").uncheck();
  await page.locator("#game-hints").uncheck();
  await page.reload();
  await expect(page.locator(".game-board")).toHaveClass(/muted-effects/);
  await expect(page.locator(".game-board")).toHaveClass(/hide-hints/);
  await page.locator("#guide").click();
  await page.locator("#shop").click();
  await expect(page.locator(".ware")).toHaveCount(items.length);
  await expect(page.locator("dialog:modal")).toHaveCount(0);
  await other.close();
});
test("contagem da colheita conserva os segundos em minutos exatos", () => {
  expect(harvestCountdown(28 * 60_000)).toBe("28 min 0 s");
  expect(harvestCountdown(3_600_000)).toBe("1 h 0 min 0 s");
  expect(harvestCountdown(1)).toBe("1 s");
  expect(harvestCountdown(0)).toBe("0 s");
  expect(harvestCountdown(-5000)).toBe("0 s");
});

test("transições nos cinco estágios e borda exata do apodrecimento", () => {
  const plantedAt = "2026-01-01T00:00:00.000Z";
  for (const growth of [45000, 30 * 3600000]) {
    const start = Date.parse(plantedAt),
      due = start + growth,
      rot = due + Math.max(12 * 3600000, growth);
    const plot = {
      id: 0,
      col: 0,
      row: 0,
      needsTilling: false,
      fertilized: false,
      crop: "milho",
      plantedAt,
      readyAt: new Date(due).toISOString(),
      rotAt: new Date(rot).toISOString(),
    };
    expect(
      [
        start,
        start + growth / 3,
        start + (2 * growth) / 3,
        due,
        rot - 1,
        rot,
      ].map((t) => stage(plot, t)),
    ).toEqual(["seed", "growing1", "growing2", "ready", "ready", "rotten"]);
  }
});

test("a pá recupera uma safra vencida sem alterar a carteira", async ({
  page,
  request,
}) => {
  const project = process.env.ROCA_TEST_COMPOSE;
  if (!project)
    return test.skip(
      true,
      "A preparação da safra usa o banco descartável criado pela suíte.",
    );
  const base = testUrl();
  const reg = await request.post(`${base}/api/register`, {
    data: {
      name: "Cris",
      email: `safra-${crypto.randomUUID()}@example.test`,
      password: "senha-dos-canteiros",
    },
  });
  expect(reg.status()).toBe(201);
  const { user } = await reg.json();
  const sql = `UPDATE farms SET plots=jsonb_set(plots,'{0}',(plots->0) || jsonb_build_object(
    'plantedAt', now()-interval '13 hours 20 minutes', 'readyAt', now()-interval '13 hours', 'rotAt', now()-interval '1 hour')) WHERE user_id=:'jogador'::uuid;`;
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
      `jogador=${user.id}`,
    ],
    {
      cwd: fileURLToPath(new URL("../../../Terreno Games/", import.meta.url)),
      input: sql,
      encoding: "utf8",
    },
  );
  await page.context().addCookies((await request.storageState()).cookies);
  await page.goto(`${base}/#fazenda`);
  const plot = page.locator('[data-plot="0"]');
  await expect(plot).toHaveAttribute("aria-label", /apodrecid|podre/i);
  await page.locator("#tool-till").click();
  await plot.click();
  await expect(plot).toHaveAttribute("aria-label", /livre/i);
  await expect(page.locator("#coins")).toHaveText("40");
  await expect(page.locator("#green-coins")).toHaveText("5");
  await page.reload();
  await expect(plot).toHaveAttribute("aria-label", /livre/i);
});
test("clique direito, câmera independente e coleta presencial de frutos e ovos", async ({
  page,
  request,
}) => {
  const base = testUrl();
  const res = await request.post(`${base}/api/register`, {
    data: {
      name: "Luz",
      email: `producao-${crypto.randomUUID()}@example.test`,
      password: "senha-producao-44",
    },
  });
  expect(res.status()).toBe(201);
  const farmId = (await res.json()).user.id;
  const { item } = await shopCatalog(page);
  const budget = item("galinha").price + 30;
  prepareFarm(farmId, `xp=266,coins=${budget}`);
  await page.context().addCookies((await request.storageState()).cookies);
  await page.addInitScript(() => {
    const send = WebSocket.prototype.send;
    window.collections = [];
    WebSocket.prototype.send = function (data) {
      if (typeof data !== "string") return send.call(this, data);
      const cmd = JSON.parse(data);
      if (cmd.type === "collect") {
        const s = document.querySelector<HTMLElement>(".scene")?.dataset;
        if (!s) throw Error("Cena ausente");
        window.collections.push({
          id: cmd.object,
          col: Number(s.playerCol),
          row: Number(s.playerRow),
        });
      }
      return send.call(this, data);
    };
  });
  await page.goto(`${base}/#fazenda`);
  await expect(page.locator("#connection")).toHaveText("Sincronizado");
  await page.locator("#shop").click();
  await page.locator('[data-buy="galinha"]').click();
  await expect(page.locator("#coins")).toHaveText(String(budget));
  await page
    .locator(".scene")
    .evaluate((el: HTMLElement) => {
      const { cameraX, cameraY, cameraScale } = el.dataset;
      const rect = el.getBoundingClientRect();
      return {
        x: rect.x + Number(cameraX) + 77 * Number(cameraScale),
        y: rect.y + Number(cameraY) + 32 * 6.5 * Number(cameraScale),
      };
    })
    .then(({ x, y }) => page.mouse.click(x, y));
  await expect(page.locator("#coins")).toHaveText("30", { timeout: 12000 });
  await page.keyboard.press("Escape");
  await page.locator("#whole-view").click();
  const scene = page.locator(".scene");
  const ground = await page.evaluate(() => {
    const center = (id: number) => {
      const r = document
        .querySelector(`[data-plot="${id}"]`)
        ?.getBoundingClientRect();
      if (!r) throw Error("Canteiro ausente");
      return [r.x + r.width / 2, r.y + r.height / 2];
    };
    const o = center(0),
      south = center(4);
    return o.map((v, i) => v - 2 * (south[i] - v));
  });
  const initialRow = await scene.getAttribute("data-player-row");
  await page.mouse.click(ground[0], ground[1]);
  await page.waitForTimeout(380);
  await expect(scene).toHaveAttribute("data-player-row", initialRow ?? "");
  await page.mouse.click(ground[0], ground[1], { button: "right" });
  await expect(scene).toHaveAttribute("data-player-row", "-2", {
    timeout: 15000,
  });
  await expect(page.locator("#coins")).toHaveText("30", { timeout: 12000 });
  await page.locator('[data-kind="macieira"]').hover();
  await expect(page.locator(".plot-buttons")).toHaveAttribute(
    "data-cursor",
    "fruit",
  );
  await page.locator('[data-kind="macieira"]').click();
  await expect(page.locator(".entity-info")).toContainText("Maçã × 1");
  await page.keyboard.press("Escape");
  await page.locator('[data-kind="macieira"]').click({ button: "right" });
  await page.mouse.click(ground[0], ground[1], { button: "right" });
  await expect(scene).toHaveAttribute("data-queue", "2");
  const tree = page.locator('[data-kind="macieira"]');
  await expect(page.locator("#coins")).toHaveText(
    String(30 + item("macieira").reward),
  );
  await expect(scene).toHaveAttribute("data-player-row", "-2", {
    timeout: 15000,
  });
  expect(await page.evaluate(() => window.collections.length)).toBe(1);
  const [order] = await page.evaluate(() => window.collections);
  expect(order.id).toBe("base-macieira");
  expect(
    Math.max(Math.abs(order.col + 2), Math.abs(order.row - 1)),
  ).toBeLessThanOrEqual(1);
  await tree.click();
  await expect(page.locator(".game-panel")).toContainText("em produção");
  await page.keyboard.press("Escape");
  await page.locator("#whole-view").click();
  const start = await scene.getAttribute("data-camera-x"),
    player = await scene.getAttribute("data-player-col");
  const box = await scene.boundingBox();
  if (!box || start === null || player === null) throw Error("Cena incompleta");
  const cx = box.x + box.width / 2,
    cy = box.y + box.height / 2;
  await page.mouse.move(cx, cy);
  await page.mouse.down({ button: "middle" });
  await page.mouse.move(cx + 110, cy + 70, { steps: 12 });
  await page.mouse.up({ button: "middle" });
  await expect(scene).not.toHaveAttribute("data-camera-x", start);
  await expect(scene).toHaveAttribute("data-player-col", player);
  await page.locator("#whole-view").click();
  const hen = page.locator('[data-kind="galinha"]');
  await expect(hen).toHaveAttribute("data-slot", "4");
  await expect(hen).toHaveAttribute("data-production-ready", "false");
  // Adianta só o ovo no banco descartável, sem esperar um dia real.
  prepareFarm(
    farmId,
    `objects=(SELECT jsonb_agg(CASE WHEN obj->>'kind'='galinha' THEN jsonb_set(obj,'{production,readyAt}',to_jsonb(now()-interval '1 second')) ELSE obj END ORDER BY n) FROM jsonb_array_elements(objects) WITH ORDINALITY AS animals(obj,n))`,
  );
  await page.reload();
  await expect(hen).toHaveAttribute("data-production-ready", "true");
  await expect(hen).toHaveAccessibleName(/Ovo disponível para recolher/i);
  await hen.hover();
  await expect(page.locator(".plot-buttons")).toHaveAttribute(
    "data-cursor",
    "eggs",
  );
  await hen.click();
  await expect(page.locator(".entity-info")).toContainText("Ovo × 1");
  await page.keyboard.press("Escape");
  await hen.click({ button: "right" });
  await expect(page.locator("#coins")).toHaveText(
    String(30 + item("macieira").reward + item("galinha").reward),
    { timeout: 15000 },
  );
  await page.reload();
  await page.locator("#book").click();
  await expect(page.locator(".products")).toContainText("Maçã × 1");
  await expect(page.locator(".products")).toContainText("Ovo × 1");
});

test("amigos se visitam, acompanham o cultivo e recebem o mesmo XP", async ({
  page,
  browser,
}) => {
  const { item } = await shopCatalog(page);
  const berry = item("mirtilo");
  const afterHarvest = String(40 + 10 * berry.reward);
  const carrot = item("cenoura"),
    apple = item("macieira");
  const helper = await browser.newPage({
    viewport: { width: 1366, height: 768 },
  });
  const base = testUrl();
  const create = async (client: Page, name: string) => {
    const email = `amigos-${crypto.randomUUID()}@example.test`;
    const res = await client.request.post(`${base}/api/register`, {
      data: { name, email, password: "0123" },
    });
    expect(res.status()).toBe(201);
    await client.goto(`${base}/#fazenda`);
    await expect(client.locator("#connection")).toHaveText("Sincronizado");
    return email;
  };
  try {
    const [, email] = await Promise.all([
      create(page, "Lia"),
      create(helper, "Beto"),
    ]);
    await page.locator("#friends").click();
    await page.locator("#friend-email").fill(email);
    await page.getByRole("button", { name: "Convidar", exact: true }).click();
    await expect(helper.locator(".friend-count")).toHaveText("1");
    await helper.locator("#friends").click();
    await helper.getByRole("button", { name: /Aceitar · Lia/ }).click();
    await expect(
      page.getByRole("button", { name: /Visitar · Beto/ }),
    ).toBeVisible();
    const card = page.locator(".friend-card").filter({ hasText: "Beto" });
    await expect(card.locator(".friend-level")).toContainText("Nível 1");
    await expect(card.locator("canvas")).toBeVisible();
    await card.getByRole("button", { name: /Presentear/ }).click();
    await expect(card.locator("[data-gift-at]")).toBeDisabled();
    await expect(page.locator(".friend-feedback")).toContainText(
      "Presente enviado",
    );
    await page.keyboard.press("Escape");
    await helper.getByRole("button", { name: /Visitar · Lia/ }).click();
    await expect(helper.locator("#visit-name")).toHaveText("Fazenda de Lia");
    await expect(helper.locator("#shop")).toBeHidden();
    await expect(helper.locator("#connection")).toHaveText("Sincronizado");
    const visited = helper.locator(".scene");
    await expect(visited).toHaveAttribute("data-owner-col", "0");
    await expect(visited).toHaveAttribute("data-owner-row", "-1");
    await page.locator(".plot-buttons").press("ArrowUp");
    await expect(page.locator(".scene")).toHaveAttribute(
      "data-player-row",
      "-2",
    );
    await expect(visited).toHaveAttribute("data-owner-row", "-2");
    await expect(visited).toHaveAttribute("data-player-row", "-1");
    const crop = helper.locator('[data-plot="0"]');
    await crop.click();
    await expect(helper.locator(".entity-lines p").first()).toHaveText(
      "Colheita em 0 s",
    );
    await expect(helper.locator(".entity-info")).toContainText(
      `${berry.xp} XP cada`,
    );
    await expect(helper.locator(".entity-info")).toContainText("Apodrece em");
    await expect(page.locator("#coins")).toHaveText("40");
    await helper.keyboard.press("Escape");
    await crop.click({ button: "right" });
    await expect(page.locator("#coins")).toHaveText(afterHarvest);
    await expect(page.locator("#green-coins")).toHaveText("5");
    await expect(helper.locator("#green-coins")).toHaveText("5");
    await expect(helper.locator(".harvest-gain .gain-xp")).toContainText(
      String(berry.xp),
    );
    await expect(helper.locator(".harvest-gain .gain-gold")).toHaveCount(0);
    await expect(crop).toHaveAccessibleName(/esgotada/i);
    for (const client of [page, helper])
      await expect(client.locator("#level")).toContainText(`${berry.xp} XP`);
    await page.locator('[data-plot="0"]').click({ button: "right" });
    await expect(crop).toHaveAccessibleName(/livre/i);
    await page.locator('[data-plot="0"]').click();
    await page.getByRole("button", { name: "Escolher semente" }).click();
    await page.locator('[data-seed="cenoura"]').click();
    await expect(crop).toHaveAccessibleName(/Cenoura.*Semente/i);
    await page.locator('[data-plot="0"]').click();
    const growing = page.locator(".entity-info");
    await expect(growing.locator("canvas")).toHaveAttribute(
      "data-sprite",
      "cenoura",
    );
    await expect(growing.locator("p")).toHaveText([
      /^Colheita em /,
      `10 unidades · ${carrot.reward} moedas por unidade`,
      `Recompensa · ${10 * carrot.reward} moedas · ${carrot.xp} XP`,
    ]);
    await expect(page.locator(".fertilize-plot")).toHaveCount(0);
    await expect(growing).not.toContainText("Com adubo, a colheita rende");
    await expect(growing).not.toContainText("Apodrece em");
    await page.keyboard.press("Escape");
    await helper.locator('[data-kind="macieira"]').click({ button: "right" });
    await expect(helper.locator('[data-kind="macieira"]')).toHaveAttribute(
      "data-production-ready",
      "false",
    );
    for (const client of [page, helper])
      await expect(client.locator("#level")).toContainText(
        `${berry.xp + apple.xp} XP`,
      );
    await expect(page.locator("#coins")).toHaveText(
      String(40 + 10 * berry.reward - carrot.price + apple.reward),
    );
    await expect(helper.locator("#coins")).toHaveText("40");
    await page.goto("about:blank");
    await expect(visited).not.toHaveAttribute("data-owner-col", /.+/);
    await page.goto(`${base}/#fazenda`);
    await expect(visited).toHaveAttribute("data-owner-col", "0");
    await helper.locator("#return-home").click();
    await expect(visited).not.toHaveAttribute("data-owner-col", /.+/);
    await expect(helper.locator("#shop")).toBeVisible();
    await expect(crop).toHaveAccessibleName(/Pronto para colher/i);
    await helper.reload();
    await expect(helper.locator("#level")).toContainText(
      `${berry.xp + apple.xp} XP`,
    );
    await expect(helper.locator("#coins")).toHaveText("40");
  } finally {
    await helper.close();
  }
});

test("caminho de pedras é decoração comprada ao posicionar em solo livre", async ({
  page,
}) => {
  const base = testUrl();
  await page.request.post(`${base}/api/register`, {
    data: {
      name: "Ju",
      email: `piso-${crypto.randomUUID()}@example.test`,
      password: "4321",
    },
  });
  await page.goto(`${base}/#fazenda`);
  await expect(page.locator("#connection")).toHaveText("Sincronizado");
  const tiles = page.locator('[data-kind="caminho"]');
  await expect(tiles).toHaveCount(0);
  await page.locator("#shop").click();
  await page.getByRole("button", { name: "Decorações" }).click();
  await page.locator('[data-buy="caminho"]').click();
  await expect(page.locator("#coins")).toHaveText("40");
  const field = page.locator(".plot-buttons");
  await field.focus();
  // À esquerda do ponto inicial já há um curral de 2 × 2.
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Enter");
  await expect(tiles).toHaveCount(1);
  await expect(page.locator("#coins")).toHaveText("38");
  await tiles.click();
  await expect(page.locator(".entity-info")).toContainText("Decoração");
  await page.keyboard.press("Escape");
  await tiles.click({ button: "right" });
  await expect(page.locator(".scene")).toHaveAttribute("data-player-col", "1");
  await page.reload();
  await expect(tiles).toHaveCount(1);
});
test("a água se move em camada recortada e respeita a preferência de movimento reduzido", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto(`${testUrl()}/#fazenda`);
  await page.locator("#whole-view").click();
  const water = page.locator(".river-motion");
  await expect(water).toBeVisible();
  const moves = await water.evaluate(async (layer: HTMLCanvasElement) => {
    const soil = layer.previousElementSibling;
    if (
      !(soil instanceof HTMLCanvasElement) ||
      !soil.matches(".soil-canvas") ||
      !layer.nextElementSibling?.matches(".entity-canvas")
    )
      return false;
    const snapshot = layer.toDataURL();
    await new Promise((resolve) => setTimeout(resolve, 260));
    return (
      layer.width * layer.height < (soil.width * soil.height) / 2 &&
      snapshot !== layer.toDataURL()
    );
  });
  expect(moves).toBe(true);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  await page.locator("#whole-view").click();
  await expect(water).toBeHidden();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator("#expand-land")).toHaveCount(0);
  const options = page.locator(".expansion-layer button");
  await expect(options).toHaveCount(2);
  await expect(page.locator(".expansion-layer")).toBeHidden();
  await expect(page.locator(".land-edge:visible")).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(page.locator(".edge-preview")).toBeHidden();
});

test("as pás do moinho giram e respeitam o movimento reduzido", async ({
  page,
}) => {
  const base = testUrl();
  const response = await page.request.post(`${base}/api/register`, {
    data: {
      name: "Iara",
      email: `moinho-${crypto.randomUUID()}@example.test`,
      password: "senha-moinho",
    },
  });
  expect(response.status()).toBe(201);
  prepareFarm(
    (await response.json()).user.id,
    `objects='[{"id":"item-moinho","kind":"moinho","col":4,"row":3,"quantity":1,"blocking":true}]'`,
  );
  for (const reducedMotion of ["no-preference", "reduce"] as const) {
    await page.emulateMedia({ reducedMotion });
    await page.goto(`${base}/#fazenda`);
    if (reducedMotion === "reduce") await page.reload();
    await expect(page.locator("#connection")).toHaveText("Sincronizado");
    await page.locator("#whole-view").click();
    const mill = page.locator('button[data-kind="moinho"]');
    await expect(mill).toBeVisible();
    await expect(page.locator(".river-motion")).toHaveCount(1);
    if (reducedMotion === "reduce")
      await expect(page.locator(".river-motion")).toBeHidden();
    const changed = await mill.evaluate(async (button) => {
      const canvas =
        document.querySelector<HTMLCanvasElement>(".entity-canvas");
      if (!canvas) throw Error("Cena ausente");
      const box = button.getBoundingClientRect(),
        rect = canvas.getBoundingClientRect();
      const sample = document.createElement("canvas");
      sample.width = sample.height = 80;
      const frame = () => {
        sample.getContext("2d")?.clearRect(0, 0, 80, 80);
        sample
          .getContext("2d")
          ?.drawImage(
            canvas,
            ((box.x - rect.x) * canvas.width) / rect.width,
            ((box.y - rect.y) * canvas.height) / rect.height,
            (box.width * canvas.width) / rect.width,
            (box.height * 0.7 * canvas.height) / rect.height,
            0,
            0,
            80,
            80,
          );
        return sample.toDataURL();
      };
      const before = frame();
      await new Promise((resolve) => setTimeout(resolve, 350));
      return before !== frame();
    });
    expect(changed).toBe(reducedMotion === "no-preference");
  }
});

test("a pá cria o último canteiro na quina entre dois canteiros", async ({
  page,
}) => {
  const base = testUrl();
  const registration = await page.request.post(`${base}/api/register`, {
    data: {
      name: "Rita",
      email: `quina-${crypto.randomUUID()}@example.test`,
      password: "0456",
    },
  });
  expect(registration.status()).toBe(201);
  await page.goto(`${base}/#fazenda`);
  await expect(page.locator("#connection")).toHaveText("Sincronizado");
  await page.locator("#whole-view").click();
  await page.locator("#tool-till").click();
  for (const [col, row] of [
    [4, 5],
    [5, 4],
    [5, 5],
  ]) {
    const point = await page.locator(".scene").evaluate(
      (el: HTMLElement, [col, row]) => {
        const rect = el.getBoundingClientRect();
        const { cameraX, cameraY, cameraScale } = el.dataset;
        return {
          x: rect.x + Number(cameraX) + (col - row) * 77 * Number(cameraScale),
          y: rect.y + Number(cameraY) + (col + row) * 32 * Number(cameraScale),
        };
      },
      [col, row],
    );
    await page.mouse.click(point.x, point.y);
    await expect(
      page.locator(`[data-plot][data-col="${col}"][data-row="${row}"]`),
    ).toHaveCount(1, { timeout: 12000 });
  }
  await page.reload();
  await expect(
    page.locator('[data-plot][data-col="5"][data-row="5"]'),
  ).toHaveCount(1);
});

test("galinheiro guarda as aves e acumula ovos após recarregar", async ({
  page,
}) => {
  const base = testUrl();
  const registration = await page.request.post(`${base}/api/register`, {
    data: {
      name: "Rita",
      email: `coop-${crypto.randomUUID()}@example.test`,
      password: "0456",
    },
  });
  const id = (await registration.json()).user.id;
  const catalog = await shopCatalog(page);
  const hen = catalog.item("galinha");
  const coop = catalog.item("galinheiro");
  prepareFarm(id, `xp=1230,coins=${coop.price + hen.price + 30}`);
  await page.goto(`${base}/#fazenda`);
  await expect(page.locator("#connection")).toHaveText("Sincronizado");
  await page.locator("#shop").click();
  await page.locator('[data-buy="galinheiro"]').click();
  await expect(page.locator("#coins")).toHaveText(String(hen.price + 30));
  await page.locator('[data-buy="galinha"]').click();
  const point = await page.locator(".scene").evaluate((el: HTMLElement) => {
    const { cameraX, cameraY, cameraScale } = el.dataset;
    const rect = el.getBoundingClientRect();
    return {
      x: rect.x + Number(cameraX) + 77 * Number(cameraScale),
      y: rect.y + Number(cameraY) + 32 * 6.5 * Number(cameraScale),
    };
  });
  await page.mouse.click(point.x, point.y);
  await expect(page.locator("#coins")).toHaveText("30", { timeout: 12000 });
  await page.keyboard.press("Escape");
  await page.locator("#whole-view").click();
  const home = page.locator('[data-kind="galinheiro"]');
  const bird = page.locator('[data-kind="galinha"]');
  await bird.dragTo(home);
  await expect(bird).toHaveCount(0);
  await home.click();
  await expect(page.locator(".game-panel")).toContainText("1/9 vagas");
  prepareFarm(
    id,
    `objects=(SELECT jsonb_agg(CASE WHEN o->>'kind'='galinheiro' THEN jsonb_set(o,'{residents,0,production,readyAt}',to_jsonb(now()-interval '4 days')) ELSE o END ORDER BY pos) FROM jsonb_array_elements(objects) WITH ORDINALITY a(o,pos))`,
  );
  await page.reload();
  await expect(page.locator("#connection")).toHaveText("Sincronizado");
  await page.locator("#whole-view").click();
  await home.click();
  await expect(page.locator(".shelter-occupancy")).toContainText("8 livres");
  await expect(page.locator(".shelter-residents")).toContainText("3/3 ciclos");
  await expect(page.locator(".shelter-residents")).toContainText(
    "Produção pausada",
  );
  await expect(page.locator(".shelter-reward")).toContainText(
    `${3 * hen.reward} moedas · ${3 * hen.xp} XP`,
  );
  await page
    .getByRole("button", { name: "Recolher do alojamento (1)" })
    .click();
  await expect(page.locator("#coins")).toHaveText(String(30 + 3 * hen.reward));
});

test("arrastar move apenas animais e árvores e respeita os destinos ocupados", async ({
  page,
}) => {
  const base = testUrl();
  const registration = await page.request.post(`${base}/api/register`, {
    data: {
      name: "Iara",
      email: `mover-${crypto.randomUUID()}@example.test`,
      password: "0456",
    },
  });
  const userId = (await registration.json()).user.id;
  const hen = (await shopCatalog(page)).item("galinha");
  prepareFarm(userId, `xp=1230,green_coins=12,coins=${hen.price + 30}`);
  await page.goto(`${base}/#fazenda`);
  await expect(page.locator("#connection")).toHaveText("Sincronizado");
  await page.locator("#shop").click();
  await page.locator('[data-buy="galinha"]').click();
  await expect(page.locator("#coins")).toHaveText(String(hen.price + 30));
  await page
    .locator(".scene")
    .evaluate((el: HTMLElement) => {
      const { cameraX, cameraY, cameraScale } = el.dataset;
      const rect = el.getBoundingClientRect();
      return {
        x: rect.x + Number(cameraX) + 77 * Number(cameraScale),
        y: rect.y + Number(cameraY) + 32 * 6.5 * Number(cameraScale),
      };
    })
    .then(({ x, y }) => page.mouse.click(x, y));
  await expect(page.locator("#coins")).toHaveText("30", { timeout: 12000 });
  await page.keyboard.press("Escape");
  await page.locator("#whole-view").click();
  const scene = page.locator(".scene"),
    field = page.locator(".plot-buttons");
  const cameraX = await scene.getAttribute("data-camera-x");
  if (cameraX === null) throw Error("Câmera sem posição");
  const origin = cameraX;
  async function drag(target: Locator, col: number, row: number, valid = true) {
    const box = await scene.boundingBox();
    if (!box) throw Error("Cena invisível");
    const camera = await scene.evaluate((el: HTMLElement) => el.dataset);
    const start = await target.boundingBox();
    if (!start) throw Error("Alvo invisível");
    await page.mouse.move(
      start.x + start.width / 2,
      start.y + start.height / 2,
    );
    await page.mouse.down();
    await page.mouse.move(
      box.x +
        Number(camera.cameraX) +
        (col - row) * 77 * Number(camera.cameraScale),
      box.y +
        Number(camera.cameraY) +
        (col + row) * 32 * Number(camera.cameraScale),
      { steps: 8 },
    );
    await expect(scene).toHaveAttribute(
      "data-drag",
      valid ? "valid" : "blocked",
    );
    await page.mouse.up();
    if (valid) {
      await expect(target).toHaveAttribute("data-col", String(col));
      await expect(target).toHaveAttribute("data-row", String(row));
    }
    await expect(page.locator(".game-panel")).toBeHidden();
    await expect(scene).toHaveAttribute("data-camera-x", origin);
  }
  const ripe = page.locator('[data-plot="0"]'),
    tree = page.locator('[data-kind="macieira"]'),
    animal = page.locator('[data-kind="galinha"]'),
    building = page.locator('[data-kind="estabulo"]');
  await ripe.hover();
  await expect(field).toHaveAttribute("data-cursor", "harvest");
  expect(await ripe.evaluate((el) => getComputedStyle(el).cursor)).toContain(
    "image/svg+xml",
  );
  await drag(tree, 1, 0, false);
  await drag(tree, 0, 4);
  await drag(animal, 1, 4);
  await expect(animal).toHaveAttribute("data-slot", "8");
  const empty = page.locator('[data-plot="2"]');
  await page.locator("#shop").click();
  await page.locator("[data-category=insumos]").click();
  await page.locator("[data-buy=adubo]").click();
  await expect(page.locator("#coins")).toHaveText("30", { timeout: 12000 });
  await page.keyboard.press("Escape");
  await empty.click();
  await page
    .getByRole("button", { name: "Adubar · 1 dose", exact: true })
    .click();
  await expect(empty).toHaveAttribute("data-fertilized", "true");
  for (const target of [ripe, empty, building]) {
    const box = await target.boundingBox();
    if (!box) throw Error("Alvo invisível");
    const x = box.x + box.width / 2,
      y = box.y + box.height / 2;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + 32, y, { steps: 4 });
    await expect(field).toHaveAttribute("data-cursor", "pan");
    await expect(scene).toHaveAttribute("data-drag", "");
    await page.mouse.move(x, y);
    await page.mouse.up();
  }
  await page.reload();
  await expect(page.locator("#connection")).toHaveText("Sincronizado");
  await page.locator("#whole-view").click();
  await expect(empty).toHaveAttribute("data-row", "0");
  await expect(empty).toHaveAttribute("data-fertilized", "true");
  await expect(ripe).toHaveAttribute("data-col", "0");
  await expect(ripe).toHaveAccessibleName(/Mirtilo.*Pronto/i);
  await expect(animal).toHaveAttribute("data-col", "1");
  await expect(animal).toHaveAttribute("data-slot", "8");
  await expect(building).toHaveAttribute("data-col", "2");
  await expect(tree).toHaveAttribute("data-row", "4");
  await expect(tree).toHaveAttribute("data-production-ready", "true");
  await tree.click();
  await expect(page.locator(".entity-info")).toContainText("Maçã");
  await expect(page.locator("#coins")).toHaveText("30", { timeout: 12000 });
  await page.keyboard.press("Escape");
  await animal.dragTo(building);
  await expect(animal).toHaveCount(0);
  await building.click();
  await expect(page.locator(".game-panel")).toContainText("1/18 vagas");
  await expect(page.locator(".shelter-residents")).toContainText(hen.name);
  prepareFarm(
    userId,
    `objects=(SELECT jsonb_agg(CASE WHEN o->>'id'='base-estabulo' THEN jsonb_set(o,'{residents,0,production,readyAt}',to_jsonb(now()-interval '25 hours')) ELSE o END ORDER BY pos) FROM jsonb_array_elements(objects) WITH ORDINALITY a(o,pos))`,
  );
  await page.reload();
  await expect(page.locator("#connection")).toHaveText("Sincronizado");
  await page.locator("#whole-view").click();
  await building.click();
  await expect(page.locator(".shelter-residents")).toContainText("2/3 ciclos");
  await page
    .getByRole("button", { name: "Recolher do alojamento (1)" })
    .click();
  await expect(page.locator("#coins")).toHaveText(String(30 + 2 * hen.reward));
  await building.click();
  await page.getByRole("button", { name: /Retirar Galinha/ }).click();
  const point = await scene.evaluate((el: HTMLElement) => {
    const rect = el.getBoundingClientRect();
    const { cameraX, cameraY, cameraScale } = el.dataset;
    return {
      x: rect.x + Number(cameraX) - 3 * 77 * Number(cameraScale),
      y: rect.y + Number(cameraY) + 5 * 32 * Number(cameraScale),
    };
  });
  await page.mouse.click(point.x, point.y);
  await expect(animal).toHaveAttribute("data-col", "1");
  await expect(animal).toHaveAttribute("data-row", "4");
});

test("colheita aguarda 300 ms ao chegar e pode ser cancelada", async ({
  page,
}) => {
  const { item } = await shopCatalog(page);
  const berry = item("mirtilo");
  const afterHarvest = String(40 + 10 * berry.reward);
  const base = testUrl();
  await page.request.post(`${base}/api/register`, {
    data: {
      name: "Pedro",
      email: `pausa-${crypto.randomUUID()}@example.test`,
      password: "1234",
    },
  });
  await page.addInitScript(() => {
    const send = WebSocket.prototype.send;
    window.times = [];
    document.addEventListener(
      "contextmenu",
      () => {
        window.clicked = performance.now();
      },
      true,
    );
    WebSocket.prototype.send = function (data) {
      if (typeof data !== "string") return send.call(this, data);
      if (JSON.parse(data).type === "harvest")
        window.times.push(performance.now() - window.clicked);
      return send.call(this, data);
    };
  });
  await page.goto(`${base}/#fazenda`);
  await expect(page.locator("#connection")).toHaveText("Sincronizado");
  const lot = page.locator('[data-plot="0"]');
  await lot.click({ button: "right" });
  await page.keyboard.press("Escape");
  await page.waitForTimeout(350);
  await expect(page.locator("#coins")).toHaveText("40");
  await lot.click({ button: "right" });
  await expect(page.locator(".work-meter")).toBeVisible();
  await expect(page.locator("#coins")).toHaveText(afterHarvest);
  const times = await page.evaluate(() => window.times);
  expect(times).toHaveLength(1);
  expect(times[0]).toBeGreaterThanOrEqual(299);
});

test("dois canteiros vizinhos exigem duas ações completas em sequência", async ({
  page,
}) => {
  const { item } = await shopCatalog(page);
  const base = testUrl();
  await page.request.post(`${base}/api/register`, {
    data: {
      name: "Mara",
      email: `fila-${crypto.randomUUID()}@example.test`,
      password: "1234",
    },
  });
  await page.addInitScript(() => {
    const send = WebSocket.prototype.send;
    window.workLog = [];
    WebSocket.prototype.send = function (data) {
      if (typeof data !== "string") return send.call(this, data);
      const cmd = JSON.parse(data);
      if (cmd.type === "harvest") {
        window.workLog.push({
          event: "send",
          plot: cmd.plot,
          time: performance.now(),
        });
        const ack = (event: MessageEvent<string>) => {
          if (JSON.parse(event.data).requestId !== cmd.id) return;
          window.workLog.push({
            event: "ack",
            plot: cmd.plot,
            time: performance.now(),
          });
          this.removeEventListener("message", ack);
        };
        this.addEventListener("message", ack);
      }
      return send.call(this, data);
    };
  });
  await page.goto(`${base}/#fazenda`);
  await expect(page.locator("#connection")).toHaveText("Sincronizado");
  await page.evaluate(() => {
    for (const id of [0, 1]) {
      const plot = document.querySelector(`[data-plot="${id}"]`);
      if (!plot) throw Error("Canteiro ausente");
      plot.dispatchEvent(
        new MouseEvent("contextmenu", {
          bubbles: true,
          cancelable: true,
          button: 2,
        }),
      );
    }
  });
  await expect(page.locator(".scene")).toHaveAttribute("data-queue", "2");
  await expect(page.locator(".scene")).toHaveAttribute("data-queue", "0");
  const log = await page.evaluate(() => window.workLog);
  expect(log.map(({ event, plot }) => [event, plot])).toEqual([
    ["send", 0],
    ["ack", 0],
    ["send", 1],
    ["ack", 1],
  ]);
  expect(log[2].time - log[1].time).toBeGreaterThanOrEqual(410);
  await expect(page.locator("#coins")).toHaveText(
    String(40 + 10 * (item("mirtilo").reward + item("cenoura").reward)),
  );
});

test("o nível 2 sorteia um único presente e preserva o histórico", async ({
  page,
}) => {
  const { item, rewards, rewardTiers, items } = await shopCatalog(page);
  const initialXP = rewards[1].xpRequired - item("mirtilo").xp;
  const project = process.env.ROCA_TEST_COMPOSE;
  if (!project)
    return test.skip(true, "Usa apenas o banco descartável dos testes.");
  const base = testUrl();
  const reg = await page.request.post(`${base}/api/register`, {
    data: {
      name: "Amanda",
      email: `premio-${crypto.randomUUID()}@example.test`,
      password: "1190",
    },
  });
  const { user } = await reg.json();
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
      `jogador=${user.id}`,
    ],
    {
      cwd: fileURLToPath(new URL("../../../Terreno Games/", import.meta.url)),
      input: `UPDATE farms SET xp=${initialXP} WHERE user_id=:'jogador'::uuid;`,
    },
  );
  await page.goto(`${base}/#fazenda`);
  await expect(page.locator("#level")).toContainText(`${initialXP} XP`);
  await page.locator('[data-plot="0"]').click({ button: "right" });
  await expect(page.locator(".level-gift")).toContainText("Nível 2");
  await expect(page.locator("#green-coins")).toHaveText("8");
  const prizes = async () =>
    (await (await page.request.get(`${base}/api/farm`)).json()).farm
      .levelPrizes;
  const history = await prizes();
  expect(history).toHaveLength(2);
  const prize = history[1];
  expect(prize.greenCoins).toBe(3);
  const name = items.find((i) => i.id === prize.item)?.name;
  if (!name) throw Error("Prêmio ausente no catálogo");
  expect(rewardTiers[prize.tier - 1].items).toContainEqual({
    item: prize.item,
    quantity: prize.quantity,
  });
  await expect(page.locator(".level-gift")).toHaveAttribute(
    "data-tier",
    String(prize.tier),
  );
  await expect(page.locator(".level-gift")).toContainText(name);
  await page.locator("#book").click();
  await page.locator("[data-book-tab=history]").click();
  await expect(page.locator('.prize-history [data-level="2"]')).toContainText(
    name,
  );
  await expect(page.locator('.prize-history [data-level="2"]')).toContainText(
    "3 notas verdes",
  );
  await page.reload();
  expect(await prizes()).toEqual(history);
  await expect(page.locator("#level")).toContainText("50 XP");
  await expect(page.locator(".level-gift")).toBeHidden();
  await page.locator("#shop").click();
  await expect(page.locator('[data-buy="uva"]')).toBeDisabled();
  await expect(page.locator('[data-buy="espinafre"]')).toBeDisabled();
  await expect(page.locator('[data-buy="feijao"]')).toBeEnabled();
  await expect(page.locator('[data-buy="milho"]')).toBeEnabled();
  await page.keyboard.press("Escape");
  await page.locator("#guide").click();
  await page.locator(".letters summary").click();
  await page.getByRole("button", { name: "Ler bilhete da vó" }).click();
  await expect(page.locator(".letters li")).toHaveCount(1);
  await expect(page.locator(".letters li")).toContainText("saquinho azul");
  await page.reload();
  await expect(page.locator("#connection")).toHaveText("Sincronizado");
  await page.locator("#guide").click();
  await page.locator(".letters summary").click();
  await expect(page.locator(".letters li canvas")).toBeVisible();
  await expect(page.locator(".letters button")).toHaveCount(0);
});

test("guardar, girar, mover e confirmar descarte da plantação", async ({
  page,
}) => {
  const base = testUrl();
  await page.request.post(`${base}/api/register`, {
    data: {
      name: "Rosa",
      email: `guardar-${crypto.randomUUID()}@example.test`,
      password: "5401",
    },
  });
  await page.goto(`${base}/#fazenda`);
  await expect(page.locator("#connection")).toHaveText("Sincronizado");
  await page.locator("#whole-view").click();
  await page.locator("#tool-till").click();
  await page.locator("#release-tool").click();
  const tree = page.locator('button[data-kind="macieira"]');
  await tree.press("Enter");
  await page.locator("[data-remove=object]").click();
  await page.locator(".entity-removal").getByText("Cancelar").click();
  await expect(tree).toHaveCount(1);
  await page.locator("[data-remove=object]").click();
  await page.locator(".entity-removal").getByText("Confirmar").click();
  await expect(tree).toHaveCount(0);
  const curral = page.locator('button[data-kind="curral"]');
  await curral.press("Enter");
  await page.locator("[data-remove=object]").click();
  const stable = page.locator('button[data-kind="estabulo"]');
  await stable.press("Enter");
  await page.locator("#release-tool").click();
  await expect(curral).toHaveCount(0);
  await expect(stable).toHaveCount(0, { timeout: 10000 });
  await page.reload();
  await expect(page.locator("#connection")).toHaveText("Sincronizado");
  await page.locator("#book").click();
  await page.locator("[data-place=base-macieira]").click();
  await expect(tree).toHaveAttribute("data-production-ready", "false");
  await expect(page.locator("[data-place=base-estabulo]")).toBeVisible();
  await page.locator("[data-place=base-curral]").click();
  await expect(curral).toHaveCount(1);
  await page.keyboard.press("Escape");
  await page.locator('[data-plot="0"]').press("Enter");
  await expect(page.locator(".entity-info")).toBeVisible();
  await page.locator("[data-remove=plot]").click();
  await page.locator(".entity-removal").getByText("Cancelar").click();
  await expect(page.locator("[data-plot]")).toHaveCount(12);
  await page.locator("[data-remove=plot]").click();
  await page.getByRole("button", { name: "Descartar e remover" }).click();
  await expect(page.locator("[data-plot]")).toHaveCount(11);
  await page.locator('[data-plot="2"]').press("Enter");
  await page.locator("[data-remove=plot]").click();
  await expect(page.locator("[data-plot]")).toHaveCount(10);
  await curral.press("Enter");
  for (const rotation of ["1", "2"]) {
    await page.locator("[data-edit=rotate]").click();
    await expect(page.locator(".object-preview")).toHaveAttribute(
      "data-rotation",
      rotation,
    );
  }
  await page.locator("[data-edit=move]").click();
  const field = page.locator(".plot-buttons");
  const scene = page.locator(".scene");
  for (let i = Number(await scene.getAttribute("data-player-col")); i < 4; i++)
    await field.press("ArrowRight");
  for (let i = Number(await scene.getAttribute("data-player-row")); i < 4; i++)
    await field.press("ArrowDown");
  await field.press("Enter");
  await expect(curral).toHaveAttribute("data-col", "4");
  await page.reload();
  await expect(page.locator("#connection")).toHaveText("Sincronizado");
  await expect(page.locator("[data-plot]")).toHaveCount(10);
  await expect(curral).toHaveAttribute("data-col", "4");
  await page.locator("#whole-view").click();
  await curral.press("Enter");
  await expect(page.locator(".object-preview")).toHaveAttribute(
    "data-rotation",
    "2",
  );
});

test("ganhos flutuam sem fundo e somem após a colheita", async ({ page }) => {
  const { item } = await shopCatalog(page);
  const berry = item("mirtilo");
  const base = testUrl();
  const reg = await page.request.post(`${base}/api/register`, {
    data: {
      name: "Ana",
      email: `pomar-${crypto.randomUUID()}@example.test`,
      password: "3210",
    },
  });
  expect(reg.status()).toBe(201);
  await page.goto(`${base}/#fazenda`);
  await expect(page.locator("#connection")).toHaveText("Sincronizado");
  await page.locator('[data-plot="0"]').click({ button: "right" });
  const gain = page.locator(".harvest-gain");
  await expect(gain.locator(".gain-gold")).toContainText(
    `+${10 * berry.reward}`,
  );
  await expect(gain.locator(".gain-xp")).toContainText(`+${berry.xp}`);
  await expect(gain).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  await expect(gain).toHaveCount(0);
  await page.locator("#whole-view").click();
  await page.locator('[data-kind="macieira"]').click({ button: "right" });
  await expect(gain.locator(".gain-gold")).toContainText("+80", {
    timeout: 10000,
  });
  await expect(gain.locator(".gain-xp")).toContainText("+1");
});

test("o XP atual corrige o nível sem pagar de novo um prêmio antigo", async ({
  page,
}) => {
  const { item, rewards } = await shopCatalog(page);
  const requiredXP = rewards[7].xpRequired;
  const initialXP = requiredXP - item("mirtilo").xp;
  const base = testUrl();
  const { user } = await (
    await page.request.post(`${base}/api/register`, {
      data: {
        name: "Dora",
        email: `curva-${crypto.randomUUID()}@example.test`,
        password: "1234",
      },
    })
  ).json();
  prepareFarm(
    user.id,
    `xp=${initialXP},level_prizes=level_prizes || '[{"level":8,"item":"arroz","quantity":1,"greenCoins":13,"tier":1}]'::jsonb`,
  );
  await page.goto(`${base}/#fazenda`);
  await expect(page.locator("#connection")).toHaveText("Sincronizado");
  await page.locator("#book").click();
  await expect(page.locator(".level-line")).toHaveText(
    `Nível 7 · ${initialXP} XP`,
  );
  await page.locator("[data-book-tab=levels]").click();
  await expect(page.locator('.level-track [data-level="8"]')).toContainText(
    "Prêmio já recebido",
  );
  await expect(page.locator(".next-gift")).toContainText("Nível 9");
  await page.keyboard.press("Escape");
  await page.locator('[data-plot="0"]').click({ button: "right" });
  await expect(page.locator("#level")).toContainText(`${requiredXP} XP`);
  await expect(page.locator("#green-coins")).toHaveText("5");
  await expect(page.locator(".level-gift")).toBeHidden();
  await page.locator("#book").click();
  await expect(page.locator(".level-line")).toHaveText(
    `Nível 8 · ${requiredXP} XP`,
  );
});

test("bordas de expansão respeitam nível, área nova e moeda escolhida", async ({
  page,
}) => {
  const base = testUrl();
  const { user } = await (
    await page.request.post(`${base}/api/register`, {
      data: {
        name: "Cora",
        email: `bordas-${crypto.randomUUID()}@example.test`,
        password: "1234",
      },
    })
  ).json();
  const layer = page.locator(".expansion-layer");
  const options = layer.locator("button:visible");
  const payment = page.locator('[data-panel="expansion"]');
  const load = async (xp: number, notes: number, coins = 0) => {
    prepareFarm(user.id, `xp=${xp}, green_coins=${notes}, coins=${coins}`);
    await page.goto(`${base}/#fazenda`);
    await page.reload();
    await expect(page.locator("#connection")).toHaveText("Sincronizado");
    await page.locator("#whole-view").click();
  };
  await load(181, 50, 16000);
  await expect(layer).toBeHidden();
  await load(182, 4, 15999);
  await expect(layer).toBeHidden();
  await load(182, 0, 16000);
  await expect(options).toHaveCount(2);
  await options.first().click();
  await expect(payment.locator('[data-currency="greenCoins"]')).toBeDisabled();
  await payment.getByRole("button", { name: "Pagar 16.000 moedas" }).click();
  await expect(page.locator("#coins")).toHaveText("0");
  await expect(layer).toBeHidden();
  await expect(options).toHaveCount(0);
  await load(795, 7, 20000);
  await expect(layer).toBeHidden();
  await load(796, 0, 19999);
  await expect(options).toHaveCount(1);
  await load(796, 7, 20000);
  await expect(options).toHaveCount(2);
  await page.setViewportSize({ width: 390, height: 844 });
  await options.last().click();
  await expect(
    payment.getByRole("button", { name: "Pagar 20.000 moedas" }),
  ).toBeEnabled();
  await payment.getByRole("button", { name: "Pagar 7 notas" }).click();
  await expect(page.locator("#green-coins")).toHaveText("0");
  await expect(page.locator("#coins")).toHaveText("20000");
  await expect(layer).toBeHidden();
});

test("filhote cresce no caderno sem compra nem revenda", async ({
  page,
  request,
}) => {
  const base = testUrl();
  const res = await request.post(`${base}/api/register`, {
    data: {
      name: "Lia",
      email: `crias-${crypto.randomUUID()}@example.test`,
      password: "senha-fazenda-432",
    },
  });
  expect(res.status()).toBe(201);
  const { user } = await res.json();
  await page.context().addCookies((await request.storageState()).cookies);
  prepareFarm(
    user.id,
    `inventory=inventory || '{"bezerro":1}'::jsonb,young_animals=jsonb_build_array(jsonb_build_object('kind','bezerro','adult','nelore','growAt',now()+interval '3 days'))`,
  );
  await page.goto(`${base}/#fazenda`);
  await page.locator("#book").click();
  const inventory = page.locator(".inventory");
  await expect(inventory).toContainText("Bezerro × 1");
  await expect(inventory).toContainText("Cresce até");
  await expect(inventory.locator('[data-place="bezerro"]')).toHaveCount(1);
  await expect(inventory.locator('[data-sell="bezerro"]')).toHaveCount(0);
  prepareFarm(
    user.id,
    `young_animals=jsonb_set(young_animals,'{0,growAt}',to_jsonb(now()-interval '1 second'))`,
  );
  await page.reload();
  await page.locator("#book").click();
  await expect(inventory).toContainText("Vaca Nelore × 1");
  await expect(inventory).not.toContainText("Bezerro");
});
