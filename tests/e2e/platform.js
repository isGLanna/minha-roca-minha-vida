import { createRequire } from "node:module";

// Os dois projetos usam a mesma instância do executor de testes.
const requirePlatform = createRequire(
  new URL("../../../Terreno Games/package.json", import.meta.url),
);
export const { test, expect } = requirePlatform("@playwright/test");
