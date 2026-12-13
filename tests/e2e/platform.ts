import { createRequire } from "node:module";

// Os dois projetos usam a mesma instância do executor de testes.
const requirePlatform = createRequire(
  new URL("../../../Terreno Games/apps/frontend/package.json", import.meta.url),
);
export const { test, expect }: typeof import("@farm-playwright") =
  requirePlatform("@playwright/test");

export function testUrl() {
  const url = process.env.ROCA_TEST_URL;
  if (!url) throw new Error("Defina ROCA_TEST_URL para executar a suíte.");
  return url;
}
