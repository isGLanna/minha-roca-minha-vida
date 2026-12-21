import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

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

export function prepareFarm(id: string, updates: string) {
  const project = process.env.ROCA_TEST_COMPOSE;
  if (!project) return test.skip(true, "Requer banco descartável");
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
      `id=${id}`,
    ],
    {
      cwd: fileURLToPath(new URL("../../../Terreno Games/", import.meta.url)),
      input: `UPDATE farms SET ${updates} WHERE user_id=:'id'::uuid;`,
    },
  );
}
