"use client";

import { useState } from "react";
import { PageHeader } from "@/components/page-header";
import { ErrorState, LoadingState } from "@/components/states";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useProjectModel } from "@/lib/data/queries";
import { useCan } from "@/lib/demo-store";
import { KIND_LABEL, ofKind, searchItems, type EditableKind, type Item, type ProjectModel } from "@/lib/domain";
import { ItemDialog, savedNotice } from "./item-dialog";
import { ItemLink } from "./item-link";
import { NoProcesses } from "./no-processes";

export type CatalogColumn = { label: string; cell: (item: Item, model: ProjectModel) => React.ReactNode };

/** Catálogo com busca, cadastro e edição, usado por Processos e por Regras de negócio. */
export function Catalog({
  kind,
  title,
  description,
  columns,
}: {
  kind: EditableKind;
  title: string;
  description: string;
  columns: CatalogColumn[];
}) {
  const { data: model, isPending, isError, error, refetch } = useProjectModel();
  const canWrite = useCan("process:write");
  const [term, setTerm] = useState("");
  const [dialog, setDialog] = useState<{ item?: Item } | null>(null);
  const [notice, setNotice] = useState("");

  const noun = KIND_LABEL[kind].toLowerCase();
  const processes = model ? ofKind(model, "PRO") : [];
  const all = model ? ofKind(model, kind) : [];
  const found = searchItems(all, term);

  return (
    <>
      <PageHeader
        title={title}
        description={description}
        action={
          !canWrite ? (
            <p className="text-sm text-muted-foreground">Seu perfil permite somente leitura</p>
          ) : (
            processes.length > 0 && <Button onClick={() => setDialog({})}>Cadastrar {noun}</Button>
          )
        }
      />
      <p role="status" className="mt-3 min-h-6 font-semibold">
        {notice}
      </p>
      {isError ? (
        <ErrorState title={`${title}: os dados não carregaram`} error={error} onRetry={() => void refetch()} />
      ) : isPending ? (
        <LoadingState />
      ) : !processes.length ? (
        <NoProcesses onCreate={kind === "PRO" ? () => setDialog({}) : undefined} />
      ) : !all.length ? (
        <p className="mt-4">Nenhuma regra cadastrada neste projeto.</p>
      ) : (
        <>
          <div className="my-4 max-w-md space-y-2">
            <Label htmlFor="catalog-search" className="text-base">
              Buscar {noun} por ID ou nome
            </Label>
            <Input
              id="catalog-search"
              type="search"
              autoComplete="off"
              value={term}
              onChange={(event) => setTerm(event.target.value)}
            />
            <p aria-live="polite" className="text-sm text-muted-foreground">
              {term.trim() ? `${found.length} de ${all.length}` : `${all.length} no total`}
            </p>
          </div>
          {found.length ? (
            <div className="overflow-x-auto" role="region" tabIndex={0} aria-label={`Lista: ${title}`}>
              <table className="w-full min-w-[640px]">
                <thead>
                  <tr>
                    <th scope="col">{KIND_LABEL[kind]}</th>
                    {columns.map(({ label }) => (
                      <th key={label} scope="col">
                        {label}
                      </th>
                    ))}
                    {canWrite && <th scope="col">Ações</th>}
                  </tr>
                </thead>
                <tbody>
                  {found.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <ItemLink item={item} />
                      </td>
                      {columns.map(({ label, cell }) => (
                        <td key={label}>{cell(item, model)}</td>
                      ))}
                      {canWrite && (
                        <td>
                          <Button variant="outline" aria-label={`Editar ${item.id}`} onClick={() => setDialog({ item })}>
                            Editar
                          </Button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p>Nenhum resultado. Tente outro termo.</p>
          )}
        </>
      )}
      {dialog && (
        <ItemDialog
          kind={kind}
          item={dialog.item}
          processes={processes}
          onClose={() => setDialog(null)}
          onSaved={(saved) => {
            setNotice(savedNotice(saved, Boolean(dialog.item)));
            // Um filtro ativo poderia esconder o item recém-cadastrado.
            if (!dialog.item) setTerm("");
            setDialog(null);
          }}
        />
      )}
    </>
  );
}
