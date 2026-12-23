"use client";

import { useRef, useState } from "react";
import { ErrorState } from "@/components/states";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { useDecide } from "@/lib/data/queries";

export function RejectDialog({
  suggestionId,
  returnFocus,
  onClose,
}: {
  suggestionId: string;
  returnFocus: React.RefObject<HTMLElement | null>;
  onClose: () => void;
}) {
  const decide = useDecide();
  const reasonInput = useRef<HTMLTextAreaElement>(null);
  const [reasonError, setReasonError] = useState("");

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (decide.isPending) return;
    const reason = String(new FormData(event.currentTarget).get("reason")).trim();
    if (!reason) {
      setReasonError("Escreva o motivo para que a decisão possa ser consultada depois.");
      reasonInput.current?.focus();
      return;
    }
    setReasonError("");
    decide.mutate({ suggestionId, outcome: "rejected", reason }, { onSuccess: onClose });
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="p-6 text-base sm:max-w-lg" initialFocus={reasonInput} finalFocus={returnFocus}>
        <DialogTitle className="text-xl font-bold">Rejeitar {suggestionId}</DialogTitle>
        <form noValidate onSubmit={submit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="reject-reason" className="text-base">
              Justificativa
            </Label>
            <textarea
              id="reject-reason"
              name="reason"
              ref={reasonInput}
              rows={3}
              aria-invalid={reasonError ? true : undefined}
              aria-describedby={reasonError ? "reject-reason-error" : undefined}
              className="w-full rounded-lg border border-input bg-background px-3 py-2 aria-invalid:border-destructive"
            />
            {reasonError && (
              <p id="reject-reason-error" role="alert" className="text-sm text-destructive">
                {reasonError}
              </p>
            )}
          </div>
          {decide.isError && <ErrorState title="A decisão não foi registrada" error={decide.error} />}
          <div className="flex flex-wrap gap-3">
            <Button type="submit" disabled={decide.isPending}>
              {decide.isPending ? "Enviando decisão" : "Rejeitar sugestão"}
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
