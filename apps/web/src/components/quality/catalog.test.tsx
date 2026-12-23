import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it } from "vitest";
import { Processes } from "@/app/(app)/processos/processes";
import { Rules } from "@/app/(app)/regras/rules";
import { Providers } from "@/components/providers";
import { fixtureModels } from "@/lib/data/fixtures";
import { getDemoState, setDemoState, type DemoState } from "@/lib/demo-store";

function setup(screenElement: React.ReactNode, state: Partial<DemoState> = {}) {
  setDemoState({ role: "engineer", ...state });
  render(<Providers>{screenElement}</Providers>);
  return userEvent.setup();
}
const row = (name: RegExp) => screen.findByRole("row", { name });

it("mostra o número de regras e o vínculo mais fraco de cada processo", async () => {
  setup(<Processes />);
  const cells = within(await row(/PRO-03/)).getAllByRole("cell");
  expect(cells[1]).toHaveTextContent("2");
  expect(cells[2]).toHaveTextContent("Hipótese");
});

it("busca sem diferenciar acentos e avisa quando não há resultado", async () => {
  const user = setup(<Rules />);
  const search = await screen.findByLabelText("Buscar regra por ID ou nome");
  await user.type(search, "CREDITO");
  expect(screen.getByText("2 de 8")).toBeVisible();
  await user.clear(search);
  await user.type(search, "zzz");
  expect(screen.getByText("Nenhum resultado. Tente outro termo.")).toBeVisible();
});

it("cadastra a regra com vínculo declarado ao processo escolhido", async () => {
  const user = setup(<Rules />);
  await user.click(await screen.findByRole("button", { name: "Cadastrar regra" }));
  await user.type(screen.getByLabelText("Nome"), "Regra de teste");
  await user.selectOptions(screen.getByLabelText("Processo"), "PRO-02");
  await user.click(screen.getByRole("button", { name: "Salvar regra" }));
  expect(await screen.findByText("REG-09 cadastrada.")).toBeVisible();
  const created = await row(/REG-09 Regra de teste/);
  expect(created).toHaveTextContent("PRO-02");
  expect(created).toHaveTextContent("Declarado");
});

it("edita o nome sem alterar os vínculos", async () => {
  const user = setup(<Processes />);
  const { links } = getDemoState().models["PRJ-1"];
  await user.click(await screen.findByRole("button", { name: "Editar PRO-01" }));
  await user.clear(screen.getByLabelText("Nome"));
  await user.type(screen.getByLabelText("Nome"), "Pedido renomeado");
  await user.click(screen.getByRole("button", { name: "Salvar processo" }));
  expect(await screen.findByText("PRO-01 atualizado.")).toBeVisible();
  expect(await row(/PRO-01 Pedido renomeado/)).toBeVisible();
  expect(getDemoState().models["PRJ-1"].links).toEqual(links);
});

it("recusa nome curto e devolve o foco ao campo", async () => {
  const user = setup(<Processes />);
  await user.click(await screen.findByRole("button", { name: "Cadastrar processo" }));
  await user.type(screen.getByLabelText("Nome"), "  abc  ");
  await user.click(screen.getByRole("button", { name: "Salvar processo" }));
  expect(screen.getByRole("alert")).toHaveTextContent("Use pelo menos 5 caracteres.");
  expect(screen.getByLabelText("Nome")).toHaveFocus();
  expect(getDemoState().models["PRJ-1"].items.filter((i) => i.kind === "PRO")).toHaveLength(3);
});

it("não indica sucesso quando a API falha ao salvar e preserva o que foi digitado", async () => {
  const user = setup(<Processes />);
  await user.click(await screen.findByRole("button", { name: "Cadastrar processo" }));
  setDemoState({ failApi: true });
  await user.type(screen.getByLabelText("Nome"), "Novo processo");
  await user.click(screen.getByRole("button", { name: "Salvar processo" }));
  expect(await screen.findByRole("alert")).toHaveTextContent("O processo não foi salvo");
  expect(screen.getByLabelText("Nome")).toHaveValue("Novo processo");
  expect(getDemoState().models["PRJ-1"].items.filter((i) => i.kind === "PRO")).toHaveLength(3);
});

it("não oferece cadastro nem edição ao perfil de leitura", async () => {
  setup(<Rules />, { role: "viewer" });
  await row(/REG-01/);
  expect(screen.queryByRole("button", { name: /Cadastrar|Editar/ })).not.toBeInTheDocument();
  expect(screen.getByText("Seu perfil permite somente leitura")).toBeVisible();
});

it("cadastra o primeiro processo de um projeto vazio", async () => {
  const user = setup(<Processes />, { projectId: "PRJ-2" });
  await user.click(await screen.findByRole("button", { name: "Cadastrar processo" }));
  await user.type(screen.getByLabelText("Nome"), "Primeiro processo");
  await user.click(screen.getByRole("button", { name: "Salvar processo" }));
  const cells = within(await row(/PRO-01 Primeiro processo/)).getAllByRole("cell");
  expect(cells[2]).toHaveTextContent("Dados insuficientes");
  expect(getDemoState().models["PRJ-1"]).toEqual(fixtureModels["PRJ-1"]);
});
