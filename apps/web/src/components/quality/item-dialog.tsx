"use client";

import { useRef, useState } from "react";
import { ErrorState } from "@/components/states";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useSaveItem } from "@/lib/data/queries";
import { KIND_LABEL, type EditableKind, type Item } from "@/lib/domain";

export function savedNotice({ id, kind }: Item, edited: boolean) {
  return `${id} ${edited ? "atualizad" : "cadastrad"}${kind === "REG" ? "a" : "o"}.`;
}

/** Cadastro e edição de processo ou regra. `processes` só é usado ao cadastrar uma regra. */
export function ItemDialog({
  kind,
  item,
  processes = [],
  onClose,
  onSaved,
}: {
  kind: EditableKind;
  item?: Item;
  processes?: Item[];
  onClose: () => void;
  onSaved: (item: Item) => void;
}) {
  const save = useSaveItem();
  const nameInput = useRef<HTMLInputElement>(null);
  const [nameError, setNameError] = useState("");
  const noun = KIND_LABEL[kind].toLowerCase();
  const choosesProcess = kind === "REG" && !item;

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (save.isPending) return;
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name")).trim();
    if (name.length < 5) {
      setNameError("Use pelo menos 5 caracteres.");
      nameInput.current?.focus();
      return;
    }
    setNameError("");
    const processId = choosesProcess ? String(form.get("process")) : undefined;
    save.mutate({ kind, id: item?.id, name, processId }, { onSuccess: onSaved });
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="p-6 text-base sm:max-w-lg" initialFocus={nameInput}>
        <DialogTitle className="text-xl font-bold">
          {item ? "Editar" : "Cadastrar"} {noun}
        </DialogTitle>
        <form noValidate onSubmit={submit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="item-name" className="text-base">
              Nome
            </Label>
            <Input
              id="item-name"
              name="name"
              ref={nameInput}
              defaultValue={item?.name}
              autoComplete="off"
              aria-invalid={nameError ? true : undefined}
              aria-describedby={nameError ? "item-name-error" : undefined}
            />
            {nameError && (
              <p id="item-name-error" role="alert" className="text-sm text-destructive">
                {nameError}
              </p>
            )}
          </div>
          {choosesProcess && (
            <div className="space-y-2">
              <Label htmlFor="item-process" className="text-base">
                Processo
              </Label>
              <select
                id="item-process"
                name="process"
                aria-describedby="item-process-hint"
                className="h-11 w-full rounded-lg border border-input bg-background px-3"
              >
                {processes.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.id} {p.name}
                  </option>
                ))}
              </select>
              <p id="item-process-hint" className="text-sm text-muted-foreground">
                O vínculo com o processo entra como declarado até haver evidência.
              </p>
            </div>
          )}
          {save.isError && (
            <ErrorState title={kind === "REG" ? "A regra não foi salva" : "O processo não foi salvo"} error={save.error} />
          )}
          <div className="flex flex-wrap gap-3">
            <Button type="submit" disabled={save.isPending}>
              {save.isPending ? "Salvando" : `Salvar ${noun}`}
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
