"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useDemoState } from "@/lib/demo-store";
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
