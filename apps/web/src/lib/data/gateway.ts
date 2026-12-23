import { applyDecision, applyRun, emptyAgentWork, type AgentWork, type DecisionInput } from "@/lib/agents";
import type { Item, ItemInput, Project, ProjectInput, ProjectModel } from "@/lib/domain";
import { getDemoState, ROLES, setDemoState } from "@/lib/demo-store";

export class GatewayError extends Error {
  constructor(readonly status: number) {
    super(`A API respondeu com erro ${status}`);
  }
}

/** Única porta de dados das telas. A versão HTTP será gerada do OpenAPI publicado pelo Codex. */
export interface Gateway {
  listProjects(): Promise<Project[]>;
  saveProject(input: ProjectInput): Promise<Project>;
  getProjectModel(projectId: string): Promise<ProjectModel>;
  saveItem(projectId: string, input: ItemInput): Promise<Item>;
  getAgentWork(projectId: string): Promise<AgentWork>;
  runGapAnalysis(projectId: string): Promise<void>;
  decide(projectId: string, input: DecisionInput): Promise<void>;
}

const emptyModel: ProjectModel = { items: [], links: [] };

async function respond() {
  await new Promise((resolve) => setTimeout(resolve, 200));
  if (getDemoState().failApi) throw new GatewayError(503);
}

const agentWorkOf = (projectId: string) => getDemoState().agentWork[projectId] ?? emptyAgentWork;
const saveAgentWork = (projectId: string, work: AgentWork) =>
  setDemoState({ agentWork: { ...getDemoState().agentWork, [projectId]: work } });

export const gateway: Gateway = {
  async listProjects() {
    await respond();
    return getDemoState().projects;
  },
  async saveProject({ id, name, description }) {
    await respond();
    const { projects } = getDemoState();
    const next = Math.max(0, ...projects.map((p) => Number(p.id.split("-")[1]))) + 1;
    const saved = { id: id ?? `PRJ-${next}`, name, description };
    setDemoState({
      projects: id ? projects.map((p) => (p.id === id ? saved : p)) : [...projects, saved],
    });
    return saved;
  },
  async getProjectModel(projectId) {
    await respond();
    return getDemoState().models[projectId] ?? emptyModel;
  },
  async saveItem(projectId, { kind, id, name, processId }) {
    await respond();
    const { models } = getDemoState();
    const { items, links } = models[projectId] ?? emptyModel;
    const ofSameKind = items.filter((i) => i.kind === kind);
    let saved: Item;
    let model: ProjectModel;
    if (id) {
      const current = ofSameKind.find((i) => i.id === id);
      if (!current) throw new GatewayError(404);
      saved = { ...current, name };
      model = { items: items.map((i) => (i.id === id ? saved : i)), links };
    } else {
      const next = Math.max(0, ...ofSameKind.map((i) => Number(i.id.split("-")[1]))) + 1;
      saved = { id: `${kind}-${String(next).padStart(2, "0")}`, kind, name };
      model = { items: [...items, saved], links };
      if (kind === "REG") {
        const process = items.find((i) => i.kind === "PRO" && i.id === processId);
        if (!process) throw new GatewayError(422);
        model.links = [...links, { from: process.id, to: saved.id, state: "declared" }];
      }
    }
    setDemoState({ models: { ...models, [projectId]: model } });
    return saved;
  },
  async getAgentWork(projectId) {
    await respond();
    return agentWorkOf(projectId);
  },
  async runGapAnalysis(projectId) {
    await respond();
    const model = getDemoState().models[projectId] ?? emptyModel;
    saveAgentWork(projectId, applyRun(agentWorkOf(projectId), model));
  },
  async decide(projectId, input) {
    await respond();
    const work = agentWorkOf(projectId);
    const suggestion = work.suggestions.find((s) => s.id === input.suggestionId);
    if (!suggestion) throw new GatewayError(404);
    if (suggestion.status !== "pending") throw new GatewayError(409);
    const { role } = getDemoState();
    if (!role) throw new GatewayError(401);
    saveAgentWork(projectId, applyDecision(work, input, ROLES[role], new Date().toISOString()));
  },
};
