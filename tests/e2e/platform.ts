import { createRequire } from "node:module";

// Os dois projetos usam a mesma instância do executor de testes.
const requirePlatform = createRequire(
  new URL("../../../Terreno Games/apps/frontend/package.json", import.meta.url),
);
export const { test, expect } = requirePlatform(
  "@playwright/test",
) as typeof import("@farm-playwright-types");
export type { Browser, Frame, Locator, Page } from "@farm-playwright-types";

export function testURL(): string {
  const url = process.env.ROCA_TEST_URL;
  if (!url) throw new Error("A preparação da suíte não definiu ROCA_TEST_URL.");
  return url;
}
