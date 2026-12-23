"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useDemoState } from "@/lib/demo-store";
import type { DecisionInput } from "@/lib/agents";
import type { ItemInput } from "@/lib/domain";
import { gateway } from "./gateway";

export const useProjects = () =>
  useQuery({ queryKey: ["projects"], queryFn: () => gateway.listProjects() });

export function useSaveProject() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: gateway.saveProject,
    onSuccess: () => client.invalidateQueries({ queryKey: ["projects"] }),
  });
}

export function useProjectModel() {
  const projectId = useDemoState()?.projectId;
  return useQuery({
    queryKey: ["project-model", projectId],
    queryFn: () => gateway.getProjectModel(projectId!),
    enabled: Boolean(projectId),
  });
}

export function useSaveItem() {
  const client = useQueryClient();
  const projectId = useDemoState()?.projectId;
  return useMutation({
    mutationFn: (input: ItemInput) => gateway.saveItem(projectId!, input),
    onSuccess: () => client.invalidateQueries({ queryKey: ["project-model", projectId] }),
  });
}

export function useAgentWork() {
  const projectId = useDemoState()?.projectId;
  return useQuery({
    queryKey: ["agent-work", projectId],
    queryFn: () => gateway.getAgentWork(projectId!),
    enabled: Boolean(projectId),
  });
}

export function useRunGapAnalysis() {
  const client = useQueryClient();
  const projectId = useDemoState()?.projectId;
  return useMutation({
    mutationFn: () => gateway.runGapAnalysis(projectId!),
    onSuccess: () => client.invalidateQueries({ queryKey: ["agent-work", projectId] }),
  });
}

export function useDecide() {
  const client = useQueryClient();
  const projectId = useDemoState()?.projectId;
  return useMutation({
    mutationFn: (input: DecisionInput) => gateway.decide(projectId!, input),
    onSuccess: () => client.invalidateQueries({ queryKey: ["agent-work", projectId] }),
  });
}
