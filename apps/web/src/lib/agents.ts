import { gapsOf, rulesFor, type Gap, type GapType, type ProjectModel } from "./domain";

/* Modelo de tela da Central de agentes. Também será mapeado a partir do OpenAPI. */

export const AGENTS = [
  "Orquestrador", "Descoberta", "Requisitos", "Arquitetura", "Riscos", "Projeto de testes", "Automação",
  "Qualidade de dados", "Observabilidade", "Desempenho", "Segurança", "Qualidade de IA", "Preparação SAP",
  "Análise de defeitos", "Relatórios",
];

export const RUN_LABEL = { completed: "Concluída", failed: "Falhou" } as const;
export type Run = { id: string; status: keyof typeof RUN_LABEL; summary: string };

export const SUGGESTION_LABEL = {
  pending: "Pendente de validação",
  approved: "Aprovada",
  rejected: "Rejeitada",
} as const;
export type SuggestionStatus = keyof typeof SUGGESTION_LABEL;
export type Suggestion = {
  id: string;
  gap: GapType;
  itemId: string;
  title: string;
  reason: string;
  /** Itens do projeto que sustentam a sugestão. */
  basis: string[];
  status: SuggestionStatus;
};

export type Outcome = Exclude<SuggestionStatus, "pending">;
/** A justificativa é obrigatória ao rejeitar. */
export type DecisionInput =
  | { suggestionId: string; outcome: "approved" }
  | { suggestionId: string; outcome: "rejected"; reason: string };
export type Decision = { suggestionId: string; outcome: Outcome; reason?: string; by: string; at: string };

export type AgentWork = { runs: Run[]; suggestions: Suggestion[]; decisions: Decision[] };
export const emptyAgentWork: AgentWork = { runs: [], suggestions: [], decisions: [] };

const ADVICE: Record<GapType, { title: (id: string) => string; reason: string }> = {
  "rule-without-requirement": {
    title: (id) => `Escrever um requisito para ${id}`,
    reason: "A regra não chega a nenhum requisito, então nada a verifica.",
  },
  "risk-without-test": {
    title: (id) => `Criar um teste para ${id}`,
    reason: "O risco não tem teste vinculado.",
  },
  "test-not-run": {
    title: (id) => `Executar ${id}`,
    reason: "O teste nunca foi executado.",
  },
  "run-without-evidence": {
    title: (id) => `Anexar evidência a ${id}`,
    reason: "O teste foi executado, mas nada comprova o resultado.",
  },
};

const nextId = (prefix: string, existing: { id: string }[]) =>
  `${prefix}-${String(Math.max(0, ...existing.map((e) => Number(e.id.split("-")[1]))) + 1).padStart(2, "0")}`;

/** Análise determinística: uma sugestão por lacuna. Repetir não duplica sugestões nem reabre decisões. */
export function applyRun(work: AgentWork, model: ProjectModel): AgentWork {
  const gaps = gapsOf(model);
  const matches = (s: Suggestion, g: Gap) => s.gap === g.type && s.itemId === g.item.id;
  // Uma sugestão pendente cuja lacuna já foi resolvida deixa de fazer sentido.
  const suggestions = work.suggestions.filter((s) => s.status !== "pending" || gaps.some((g) => matches(s, g)));
  let added = 0;
  // Inclui as retiradas agora, para que uma sugestão nova não receba o ID de outra na mesma execução.
  const issued: { id: string }[] = [...work.suggestions];
  for (const gap of gaps) {
    if (suggestions.some((s) => matches(s, gap))) continue;
    const { id: itemId } = gap.item;
    const { title, reason } = ADVICE[gap.type];
    const suggestion: Suggestion = {
      id: nextId("SUG", issued),
      gap: gap.type,
      itemId,
      title: title(itemId),
      reason,
      basis: [...new Set([itemId, ...rulesFor(model, itemId)])],
      status: "pending",
    };
    suggestions.push(suggestion);
    issued.push(suggestion);
    added++;
  }
  const count = (n: number, one: string, many: string) => (n === 1 ? `1 ${one}` : `${n} ${many}`);
  const run: Run = {
    id: nextId("EXE", work.runs),
    status: "completed",
    summary: `${count(gaps.length, "lacuna encontrada", "lacunas encontradas")}, ${count(added, "sugestão nova", "sugestões novas")}.`,
  };
  return { ...work, runs: [run, ...work.runs], suggestions };
}

/** Registra a decisão. Não altera nenhum item do projeto. */
export function applyDecision(work: AgentWork, input: DecisionInput, by: string, at: string): AgentWork {
  return {
    ...work,
    suggestions: work.suggestions.map((s) => (s.id === input.suggestionId ? { ...s, status: input.outcome } : s)),
    decisions: [{ ...input, by, at }, ...work.decisions],
  };
}
