import { execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { existsSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import type { Page } from "@farm-playwright";

const platform = new URL("../../../Terreno Games/", import.meta.url);
const { chromium }: typeof import("@farm-playwright") = createRequire(
  new URL("apps/frontend/package.json", platform),
)("@playwright/test");
const label = process.argv[2];
if (!label || !/^[a-z0-9-]+$/.test(label))
  throw Error("Use um nome de execução em minúsculas.");

function buildTarget(name: string, port: string, image?: string) {
  const project = `harvest-${randomUUID()}`;
  const base = `http://127.0.0.1:${port}`;
  const file = new URL(`./${name}.json`, import.meta.url);
  if (existsSync(file))
    throw Error("Escolha outro nome para preservar o histórico.");

  const compose = (...args: string[]) =>
    execFileSync(
      "docker",
      ["compose", "-p", project, "-f", "compose.yaml", ...args],
      {
        cwd: fileURLToPath(platform),
        stdio: "inherit",
        env: {
          ...process.env,
          ROCA_PORTA: port,
          PUBLIC_ORIGIN: base,
          TERRENO_LEGACY_VOLUME: `${project}_legacy`,
          TERRENO_POSTGRES_VOLUME: `${project}_pg`,
          SMTP_HOST: "",
          STRIPE_SECRET_KEY: "",
          SMTP_PASSWORD: "",
          STRIPE_WEBHOOK_SECRET: "",
        },
      },
    );
  return {
    name,
    base,
    file,
    runs: [] as Awaited<ReturnType<typeof measure>>[],
    start() {
      if (image) execFileSync("docker", ["tag", image, `${project}-platform`]);
      compose("up", image ? "--no-build" : "--build", "--wait", "-d");
    },
    stop() {
      compose("down", "-v", "--rmi", "local");
    },
  };
}
type Measure = {
  active: number;
  elapsed: number;
  script: number;
  layout: number;
};
const scenarios = [
  "load",
  "idle",
  "walk",
  "zoom",
  "cards",
  "shop",
  "work",
] as const;
type Scenario = (typeof scenarios)[number];
async function measure(p: Page, base: string) {
  const c = await p.context().newCDPSession(p);
  p.setDefaultTimeout(12000);
  const errors: string[] = [];
  p.on("pageerror", (e) => errors.push(e.message));
  const r = await p.request.post(`${base}/api/register`, {
    data: {
      name: "Lia",
      email: `${randomUUID()}@example.test`,
      password: "456123",
    },
  });
  if (!r.ok()) throw Error(await r.text());
  await c.send("Performance.enable");
  const stats = async () =>
    Object.fromEntries(
      (await c.send("Performance.getMetrics")).metrics.map((x) => [
        x.name,
        x.value,
      ]),
    );
  const results = {} as Record<Scenario, Measure>;
  async function run(key: Scenario, fn: () => Promise<void>) {
    const a = await stats();
    await fn();
    const b = await stats();
    const delta = (k: string) => Math.round((b[k] - a[k]) * 1000);
    results[key] = {
      active: delta("TaskDuration"),
      elapsed: delta("Timestamp"),
      script: delta("ScriptDuration"),
      layout: delta("LayoutDuration") + delta("RecalcStyleDuration"),
    };
  }
  const pause = (n: number) => p.waitForTimeout(n),
    click = (s: string) => p.locator(s).first().click(),
    esc = () => p.keyboard.press("Escape");
  await run("load", async () => {
    await p.goto(`${base}/#fazenda`);
    await p
      .getByText("Sincronizado", { exact: true })
      .first()
      .waitFor({ state: "attached" });
    await p.locator(".farm-loading").waitFor({ state: "detached" });
    await p.locator("[data-plot='0']").waitFor();
    await pause(150);
  });
  const bytes = await p.evaluate(() =>
    performance
      .getEntriesByType("resource")
      .reduce(
        (n, e) =>
          n +
          (e.name.includes("/assets/")
            ? (e as PerformanceResourceTiming).decodedBodySize
            : 0),
        0,
      ),
  );
  await run("idle", () => pause(3050));
  await run("walk", async () => {
    await p.locator(".plot-buttons").focus();
    for (const d of [
      "Left",
      "Down",
      "Right",
      "Up",
      "Left",
      "Down",
      "Right",
      "Up",
    ]) {
      await p.keyboard.press(`Arrow${d}`);
      await pause(325);
    }
  });
  await run("zoom", async () => {
    await p.mouse.move(655, 370);
    for (let j = 0; j < 16; j++) {
      await p.mouse.wheel(0, j % 4 < 2 ? -120 : 120);
      await pause(90);
    }
    await pause(200);
  });
  await run("cards", async () => {
    for (let j = 0; j < 8; j++) {
      await click(`[data-plot="${j % 2}"]`);
      await p.locator(".entity-info").waitFor();
      await esc();
    }
  });
  await run("shop", async () => {
    for (let j = 0; j < 2; j++) {
      await click("#shop");
      for (const cat of ["animais", "arvores", "insumos", "sementes"])
        await click(`[data-category=${cat}]`);
      await esc();
      await click("#book");
      await p.locator(".notebook").waitFor();
      await esc();
    }
  });
  await run("work", async () => {
    for (const j of [0, 1])
      await p.locator(`[data-plot="${j}"]`).click({ button: "right" });
    await p.waitForFunction(
      () =>
        document.querySelector<HTMLElement>(".scene")?.dataset.queue === "0" &&
        document.querySelectorAll('[data-stage="depleted"]').length >= 2,
    );
    await pause(400);
  });
  if (errors.length) throw Error(errors.join("\n"));
  return { bytes, results };
}
const baseline = process.env.HARVEST_BASELINE;
const targets = [buildTarget(label, "18936")];
if (baseline) targets.unshift(buildTarget(`${label}-base`, "18937", baseline));
async function main() {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    for (let i = 0; i < 5; i++) {
      // Alterne a ordem para diluir mudanças de carga da máquina ao longo do ensaio.
      for (const target of i % 2 ? targets.toReversed() : targets) {
        const p = await browser.newPage({
          viewport: { width: 1366, height: 768 },
          deviceScaleFactor: 1,
          reducedMotion: "no-preference",
        });
        const result = await measure(p, target.base);
        target.runs.push(result);
        console.log(target.name, i + 1, result);
        await p.context().close();
      }
    }
    for (const { runs, name, file } of targets) {
      const medians = Object.fromEntries(
        scenarios.map((k) => [
          k,
          runs.map((r) => r.results[k].active).sort((a, b) => a - b)[2],
        ]),
      );
      const total = Object.values(medians).reduce((a, b) => a + b, 0);
      const data = {
        version: 1,
        label: name,
        chrome: browser.version(),
        date: new Date().toISOString(),
        score: Math.round(2000000 / total),
        total,
        medians,
        runs,
      };
      writeFileSync(file, `${JSON.stringify(data, null, 2)}\n`, { flag: "wx" });
      console.log(data.score, medians);
    }
  } finally {
    await browser.close();
  }
}
try {
  for (const target of targets) target.start();
  await main();
} finally {
  for (const target of targets) target.stop();
}
