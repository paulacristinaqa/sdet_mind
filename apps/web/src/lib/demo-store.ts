"use client";

import { useSyncExternalStore } from "react";
import { fixtureAgentWork, fixtureModels, fixtureProjects } from "@/lib/data/fixtures";
import type { AgentWork } from "@/lib/agents";
import type { Project, ProjectModel } from "@/lib/domain";

/** Estado da demonstração, guardado só nesta aba. Sai quando houver autenticação e API. */
export const ROLES = {
  lead: "Líder de qualidade",
  engineer: "Engenheira de qualidade",
  viewer: "Leitura",
} as const;
export type Role = keyof typeof ROLES;

export type Permission = "project:write" | "process:write" | "agent:run" | "suggestion:decide";
const GRANTS: Record<Role, Permission[]> = {
  lead: ["project:write", "process:write", "agent:run", "suggestion:decide"],
  engineer: ["project:write", "process:write", "agent:run"],
  viewer: [],
};

export type DemoState = {
  role: Role | null;
  projectId: string;
  focus: boolean;
  failApi: boolean;
  projects: Project[];
  models: Record<string, ProjectModel>;
  agentWork: Record<string, AgentWork>;
};

const KEY = "professional-suite.demo";
const initial: DemoState = {
  role: null,
  projectId: fixtureProjects[0].id,
  focus: false,
  failApi: false,
  projects: fixtureProjects,
  models: fixtureModels,
  agentWork: fixtureAgentWork,
};

const listeners = new Set<() => void>();
let cachedRaw: string | null = null;
let cached: DemoState = initial;

export function getDemoState(): DemoState {
  const raw = sessionStorage.getItem(KEY);
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    try {
      cached = raw ? { ...initial, ...JSON.parse(raw) } : initial;
    } catch {
      cached = initial;
    }
  }
  return cached;
}

export function setDemoState(patch: Partial<DemoState>) {
  sessionStorage.setItem(KEY, JSON.stringify({ ...getDemoState(), ...patch }));
  listeners.forEach((notify) => notify());
}

export function resetDemoData() {
  setDemoState({ ...initial, role: getDemoState().role });
}

const subscribe = (notify: () => void) => {
  listeners.add(notify);
  return () => void listeners.delete(notify);
};

/** `null` no servidor e na hidratação: ainda não se sabe se há sessão. */
export const useDemoState = () =>
  useSyncExternalStore<DemoState | null>(subscribe, getDemoState, () => null);

/** Só ajusta a interface. Quem autoriza é o servidor. */
export function useCan(permission: Permission) {
  const role = useDemoState()?.role;
  return role ? GRANTS[role].includes(permission) : false;
}
