"use client";

import { ItemId } from "@/components/quality/item-link";
import { ModelView } from "@/components/quality/model-view";
import { ErrorState, LoadingState } from "@/components/states";
import { Button } from "@/components/ui/button";
import { RUN_LABEL, SUGGESTION_LABEL, type AgentWork } from "@/lib/agents";
import { useAgentWork, useRunGapAnalysis } from "@/lib/data/queries";
import { useCan } from "@/lib/demo-store";
import type { ProjectModel } from "@/lib/domain";
import { SuggestionCard } from "./suggestion-card";

export function Runs() {
  return (
    <ModelView
      title="Execuções e aprovações"
      description="Sugestões de agentes só viram decisão depois da sua revisão."
    >
      {(model) => <Work model={model} />}
    </ModelView>
  );
}

function Work({ model }: { model: ProjectModel }) {
  const { data: work, isPending, isError, error, refetch } = useAgentWork();
  if (isError)
    return <ErrorState title="As execuções não carregaram" error={error} onRetry={() => void refetch()} />;
  if (isPending) return <LoadingState />;
  return (
    <>
      <GapAnalysis work={work} />
      {work.suggestions.length > 0 && (
        <section className="mt-9" aria-labelledby="suggestions">
          <h2 id="suggestions">Sugestões para revisar</h2>
          <p className="mt-2 mb-4">Aprovar registra a decisão. Nenhum item do projeto é alterado sozinho.</p>
          {work.suggestions.map((s) => (
            <SuggestionCard key={s.id} suggestion={s} model={model} />
          ))}
        </section>
      )}
      <Decisions decisions={work.decisions} />
      <History runs={work.runs} />
    </>
  );
}

function GapAnalysis({ work }: { work: AgentWork }) {
  const canRun = useCan("agent:run");
  const run = useRunGapAnalysis();
  const last = work.runs[0];
  return (
    <section className="mt-9 space-y-3" aria-labelledby="analysis">
      <h2 id="analysis">Análise de lacunas de teste</h2>
      <p className="max-w-[68ch]">
        Simulação: percorre os vínculos do projeto ativo e sugere uma ação para cada lacuna. Nenhum agente real é
        chamado.
      </p>
      {canRun ? (
        <Button disabled={run.isPending} onClick={() => run.mutate()}>
          {run.isPending ? "Em execução" : "Executar análise"}
        </Button>
      ) : (
        <p className="text-sm text-muted-foreground">Seu perfil permite somente leitura</p>
      )}
      <p role="status" className="min-h-6 font-semibold">
        {run.isPending ? "Análise em execução." : run.isSuccess && last && `${last.id} concluída. ${last.summary}`}
      </p>
      {run.isError && <ErrorState title="A execução falhou e nada foi gerado" error={run.error} />}
    </section>
  );
}

function Decisions({ decisions }: { decisions: AgentWork["decisions"] }) {
  return (
    <section className="mt-9">
      <h2 id="decisions" className="mb-2">
        Decisões
      </h2>
      {decisions.length ? (
        <div className="overflow-x-auto" role="region" tabIndex={0} aria-labelledby="decisions">
          <table className="w-full min-w-[720px]">
            <thead>
              <tr>
                <th scope="col">Sugestão</th>
                <th scope="col">Decisão</th>
                <th scope="col">Por</th>
                <th scope="col">Data</th>
                <th scope="col">Justificativa</th>
              </tr>
            </thead>
            <tbody>
              {decisions.map((d) => (
                <tr key={d.suggestionId}>
                  <td>
                    <ItemId id={d.suggestionId} />
                  </td>
                  <td>{SUGGESTION_LABEL[d.outcome]}</td>
                  <td>{d.by}</td>
                  <td>
                    <time dateTime={d.at}>
                      {new Date(d.at).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" })}
                    </time>
                  </td>
                  <td className="wrap-anywhere">{d.reason ?? "Não informada"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p>Nenhuma decisão registrada.</p>
      )}
    </section>
  );
}

function History({ runs }: { runs: AgentWork["runs"] }) {
  return (
    <section className="mt-9">
      <h2 id="history" className="mb-2">
        Histórico de execuções
      </h2>
      {runs.length ? (
        <div className="overflow-x-auto" role="region" tabIndex={0} aria-labelledby="history">
          <table className="w-full min-w-[640px]">
            <thead>
              <tr>
                <th scope="col">Execução</th>
                <th scope="col">Estado</th>
                <th scope="col">Resultado</th>
                <th scope="col">Custo e latência</th>
              </tr>
            </thead>
            <tbody>
              {runs.map((r) => (
                <tr key={r.id}>
                  <td>
                    <ItemId id={r.id} />
                  </td>
                  <td className={r.status === "failed" ? "font-semibold text-destructive" : undefined}>
                    {RUN_LABEL[r.status]}
                  </td>
                  <td>{r.summary}</td>
                  <td className="text-muted-foreground">Não informado</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p>Nenhuma execução registrada.</p>
      )}
    </section>
  );
}
