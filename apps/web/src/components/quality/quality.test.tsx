import { render, screen, within } from "@testing-library/react";
import { expect, it } from "vitest";
import { fixtureModels } from "@/lib/data/fixtures";
import { Coverage } from "./coverage";
import { Trail } from "./trail";

const model = fixtureModels["PRJ-1"];

it("mostra as seis etapas com o estado de cada vínculo em texto", () => {
  render(<Trail model={model} ruleId="REG-04" />);
  const steps = screen.getAllByRole("listitem");
  expect(steps).toHaveLength(6);
  expect(within(steps[3]).getByText("Vínculo: hipótese")).toBeVisible();
  expect(within(steps[4]).getByText("Não executado")).toBeVisible();
  expect(within(steps[5]).getByText("Nenhum vínculo")).toBeVisible();
});

it("mostra 'Sem dados' em vez de zero por cento quando não há itens", () => {
  render(<Coverage model={{ items: [], links: [] }} />);
  expect(screen.getAllByText("Sem dados")).toHaveLength(3);
});
