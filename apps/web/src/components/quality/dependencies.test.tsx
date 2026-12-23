import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it } from "vitest";
import { Components } from "@/app/(app)/componentes/components";
import { Graph } from "@/app/(app)/grafo/graph";
import { Impact } from "@/app/(app)/impacto/impact";
import { Providers } from "@/components/providers";
import { fixtureModels } from "@/lib/data/fixtures";
import { setDemoState, type DemoState } from "@/lib/demo-store";

function setup(element: React.ReactNode, state: Partial<DemoState> = {}) {
  setDemoState({ role: "viewer", ...state });
  render(<Providers>{element}</Providers>);
  return userEvent.setup();
}
const { items, links } = fixtureModels["PRJ-1"];

it("lista as regras que usam cada componente", async () => {
  const models = {
    "PRJ-1": { items: [...items, { id: "SIS-03", kind: "SIS" as const, name: "Sem uso" }], links },
  };
  setup(<Components />, { models });
  const row = await screen.findByRole("row", { name: /API-02/ });
  expect(within(row).getAllByRole("link").map((l) => l.getAttribute("href"))).toEqual([
    "/itens/API-02", "/itens/REG-01", "/itens/REG-06",
  ]);
  expect(screen.getByRole("row", { name: /SIS-03/ })).toHaveTextContent("Nenhuma regra");
});

it("mostra o que rever em cada regra afetada, inclusive quando não há nada vinculado", async () => {
  const user = setup(<Impact />);
  await user.selectOptions(await screen.findByLabelText("Componente que vai mudar"), "TAB-03");
  expect(screen.getByRole("heading", { name: "2 regras afetadas por TAB-03" })).toBeVisible();
  const first = screen.getByRole("article", { name: /REG-07/ });
  expect(within(first).getAllByRole("listitem").map((l) => l.textContent?.slice(0, 6))).toEqual(["REQ-07", "RSK-07"]);
  expect(screen.getByRole("article", { name: /REG-08/ })).toHaveTextContent("Nenhum requisito, risco ou teste");
});

it("destaca um item do grafo e limpa a seleção ao trocar de processo", async () => {
  const user = setup(<Graph />);
  const node = await screen.findByRole("button", { name: /^TST-01/ });
  await user.click(node);
  expect(node).toHaveAttribute("aria-pressed", "true");
  expect(screen.getByRole("status")).toHaveTextContent("TST-01 alcança ou depende de 4 itens");
  await user.selectOptions(screen.getByLabelText("Processo"), "PRO-02");
  expect(screen.getByRole("status")).toBeEmptyDOMElement();
  expect(screen.queryByRole("button", { name: /^TST-01/ })).not.toBeInTheDocument();
});

it("explica quando o processo não tem regras ou o projeto não tem componentes", async () => {
  const process = { id: "PRO-04", kind: "PRO" as const, name: "Novo" };
  const models = { "PRJ-1": { items: [process, ...items.filter((i) => i.kind === "REG")], links: [] } };
  setup(
    <>
      <Graph />
      <Impact />
    </>,
    { models },
  );
  expect(await screen.findByText("Este processo ainda não tem regras.")).toBeVisible();
  expect(await screen.findByText("Nenhum componente para analisar")).toBeVisible();
});
