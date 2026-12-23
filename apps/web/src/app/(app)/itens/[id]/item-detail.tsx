"use client";

import { useState } from "react";
import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { ItemDialog, savedNotice } from "@/components/quality/item-dialog";
import { ItemId, ItemLink } from "@/components/quality/item-link";
import { LinkStateBadge } from "@/components/quality/link-state";
import { Trail } from "@/components/quality/trail";
import { EmptyState, ErrorState, LoadingState } from "@/components/states";
import { Button } from "@/components/ui/button";
import { useProjectModel } from "@/lib/data/queries";
import { useCan } from "@/lib/demo-store";
import { findItem, incoming, isEditable, KIND_LABEL, outgoing, RESULT_LABEL, rulesFor } from "@/lib/domain";

export function ItemDetail({ id }: { id: string }) {
  const { data: model, isPending, isError, error, refetch } = useProjectModel();
  const canWrite = useCan("process:write");
  const [editing, setEditing] = useState(false);
  const [notice, setNotice] = useState("");
  if (isPending || isError)
    return (
      <>
        <PageHeader title={id} />
        {isError ? (
          <ErrorState title="O item não carregou" error={error} onRetry={() => void refetch()} />
        ) : (
          <LoadingState />
        )}
      </>
    );

  const item = findItem(model, id);
  if (!item)
    return (
      <>
        <PageHeader title="Item não encontrado" />
        <EmptyState title={`O projeto ativo não tem um item com o ID ${id}`}>
          <Link href="/" className="text-link">
            Voltar à Central de comando
          </Link>
        </EmptyState>
      </>
    );

  const rules = rulesFor(model, id);
  const related = [...incoming(model, id), ...outgoing(model, id)];
  return (
    <>
      <PageHeader
        title={item.name}
        description={
          <>
            {KIND_LABEL[item.kind]} <ItemId id={item.id} />
          </>
        }
        action={
          canWrite &&
          isEditable(item.kind) && (
            <Button variant="outline" onClick={() => setEditing(true)}>
              Editar {KIND_LABEL[item.kind].toLowerCase()}
            </Button>
          )
        }
      />
      {isEditable(item.kind) && (
        <p role="status" className="mt-3 min-h-6 font-semibold">
          {notice}
        </p>
      )}
      {editing && isEditable(item.kind) && (
        <ItemDialog
          kind={item.kind}
          item={item}
          onClose={() => setEditing(false)}
          onSaved={(saved) => {
            setNotice(savedNotice(saved, true));
            setEditing(false);
          }}
        />
      )}
      {item.risk && (
        <p className="mt-4">
          Probabilidade {item.risk.probability}, impacto {item.risk.impact}, em uma escala de 1 a 5.
        </p>
      )}
      {item.result && (
        <p className="mt-4">
          Último resultado: <strong>{RESULT_LABEL[item.result]}</strong>.
        </p>
      )}
      {item.kind === "EVD" && (
        <p className="mt-4">Conteúdo fictício. O arquivo original, a data e quem executou dependem da API.</p>
      )}
      <section className="mt-9" aria-labelledby="trail">
        <h2 id="trail">{rules.length > 1 ? "Trilhas até a evidência" : "Trilha até a evidência"}</h2>
        {rules.length ? (
          rules.map((rule) => <Trail key={rule} model={model} ruleId={rule} />)
        ) : (
          <p className="mt-2">Nenhuma regra vinculada.</p>
        )}
      </section>
      <section className="mt-9">
        <h2 id="direct" className="mb-2">
          Vínculos diretos
        </h2>
        {related.length ? (
          <div className="overflow-x-auto" role="region" tabIndex={0} aria-labelledby="direct">
            <table className="w-full">
              <thead>
                <tr>
                  <th scope="col">Item</th>
                  <th scope="col">Tipo</th>
                  <th scope="col">Vínculo</th>
                </tr>
              </thead>
              <tbody>
                {related.map(({ item: other, state }) => (
                  <tr key={other.id}>
                    <td>
                      <ItemLink item={other} />
                    </td>
                    <td>{KIND_LABEL[other.kind]}</td>
                    <td>
                      <LinkStateBadge state={state} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p>Nenhum vínculo cadastrado.</p>
        )}
      </section>
    </>
  );
}
