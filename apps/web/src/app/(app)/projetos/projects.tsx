"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/page-header";
import { ItemId } from "@/components/quality/item-link";
import { ErrorState, LoadingState } from "@/components/states";
import { Button } from "@/components/ui/button";
import { useProjects } from "@/lib/data/queries";
import { setDemoState, useCan, useDemoState } from "@/lib/demo-store";
import type { Project } from "@/lib/domain";
import { ProjectDialog } from "./project-dialog";

export function Projects() {
  const router = useRouter();
  const activeId = useDemoState()?.projectId;
  const canWrite = useCan("project:write");
  const projects = useProjects();
  const [dialog, setDialog] = useState<{ project?: Project } | null>(null);
  const [notice, setNotice] = useState("");

  return (
    <>
      <PageHeader
        title="Projetos"
        description="O projeto ativo define o escopo de todas as telas."
        action={
          canWrite ? (
            <Button onClick={() => setDialog({})}>Criar projeto</Button>
          ) : (
            <p className="text-sm text-muted-foreground">Seu perfil permite somente leitura</p>
          )
        }
      />
      <p role="status" className="mt-3 min-h-6 font-semibold">
        {notice}
      </p>
      {projects.isError ? (
        <ErrorState title="Os projetos não carregaram" error={projects.error} onRetry={() => void projects.refetch()} />
      ) : projects.isPending ? (
        <LoadingState />
      ) : (
        <ul>
          {projects.data.map((project) => (
            <li key={project.id} className="flex flex-wrap items-center justify-between gap-4 border-t py-4">
              <div>
                <h2 className="text-base">{project.name}</h2>
                <p className="text-muted-foreground">
                  <ItemId id={project.id} /> {project.description}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                {project.id === activeId && <strong>Projeto ativo</strong>}
                {canWrite && (
                  <Button variant="outline" aria-label={`Editar ${project.name}`} onClick={() => setDialog({ project })}>
                    Editar
                  </Button>
                )}
                {project.id !== activeId && (
                  <Button
                    variant="outline"
                    aria-label={`Abrir ${project.name}`}
                    onClick={() => {
                      setDemoState({ projectId: project.id });
                      router.push("/");
                    }}
                  >
                    Abrir
                  </Button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
      {dialog && (
        <ProjectDialog
          project={dialog.project}
          onClose={() => setDialog(null)}
          onSaved={(saved) => {
            setNotice(`${saved.id} ${dialog.project ? "atualizado" : "criado"}.`);
            setDialog(null);
          }}
        />
      )}
    </>
  );
}
