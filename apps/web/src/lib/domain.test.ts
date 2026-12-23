import { describe, expect, it } from "vitest";
import { fixtureModels } from "./data/fixtures";
import { coverage, findItem, GAP_LABEL, gapsOf, rulesFor, trailOf, weakest, type ProjectModel } from "./domain";

const model = fixtureModels["PRJ-1"];

describe("trilha e vínculos", () => {
  it("usa o vínculo mais fraco e trata ausência como dados insuficientes", () => {
    expect(weakest(["confirmed", "hypothesis", "declared"])).toBe("hypothesis");
    expect(weakest([])).toBe("insufficient");
  });

  it("segue a regra do processo à evidência", () => {
    expect(trailOf(model, "REG-01").map((s) => s.related.map((r) => r.item.id))).toEqual([
      ["PRO-01"], ["REG-01"], ["REQ-01"], ["RSK-01"], ["TST-01", "TST-02"], ["EVD-01", "EVD-02"],
    ]);
  });

  it("interrompe a trilha quando falta requisito", () => {
    const steps = trailOf(model, "REG-08").slice(2);
    expect(steps.every((s) => s.related.length === 0 && s.state === "insufficient")).toBe(true);
  });

  it("encontra as regras que levam a qualquer tipo de item", () => {
    expect(rulesFor(model, "EVD-04")).toEqual(["REG-06"]);
    expect(rulesFor(model, "API-02")).toEqual(["REG-01", "REG-06"]);
    expect(rulesFor(model, "PRO-03")).toEqual(["REG-07", "REG-08"]);
    expect(rulesFor(model, "XXX-99")).toEqual([]);
  });

  it("não entra em laço quando os vínculos são circulares", () => {
    const loop: ProjectModel = {
      items: [
        { id: "A", kind: "REQ", name: "A" },
        { id: "B", kind: "REQ", name: "B" },
      ],
      links: [
        { from: "A", to: "B", state: "declared" },
        { from: "B", to: "A", state: "declared" },
      ],
    };
    expect(rulesFor(loop, "A")).toEqual([]);
  });

  it("só tem vínculos entre itens que existem nas fixtures", () => {
    for (const l of model.links) {
      expect(findItem(model, l.from), l.from).toBeDefined();
      expect(findItem(model, l.to), l.to).toBeDefined();
    }
  });
});

describe("lacunas", () => {
  it("lista cada ponto em que a trilha se interrompe", () => {
    expect(gapsOf(model).map((g) => [GAP_LABEL[g.type], g.item.id])).toEqual([
      ["Regra sem requisito", "REG-08"],
      ["Risco sem teste", "RSK-07"],
      ["Teste nunca executado", "TST-05"],
      ["Teste executado sem evidência", "TST-04"],
      ["Teste executado sem evidência", "TST-07"],
    ]);
  });

  it("inclui o teste que falhou sem evidência", () => {
    const links = model.links.filter((l) => l.from !== "TST-02");
    expect(gapsOf({ ...model, links }).map((g) => g.item.id)).toContain("TST-02");
  });
});

describe("cobertura", () => {
  it("calcula numerador e denominador a partir dos itens", () => {
    expect(coverage(model).map((m) => [m.value, m.total])).toEqual([[3, 7], [3, 8], [6, 7]]);
  });

  it("não inventa valores para um projeto vazio", () => {
    expect(coverage({ items: [], links: [] }).every((m) => m.total === 0)).toBe(true);
  });
});
