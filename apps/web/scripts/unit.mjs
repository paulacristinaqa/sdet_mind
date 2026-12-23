// O VS Code abre pastas no Windows como "e:\", e o Vitest falha com a letra da
// unidade em minúscula ("failed to find the current suite"). Aqui ela é normalizada.
import { spawnSync } from "node:child_process";

const cwd = process.cwd().replace(/^[a-z]:/, (drive) => drive.toUpperCase());
const { status } = spawnSync(
  process.execPath,
  ["node_modules/vitest/vitest.mjs", "run", ...process.argv.slice(2)],
  { cwd, stdio: "inherit" },
);
process.exit(status ?? 1);
