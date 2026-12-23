"use client";

import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { EmptyState, ErrorState, LoadingState } from "@/components/states";
import { useProjectModel } from "@/lib/data/queries";
import { ofKind, type ProjectModel } from "@/lib/domain";
import { NoProcesses } from "./no-processes";

/** Tela de consulta do projeto ativo: trata carregamento, falha e projeto sem processos ou regras. */
export function ModelView({
  title,
  description,
  children,
}: {
  title: string;
  description: React.ReactNode;
  children: (model: ProjectModel) => React.ReactNode;
}) {
  const { data: model, isPending, isError, error, refetch } = useProjectModel();
  return (
    <>
      <PageHeader title={title} description={description} />
      {isError ? (
        <ErrorState title={`${title}: os dados não carregaram`} error={error} onRetry={() => void refetch()} />
      ) : isPending ? (
        <LoadingState />
      ) : !ofKind(model, "PRO").length ? (
        <NoProcesses />
      ) : !ofKind(model, "REG").length ? (
        <EmptyState title="Este projeto ainda não tem regras de negócio">
          <p>A análise começa pelas regras.</p>
          <Link href="/regras" className="text-link">
            Ir para Regras de negócio
          </Link>
        </EmptyState>
      ) : (
        children(model)
      )}
    </>
  );
}
