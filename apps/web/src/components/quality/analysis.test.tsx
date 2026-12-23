import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it } from "vitest";
import { Quality } from "@/app/(app)/qualidade/quality";
import { Traceability } from "@/app/(app)/rastreabilidade/traceability";
import { Providers } from "@/components/providers";
import { setDemoState, type DemoState } from "@/lib/demo-store";

function setup(element: React.ReactNode, state: Partial<DemoState> = {}) {
  setDemoState({ role: "engineer", ...state });
  render(<Providers>{element}</Providers>);
  return userEvent.setup();
}
const onlyRule = {
  "PRJ-2": {
    items: [
      { id: "PRO-01", kind: "PRO" as const, name: "Processo" },
      { id: "REG-01", kind: "REG" as const, name: "Regra nova" },
    ],
    links: [{ from: "PRO-01", to: "REG-01", state: "declared" as const }],
  },
};

it("posiciona o risco pelos eixos e alterna a seleção", async () => {
  const user = setup(<Quality />);
  const risk = await screen.findByRole("button", { name: /^RSK-01.*probabilidade 4, impacto 5/ });
  const row = risk.closest("tr")!;
  expect(within(row).getByRole("rowheader")).toHaveTextContent("5");
  expect(risk.closest("td")!.cellIndex).toBe(4);
  await user.click(risk);
  expect(risk).toHaveAttribute("aria-pressed", "true");
  expect(screen.getByRole("region", { name: "Trilha da regra REG-01" })).toBeVisible();
  await user.click(risk);
  expect(screen.queryByRole("region", { name: "Trilha da regra REG-01" })).not.toBeInTheDocument();
});

it("mostra a lacuna de uma regra nova mesmo sem riscos nem testes", async () => {
  setup(<Quality />, { projectId: "PRJ-2", models: onlyRule });
  expect(await screen.findByRole("row", { name: /Regra sem requisito REG-01/ })).toBeVisible();
  expect(screen.getByText("Nenhum risco cadastrado.")).toBeVisible();
  expect(screen.getByText("Nenhum teste cadastrado.")).toBeVisible();
});

it("mostra uma linha por regra com o estado de cada etapa", async () => {
  setup(<Traceability />);
  const cells = within(await screen.findByRole("row", { name: /REG-04/ })).getAllByRole("cell");
  expect(cells.slice(1).map((c) => c.textContent)).toEqual([
    "REQ-04Declarado", "RSK-04Hipótese", "TST-05Declarado", "Dados insuficientes",
  ]);
  expect(screen.getAllByRole("row")).toHaveLength(9);
});

it("orienta quando o projeto está vazio", async () => {
  setup(<Traceability />, { projectId: "PRJ-2" });
  expect(await screen.findByText("Este projeto ainda não tem processos")).toBeVisible();
});

it("informa a falha da API", async () => {
  setup(<Quality />, { failApi: true });
  expect(await screen.findByRole("alert")).toHaveTextContent("os dados não carregaram");
});
