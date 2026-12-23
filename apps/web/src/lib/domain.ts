/** Modelo de tela. Não é contrato de API: será mapeado a partir do OpenAPI quando ele existir. */
export const LINK_STATES = ["confirmed", "declared", "hypothesis", "insufficient"] as const;
export type LinkState = (typeof LINK_STATES)[number];
export const LINK_LABEL: Record<LinkState, string> = {
  confirmed: "Confirmado",
  declared: "Declarado",
  hypothesis: "Hipótese",
  insufficient: "Dados insuficientes",
};

export const KIND_LABEL = {
  PRO: "Processo",
  REG: "Regra",
  REQ: "Requisito",
  RSK: "Risco",
  TST: "Teste",
  EVD: "Evidência",
  API: "API",
  SIS: "Sistema",
  TAB: "Tabela",
  EVT: "Evento",
} as const;
export type Kind = keyof typeof KIND_LABEL;

export const COMPONENT_KINDS = ["API", "SIS", "TAB", "EVT"] as const satisfies readonly Kind[];

export type TestResult = "passed" | "failed" | "not-run";
export const RESULT_LABEL: Record<TestResult, string> = {
  passed: "Passou",
  failed: "Falhou",
  "not-run": "Não executado",
};

export type Item = {
  id: string;
  kind: Kind;
  name: string;
  risk?: { probability: number; impact: number };
  result?: TestResult;
};
export type Link = { from: string; to: string; state: LinkState };
export type ProjectModel = { items: Item[]; links: Link[] };
export type Project = { id: string; name: string; description: string };
export type ProjectInput = { id?: string; name: string; description: string };

/** Só processos e regras são cadastrados na interface. O processo é exigido ao criar uma regra. */
export type EditableKind = "PRO" | "REG";
export type ItemInput = { kind: EditableKind; id?: string; name: string; processId?: string };
export const isEditable = (kind: Kind): kind is EditableKind => kind === "PRO" || kind === "REG";

export type Related = { item: Item; state: LinkState };

export const ofKind = (m: ProjectModel, kind: Kind) => m.items.filter((i) => i.kind === kind);
export const componentsOf = (m: ProjectModel) => COMPONENT_KINDS.flatMap((kind) => ofKind(m, kind));
export const findItem = (m: ProjectModel, id: string) => m.items.find((i) => i.id === id);

export function outgoing(m: ProjectModel, id: string, kind?: Kind): Related[] {
  return m.links.flatMap((l) => {
    const item = l.from === id ? findItem(m, l.to) : undefined;
    return item && (!kind || item.kind === kind) ? [{ item, state: l.state }] : [];
  });
}
export function incoming(m: ProjectModel, id: string, kind?: Kind): Related[] {
  return m.links.flatMap((l) => {
    const item = l.to === id ? findItem(m, l.from) : undefined;
    return item && (!kind || item.kind === kind) ? [{ item, state: l.state }] : [];
  });
}

/** O estado de uma etapa é o do seu vínculo mais fraco; sem vínculo, faltam dados. */
export function weakest(states: LinkState[]): LinkState {
  if (!states.length) return "insufficient";
  return LINK_STATES[Math.max(...states.map((s) => LINK_STATES.indexOf(s)))];
}

function uniqueByItem(related: Related[]): Related[] {
  const byId = new Map<string, Related>();
  for (const r of related) {
    const seen = byId.get(r.item.id);
    byId.set(r.item.id, seen ? { ...r, state: weakest([seen.state, r.state]) } : r);
  }
  return [...byId.values()];
}

export type TrailStep = { kind: Kind; related: Related[]; state: LinkState };

/** Trilha de uma regra: processo, regra, requisito, risco, teste e evidência. */
export function trailOf(m: ProjectModel, ruleId: string): TrailStep[] {
  const rule = findItem(m, ruleId);
  if (!rule) return [];
  const processes = incoming(m, ruleId, "PRO");
  const processState = weakest(processes.map((p) => p.state));
  const steps: TrailStep[] = [
    { kind: "PRO", related: processes, state: processState },
    { kind: "REG", related: [{ item: rule, state: processState }], state: processState },
  ];
  let current: Related[] = [{ item: rule, state: processState }];
  for (const kind of ["REQ", "RSK", "TST", "EVD"] as const) {
    current = uniqueByItem(current.flatMap((c) => outgoing(m, c.item.id, kind)));
    steps.push({ kind, related: current, state: weakest(current.map((c) => c.state)) });
  }
  return steps;
}

/** Regras que levam a um item; para um processo, as regras que ele contém. */
export function rulesFor(m: ProjectModel, id: string): string[] {
  const item = findItem(m, id);
  if (!item) return [];
  if (item.kind === "REG") return [id];
  if (item.kind === "PRO") return outgoing(m, id, "REG").map((r) => r.item.id);
  const visited = new Set<string>();
  const rules = new Set<string>();
  const climb = (current: string) => {
    if (visited.has(current)) return;
    visited.add(current);
    for (const { item: parent } of incoming(m, current)) {
      if (parent.kind === "REG") rules.add(parent.id);
      else climb(parent.id);
    }
  };
  climb(id);
  return [...rules];
}

const fold = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/** Busca por ID ou nome, sem diferenciar maiúsculas nem acentos. */
export const searchItems = (items: Item[], term: string) =>
  items.filter((i) => fold(`${i.id} ${i.name}`).includes(fold(term.trim())));

export const severity = (i: Item) => (i.risk ? i.risk.probability * i.risk.impact : 0);
export const risksBySeverity = (m: ProjectModel) =>
  ofKind(m, "RSK").sort((a, b) => severity(b) - severity(a));

export const GAP_LABEL = {
  "rule-without-requirement": "Regra sem requisito",
  "risk-without-test": "Risco sem teste",
  "test-not-run": "Teste nunca executado",
  "run-without-evidence": "Teste executado sem evidência",
} as const;
export type GapType = keyof typeof GAP_LABEL;
export type Gap = { type: GapType; item: Item };

/** Pontos em que a trilha se interrompe, na ordem regra, risco, teste e evidência. */
export function gapsOf(m: ProjectModel): Gap[] {
  const lacks = (kind: Kind) => (i: Item) => !outgoing(m, i.id, kind).length;
  const wasRun = (t: Item) => Boolean(t.result) && t.result !== "not-run";
  const tests = ofKind(m, "TST");
  const gaps = (type: GapType, items: Item[]): Gap[] => items.map((item) => ({ type, item }));
  return [
    ...gaps("rule-without-requirement", ofKind(m, "REG").filter(lacks("REQ"))),
    ...gaps("risk-without-test", risksBySeverity(m).filter(lacks("TST"))),
    ...gaps("test-not-run", tests.filter((t) => !wasRun(t))),
    ...gaps("run-without-evidence", tests.filter(wasRun).filter(lacks("EVD"))),
  ];
}

export type Measure = {
  name: string;
  value: number;
  total: number;
  numerator: string;
  limitation: string;
};

/** Indicadores sempre calculados dos itens carregados, com numerador e denominador. */
export function coverage(m: ProjectModel): Measure[] {
  const hasEvidence = (t: Item) => t.result !== "not-run" && outgoing(m, t.id, "EVD").length > 0;
  const verified = (reqId: string) =>
    outgoing(m, reqId, "RSK").some((r) =>
      outgoing(m, r.item.id, "TST").some((t) => hasEvidence(t.item)),
    );
  const requirements = ofKind(m, "REQ");
  const rules = ofKind(m, "REG");
  const risks = ofKind(m, "RSK");
  return [
    {
      name: "Requisitos verificados",
      value: requirements.filter((r) => verified(r.id)).length,
      total: requirements.length,
      numerator: "requisitos com ao menos um teste executado e com evidência anexada",
      limitation:
        "Um teste que falhou conta como verificação. A medida mostra o que foi verificado, não o que funciona.",
    },
    {
      name: "Regras de negócio verificadas",
      value: rules.filter((r) => outgoing(m, r.id, "REQ").some((q) => verified(q.item.id))).length,
      total: rules.length,
      numerator: "regras ligadas a um requisito verificado",
      limitation: "Regras sem requisito contam no denominador.",
    },
    {
      name: "Riscos com teste vinculado",
      value: risks.filter((r) => outgoing(m, r.id, "TST").length > 0).length,
      total: risks.length,
      numerator: "riscos com ao menos um teste, executado ou não",
      limitation: "Ter um teste vinculado não reduz o risco por si só.",
    },
  ];
}
