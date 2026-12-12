// Configurația testelor din camera de control. vitest.config.ts din rădăcină include doar tests/** și lib/**,
// iar nu am voie să-l modific; de aceea testele de aici rulează cu:
//   npx vitest run --config components/control/vitest.config.mts
import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const radacina = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

export default defineConfig({
  root: radacina,
  resolve: { alias: { "@": radacina } },
  test: { include: ["components/control/**/*.test.{ts,tsx}"], environment: "node" },
});
