"use client";

import { useState } from "react";
import { Coverage } from "@/components/quality/coverage";
import { ItemLink } from "@/components/quality/item-link";
import { ModelView } from "@/components/quality/model-view";
import { RiskMatrix } from "@/components/quality/risk-matrix";
import { Trail } from "@/components/quality/trail";
import { findItem, GAP_LABEL, gapsOf, ofKind, outgoing, RESULT_LABEL, rulesFor, type ProjectModel } from "@/lib/domain";

export function Quality() {
  return (
    <ModelView title="Inteligência de qualidade" description="Riscos, cobertura e lacunas do projeto ativo.">
      {(model) => <Overview model={model} />}
    </ModelView>
  );
}

function Overview({ model }: { model: ProjectModel }) {
  const [riskId, setRiskId] = useState<string>();
  const selected = riskId ? findItem(model, riskId) : undefined;
  const rules = selected ? rulesFor(model, selected.id) : [];
  const gaps = gapsOf(model);
  const tests = ofKind(model, "TST");
  return (
    <>
      <div className="mt-9 grid gap-9 xl:grid-cols-[3fr_2fr]">
        <section aria-labelledby="matrix" className="min-w-0">
          <h2 id="matrix">Matriz de riscos</h2>
          {ofKind(model, "RSK").length ? (
            <>
              <p className="mt-2 mb-4 text-muted-foreground">
                Impacto na vertical, probabilidade na horizontal. Selecione um risco para ver a trilha.
              </p>
              <RiskMatrix model={model} selected={riskId} onSelect={setRiskId} />
              <div role="status">
                {selected && (
                  <p className="mt-4">
                    Selecionado: <ItemLink item={selected} />
                  </p>
                )}
              </div>
            </>
          ) : (
            <p className="mt-2">Nenhum risco cadastrado.</p>
          )}
        </section>
        <section aria-labelledby="coverage">
          <h2 id="coverage" className="mb-4">
            Cobertura
          </h2>
          <Coverage model={model} stacked />
        </section>
      </div>
      {selected && (
        <section className="mt-9" aria-labelledby="risk-trail">
          <h2 id="risk-trail">Trilha de {selected.id}</h2>
          {rules.length ? (
            rules.map((id) => <Trail key={id} model={model} ruleId={id} />)
          ) : (
            <p className="mt-2">Nenhuma regra vinculada.</p>
          )}
        </section>
      )}
      <section className="mt-9">
        <h2 id="gaps" className="mb-2">
          Lacunas de teste
        </h2>
        {gaps.length ? (
          <div className="overflow-x-auto" role="region" tabIndex={0} aria-labelledby="gaps">
            <table className="w-full">
              <thead>
                <tr>
                  <th scope="col">Lacuna</th>
                  <th scope="col">Item</th>
                </tr>
              </thead>
              <tbody>
                {gaps.map(({ type, item }) => (
                  <tr key={`${type} ${item.id}`}>
                    <td>{GAP_LABEL[type]}</td>
                    <td>
                      <ItemLink item={item} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p>Nenhuma lacuna encontrada nos itens cadastrados.</p>
        )}
      </section>
      <section className="mt-9">
        <h2 id="tests" className="mb-2">
          Estado dos testes
        </h2>
        {tests.length ? (
          <div className="overflow-x-auto" role="region" tabIndex={0} aria-labelledby="tests">
            <table className="w-full min-w-[640px]">
              <thead>
                <tr>
                  <th scope="col">Teste</th>
                  <th scope="col">Resultado</th>
                  <th scope="col">Evidência</th>
                </tr>
              </thead>
              <tbody>
                {tests.map((test) => {
                  const evidence = outgoing(model, test.id, "EVD");
                  return (
                    <tr key={test.id}>
                      <td>
                        <ItemLink item={test} />
                      </td>
                      <td className={test.result === "failed" ? "font-semibold text-destructive" : undefined}>
                        {RESULT_LABEL[test.result ?? "not-run"]}
                      </td>
                      <td>
                        {evidence.length
                          ? evidence.map(({ item }) => (
                              <div key={item.id}>
                                <ItemLink item={item} />
                              </div>
                            ))
                          : "Sem evidência"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <p>Nenhum teste cadastrado.</p>
        )}
      </section>
    </>
  );
}
