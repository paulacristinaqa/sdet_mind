"use client";

import { useRef, useState } from "react";
import { ItemId, ItemLink } from "@/components/quality/item-link";
import { ErrorState } from "@/components/states";
import { Button } from "@/components/ui/button";
import { SUGGESTION_LABEL, type Suggestion } from "@/lib/agents";
import { useDecide } from "@/lib/data/queries";
import { useCan } from "@/lib/demo-store";
import { findItem, type ProjectModel } from "@/lib/domain";
import { RejectDialog } from "./reject-dialog";

export function SuggestionCard({ suggestion, model }: { suggestion: Suggestion; model: ProjectModel }) {
  const { id, title, reason, basis, status } = suggestion;
  const canDecide = useCan("suggestion:decide");
  const decide = useDecide();
  const [rejecting, setRejecting] = useState(false);
  // Os botões somem depois da decisão; o foco vai para o título para não se perder.
  const heading = useRef<HTMLHeadingElement>(null);

  return (
    <article aria-labelledby={`title-${id}`} className="space-y-3 border-t-2 border-foreground py-4">
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
        <h3 id={`title-${id}`} ref={heading} tabIndex={-1}>
          <ItemId id={id} /> {title}
        </h3>
        <strong>{SUGGESTION_LABEL[status]}</strong>
      </div>
      <p>{reason}</p>
      <div>
        <p className="text-sm font-semibold text-muted-foreground">Baseada em</p>
        <ul>
          {basis.map((itemId) => {
            const item = findItem(model, itemId);
            return <li key={itemId}>{item ? <ItemLink item={item} /> : <ItemId id={itemId} />}</li>;
          })}
        </ul>
      </div>
      {decide.isError && (
        <ErrorState title="A decisão não foi registrada e a sugestão continua pendente" error={decide.error} />
      )}
      {status === "pending" &&
        (canDecide ? (
          <div className="flex flex-wrap gap-3">
            <Button
              disabled={decide.isPending}
              onClick={() =>
                decide.mutate(
                  { suggestionId: id, outcome: "approved" },
                  { onSuccess: () => heading.current?.focus() },
                )
              }
            >
              {decide.isPending ? "Enviando decisão" : `Aprovar ${id}`}
            </Button>
            <Button variant="outline" disabled={decide.isPending} onClick={() => setRejecting(true)}>
              Rejeitar {id}
            </Button>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">Somente Líder de qualidade pode aprovar ou rejeitar.</p>
        ))}
      {rejecting && (
        <RejectDialog suggestionId={id} returnFocus={heading} onClose={() => setRejecting(false)} />
      )}
    </article>
  );
}
