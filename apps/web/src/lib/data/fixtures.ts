import type { AgentWork } from "@/lib/agents";
import type { Item, Kind, Link, LinkState, Project, ProjectModel, TestResult } from "@/lib/domain";

/* FIXTURES SINTÉTICAS. Nenhum valor vem de sistema real. */

export const fixtureProjects: Project[] = [
  { id: "PRJ-1", name: "Migração do faturamento", description: "Preparação da troca do ERP financeiro" },
  { id: "PRJ-2", name: "Portal de fornecedores", description: "Projeto recém-criado, ainda sem processos" },
];

const item = (id: string, name: string, extra: Partial<Item> = {}): Item => ({
  id,
  kind: id.slice(0, 3) as Kind,
  name,
  ...extra,
});
const risk = (id: string, name: string, probability: number, impact: number) =>
  item(id, name, { risk: { probability, impact } });
const test = (id: string, name: string, result: TestResult) => item(id, name, { result });

const items: Item[] = [
  item("PRO-01", "Pedido ao recebimento"),
  item("PRO-02", "Devolução e crédito"),
  item("PRO-03", "Cadastro de cliente"),
  item("REG-01", "Pedido acima do limite de crédito exige aprovação"),
  item("REG-02", "Desconto acima de 15% exige aprovação comercial"),
  item("REG-03", "Fatura só é emitida após a expedição"),
  item("REG-04", "Imposto segue o endereço de entrega"),
  item("REG-05", "Devolução é aceita até 30 dias após a entrega"),
  item("REG-06", "Crédito não excede o valor da fatura original"),
  item("REG-07", "Documento fiscal do cliente é único"),
  item("REG-08", "Cliente inativo não recebe novos pedidos"),
  item("REQ-01", "Bloquear pedido sem aprovação de crédito"),
  item("REQ-02", "Solicitar aprovação de desconto"),
  item("REQ-03", "Validar expedição antes de faturar"),
  item("REQ-04", "Calcular imposto por destino"),
  item("REQ-05", "Validar prazo de devolução"),
  item("REQ-06", "Limitar valor do crédito"),
  item("REQ-07", "Impedir cadastro duplicado"),
  risk("RSK-01", "Venda liberada sem análise de crédito", 4, 5),
  risk("RSK-02", "Desconto indevido reduz a margem", 3, 3),
  risk("RSK-03", "Fatura emitida sem entrega", 2, 5),
  risk("RSK-04", "Imposto incorreto após a migração", 4, 4),
  risk("RSK-05", "Devolução aceita fora do prazo", 2, 2),
  risk("RSK-06", "Crédito emitido em duplicidade", 3, 4),
  risk("RSK-07", "Cliente cadastrado duas vezes", 3, 2),
  test("TST-01", "Pedido acima do limite fica bloqueado", "passed"),
  test("TST-02", "Duas aprovações simultâneas", "failed"),
  test("TST-03", "Desconto de 16% pede aprovação", "passed"),
  test("TST-04", "Faturar pedido não expedido", "passed"),
  test("TST-05", "Imposto em entrega interestadual", "not-run"),
  test("TST-06", "Crédito repetido para a mesma fatura", "failed"),
  test("TST-07", "Devolução no 31º dia", "passed"),
  item("EVD-01", "Log da execução de TST-01"),
  item("EVD-02", "Resposta HTTP de TST-02"),
  item("EVD-03", "Captura de tela de TST-03"),
  item("EVD-04", "Consulta SQL de TST-06"),
  item("API-01", "API de pedidos"),
  item("API-02", "API de crédito"),
  item("SIS-01", "ERP financeiro"),
  item("SIS-02", "CRM"),
  item("TAB-01", "pedidos"),
  item("TAB-02", "faturas"),
  item("TAB-03", "clientes"),
  item("EVT-01", "PedidoExpedido"),
];

const byState: Record<Exclude<LinkState, "insufficient">, string> = {
  confirmed: `PRO-01>REG-01 PRO-01>REG-02 PRO-02>REG-06 REG-01>REQ-01 REG-02>REQ-02 REG-06>REQ-06
    REQ-01>RSK-01 REQ-06>RSK-06 RSK-01>TST-01 RSK-01>TST-02 RSK-02>TST-03 RSK-06>TST-06
    TST-01>EVD-01 TST-02>EVD-02 TST-03>EVD-03 TST-06>EVD-04
    REG-01>API-02 REG-01>API-01 REG-06>API-02 REG-06>TAB-02`,
  declared: `PRO-01>REG-03 PRO-01>REG-04 PRO-02>REG-05 PRO-03>REG-07 REG-03>REQ-03 REG-04>REQ-04
    REG-05>REQ-05 REG-07>REQ-07 REQ-02>RSK-02 REQ-03>RSK-03 REQ-05>RSK-05 REQ-07>RSK-07
    RSK-03>TST-04 RSK-04>TST-05 RSK-05>TST-07 REG-01>TAB-01 REG-02>API-01 REG-03>EVT-01
    REG-03>TAB-02 REG-05>API-01 REG-07>TAB-03 REG-07>SIS-02`,
  hypothesis: `PRO-03>REG-08 REQ-04>RSK-04 REG-02>SIS-02 REG-04>SIS-01 REG-08>TAB-03`,
};

const links: Link[] = Object.entries(byState).flatMap(([state, pairs]) =>
  pairs
    .trim()
    .split(/\s+/)
    .map((pair) => {
      const [from, to] = pair.split(">");
      return { from, to, state: state as LinkState };
    }),
);

export const fixtureModels: Record<string, ProjectModel> = { "PRJ-1": { items, links } };

export const fixtureAgentWork: Record<string, AgentWork> = {
  "PRJ-1": {
    runs: [
      {
        id: "EXE-01",
        status: "failed",
        summary: "O serviço de análise não respondeu. Nenhuma sugestão foi gerada.",
      },
    ],
    suggestions: [],
    decisions: [],
  },
};
