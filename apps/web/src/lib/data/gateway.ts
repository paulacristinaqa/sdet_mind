import type { Project, ProjectInput, ProjectModel } from "@/lib/domain";
import { getDemoState, setDemoState } from "@/lib/demo-store";
import { fixtureModels } from "./fixtures";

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
}

async function respond() {
  await new Promise((resolve) => setTimeout(resolve, 200));
  if (getDemoState().failApi) throw new GatewayError(503);
}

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
    return fixtureModels[projectId] ?? { items: [], links: [] };
  },
};
