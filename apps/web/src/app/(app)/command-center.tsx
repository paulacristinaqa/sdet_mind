"use client";

import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { Coverage } from "@/components/quality/coverage";
import { ItemLink } from "@/components/quality/item-link";
import { Trail } from "@/components/quality/trail";
import { NoProcesses } from "@/components/quality/no-processes";
import { ErrorState, LoadingState } from "@/components/states";
import { buttonVariants } from "@/components/ui/button";
import { useAgentWork, useProjectModel, useProjects } from "@/lib/data/queries";
import { useDemoState } from "@/lib/demo-store";
import { cn } from "@/lib/utils";
import { ofKind, outgoing, risksBySeverity, rulesFor, type Item, type ProjectModel } from "@/lib/domain";

type Attention = { title: string; detail: string; href: string; action: string };
const openItem = ({ id }: Item) => ({ href: `/itens/${id}`, action: `Ver ${id}` });

function attentionList(model: ProjectModel, pending: number): Attention[] {
  const failed = ofKind(model, "TST").filter((t) => t.result === "failed");
  const untested = risksBySeverity(model).filter((r) => !outgoing(model, r.id, "TST").length);
  const list: Attention[] = [];
  if (pending)
    list.push({
      title: pending === 1 ? "1 sugestão aguarda revisão" : `${pending} sugestões aguardam revisão`,
      detail: "Geradas pela análise de lacunas e ainda não validadas",
      href: "/execucoes",
      action: "Revisar",
    });
  if (failed.length)
    list.push({
      title: failed.length === 1 ? "1 teste falhou" : `${failed.length} testes falharam`,
      detail: failed.map((t) => t.name).join("; "),
      ...openItem(failed[0]),
    });
  if (untested.length)
    list.push({
      title: untested.length === 1 ? "1 risco sem teste" : `${untested.length} riscos sem teste`,
      detail: untested.map((r) => r.name).join("; "),
      ...openItem(untested[0]),
    });
  return list;
}

export function CommandCenter() {
  const state = useDemoState();
  const projects = useProjects();
  const model = useProjectModel();
  const work = useAgentWork();
  const project = projects.data?.find((p) => p.id === state?.projectId);

  return (
    <>
      <PageHeader title="O que precisa de você" description={project?.name} />
      {model.isError || work.isError ? (
        <ErrorState
          title="Os dados do projeto não carregaram"
          error={(model.error ?? work.error)!}
          onRetry={() => {
            void model.refetch();
            void work.refetch();
            void projects.refetch();
          }}
        />
      ) : model.isPending || work.isPending ? (
        <LoadingState />
      ) : ofKind(model.data, "PRO").length === 0 ? (
        <NoProcesses />
      ) : (
        <Overview
          model={model.data}
          pending={work.data.suggestions.filter((s) => s.status === "pending").length}
          focus={state?.focus ?? false}
        />
      )}
    </>
  );
}

function Overview({ model, pending, focus }: { model: ProjectModel; pending: number; focus: boolean }) {
  const attention = attentionList(model, pending);
  const top = risksBySeverity(model)[0];
  return (
    <>
      {attention.length > 0 ? (
        <ul className="mt-4">
          {attention.map(({ title, detail, href, action }) => (
            <li key={title} className="flex flex-wrap items-center justify-between gap-4 border-t py-4">
              <div>
                <h2 className="text-base">{title}</h2>
                <p className="text-muted-foreground">{detail}</p>
              </div>
              <Link href={href} className={cn(buttonVariants({ variant: "outline" }))}>
                {action}
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4">Nenhum teste falhou e todo risco tem teste vinculado.</p>
      )}
      {top?.risk && (
        <section className="mt-9" aria-labelledby="top-risk">
          <h2 id="top-risk">Risco mais alto, da regra à evidência</h2>
          <p className="mt-2">
            <ItemLink item={top} />, com probabilidade {top.risk.probability} e impacto {top.risk.impact} em uma escala
            de 1 a 5.
          </p>
          {rulesFor(model, top.id).map((id) => (
            <Trail key={id} model={model} ruleId={id} />
          ))}
        </section>
      )}
      {!focus && (
        <section className="mt-9" aria-labelledby="coverage">
          <h2 id="coverage" className="mb-4">
            Cobertura do projeto
          </h2>
          <Coverage model={model} />
        </section>
      )}
    </>
  );
}
