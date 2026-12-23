import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it } from "vitest";
import { Providers } from "@/components/providers";
import { applyRun, emptyAgentWork } from "@/lib/agents";
import { fixtureModels } from "@/lib/data/fixtures";
import { getDemoState, setDemoState, type DemoState } from "@/lib/demo-store";
import { Runs } from "./runs";

const analysed = { "PRJ-1": applyRun(emptyAgentWork, fixtureModels["PRJ-1"]) };

function setup(state: Partial<DemoState> = {}) {
  setDemoState({ role: "lead", ...state });
  render(
    <Providers>
      <Runs />
    </Providers>,
  );
  return userEvent.setup();
}
const card = (id: string) => screen.findByRole("article", { name: new RegExp(id) });

it("executa a análise e aprova sem alterar o projeto", async () => {
  const user = setup();
  await user.click(await screen.findByRole("button", { name: "Executar análise" }));
  expect(await screen.findByText(/EXE-02 concluída/)).toBeVisible();
  await user.click(screen.getByRole("button", { name: "Aprovar SUG-01" }));
  expect(await within(await card("SUG-01")).findByText("Aprovada")).toBeVisible();
  expect(screen.getByRole("row", { name: /SUG-01 Aprovada Líder de qualidade/ })).toBeVisible();
  expect(screen.queryByRole("button", { name: "Aprovar SUG-01" })).not.toBeInTheDocument();
  expect(getDemoState().models).toEqual({ "PRJ-1": fixtureModels["PRJ-1"] });
});

it("exige justificativa para rejeitar", async () => {
  const user = setup({ agentWork: analysed });
  await user.click(await screen.findByRole("button", { name: "Rejeitar SUG-02" }));
  await user.click(screen.getByRole("button", { name: "Rejeitar sugestão" }));
  expect(screen.getByRole("alert")).toHaveTextContent("Escreva o motivo");
  expect(screen.getByLabelText("Justificativa")).toHaveFocus();
  expect(getDemoState().agentWork["PRJ-1"].decisions).toEqual([]);
  await user.type(screen.getByLabelText("Justificativa"), "Risco aceito");
  await user.click(screen.getByRole("button", { name: "Rejeitar sugestão" }));
  expect(await screen.findByRole("row", { name: /SUG-02 Rejeitada .* Risco aceito/ })).toBeVisible();
});

it("mantém a sugestão pendente quando a API falha e permite tentar de novo", async () => {
  const user = setup({ agentWork: analysed });
  const approve = await screen.findByRole("button", { name: "Aprovar SUG-01" });
  setDemoState({ failApi: true });
  await user.click(approve);
  expect(await screen.findByRole("alert")).toHaveTextContent("a sugestão continua pendente");
  expect(getDemoState().agentWork["PRJ-1"].decisions).toEqual([]);
  setDemoState({ failApi: false });
  await user.click(screen.getByRole("button", { name: "Aprovar SUG-01" }));
  expect(await within(await card("SUG-01")).findByText("Aprovada")).toBeVisible();
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
});

it("informa a falha da execução e se recupera", async () => {
  const user = setup();
  const run = await screen.findByRole("button", { name: "Executar análise" });
  setDemoState({ failApi: true });
  await user.click(run);
  expect(await screen.findByRole("alert")).toHaveTextContent("A execução falhou e nada foi gerado");
  expect(getDemoState().agentWork["PRJ-1"].suggestions).toEqual([]);
  setDemoState({ failApi: false });
  await user.click(screen.getByRole("button", { name: "Executar análise" }));
  expect(await screen.findByText(/EXE-02 concluída/)).toBeVisible();
});

it.each([
  ["engineer", 1],
  ["viewer", 0],
] as const)("perfil %s não decide", async (role, runButtons) => {
  setup({ role, agentWork: analysed });
  await card("SUG-01");
  expect(screen.queryByRole("button", { name: /Aprovar|Rejeitar/ })).not.toBeInTheDocument();
  expect(screen.queryAllByRole("button", { name: "Executar análise" })).toHaveLength(runButtons);
});
