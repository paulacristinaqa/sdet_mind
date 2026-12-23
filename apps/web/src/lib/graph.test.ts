import { expect, it } from "vitest";
import { fixtureModels } from "./data/fixtures";
import { connectedTo, graphOf } from "./graph";

const model = fixtureModels["PRJ-1"];

it("mostra só o que as regras do processo alcançam", () => {
  const { columns, links } = graphOf(model, "PRO-02");
  expect(columns.map((c) => c.items.map((i) => i.id))).toEqual([
    ["API-01", "API-02", "TAB-02"],
    ["REG-06", "REG-05"],
    ["REQ-06", "REQ-05"],
    ["RSK-06", "RSK-05"],
    ["TST-06", "TST-07"],
    ["EVD-04"],
  ].map((ids, i) => (i === 0 ? expect.arrayContaining(ids) : ids)));
  expect(links.some((l) => l.from === "REG-01")).toBe(false);
});

it("destaca o que o item alcança e do que depende, sem incluir irmãos", () => {
  const { links } = graphOf(model, "PRO-01");
  expect([...connectedTo(links, "TST-01")].sort()).toEqual(["EVD-01", "REG-01", "REQ-01", "RSK-01", "TST-01"]);
});

it("não entra em laço e aceita processo inexistente", () => {
  const loop = [
    { from: "A", to: "B", state: "declared" as const },
    { from: "B", to: "A", state: "declared" as const },
  ];
  expect(connectedTo(loop, "A").size).toBe(2);
  expect(graphOf(model, "PRO-99").columns.every((c) => c.items.length === 0)).toBe(true);
});
