import { expect, it } from "vitest";
import { applyDecision, applyRun, emptyAgentWork } from "./agents";
import { fixtureModels } from "./data/fixtures";

const model = fixtureModels["PRJ-1"];
const first = applyRun(emptyAgentWork, model);

it("gera uma sugestão por lacuna, ligada aos itens que a sustentam", () => {
  expect(first.suggestions.map((s) => [s.id, s.title, s.basis])).toEqual([
    ["SUG-01", "Escrever um requisito para REG-08", ["REG-08"]],
    ["SUG-02", "Criar um teste para RSK-07", ["RSK-07", "REG-07"]],
    ["SUG-03", "Executar TST-05", ["TST-05", "REG-04"]],
    ["SUG-04", "Anexar evidência a TST-04", ["TST-04", "REG-03"]],
    ["SUG-05", "Anexar evidência a TST-07", ["TST-07", "REG-05"]],
  ]);
});

it("não duplica sugestões nem reabre decisões ao repetir a execução", () => {
  const decided = applyDecision(first, { suggestionId: "SUG-01", outcome: "approved" }, "Líder", "2026-01-01");
  const again = applyRun(decided, model);
  expect(again.suggestions).toEqual(decided.suggestions);
  expect(again.runs.map((r) => r.id)).toEqual(["EXE-02", "EXE-01"]);
  expect(again.runs[0].summary).toBe("5 lacunas encontradas, 0 sugestões novas.");
});

it("retira a pendência resolvida sem reutilizar o ID", () => {
  const solved = { ...model, links: [...model.links, { from: "TST-07", to: "EVD-01", state: "declared" as const }] };
  const after = applyRun(first, solved);
  expect(after.suggestions.map((s) => s.id)).not.toContain("SUG-05");
  const withNewRule = {
    items: [...solved.items, { id: "REG-09", kind: "REG" as const, name: "Nova" }],
    links: solved.links,
  };
  expect(applyRun(first, withNewRule).suggestions.at(-1)?.id).toBe("SUG-06");
});
