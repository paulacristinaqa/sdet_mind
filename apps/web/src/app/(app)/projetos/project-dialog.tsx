"use client";

import { useRef, useState } from "react";
import { ErrorState } from "@/components/states";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useSaveProject } from "@/lib/data/queries";
import type { Project } from "@/lib/domain";

export function ProjectDialog({
  project,
  onClose,
  onSaved,
}: {
  project?: Project;
  onClose: () => void;
  onSaved: (project: Project) => void;
}) {
  const save = useSaveProject();
  const nameInput = useRef<HTMLInputElement>(null);
  const [nameError, setNameError] = useState("");

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (save.isPending) return;
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name")).trim();
    const description = String(form.get("description")).trim();
    if (name.length < 5) {
      setNameError("Use pelo menos 5 caracteres.");
      nameInput.current?.focus();
      return;
    }
    setNameError("");
    save.mutate({ id: project?.id, name, description }, { onSuccess: onSaved });
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="p-6 text-base sm:max-w-lg" initialFocus={nameInput}>
        <DialogTitle className="text-xl font-bold">{project ? "Editar projeto" : "Criar projeto"}</DialogTitle>
        <form noValidate onSubmit={submit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="project-name" className="text-base">
              Nome
            </Label>
            <Input
              id="project-name"
              name="name"
              ref={nameInput}
              defaultValue={project?.name}
              autoComplete="off"
              aria-invalid={nameError ? true : undefined}
              aria-describedby={nameError ? "project-name-error" : undefined}
            />
            {nameError && (
              <p id="project-name-error" role="alert" className="text-sm text-destructive">
                {nameError}
              </p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="project-description" className="text-base">
              Descrição (opcional)
            </Label>
            <Input
              id="project-description"
              name="description"
              defaultValue={project?.description}
              autoComplete="off"
            />
          </div>
          {save.isError && <ErrorState title="O projeto não foi salvo" error={save.error} />}
          <div className="flex flex-wrap gap-3">
            <Button type="submit" disabled={save.isPending}>
              {save.isPending ? "Salvando" : "Salvar projeto"}
            </Button>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancelar
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
