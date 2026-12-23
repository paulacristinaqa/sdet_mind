"use client";

import { useState } from "react";
import { ItemLink } from "@/components/quality/item-link";
import { ItemSelect } from "@/components/quality/item-select";
import { LinkStateBadge } from "@/components/quality/link-state";
import { ModelView } from "@/components/quality/model-view";
import { EmptyState } from "@/components/states";
import { componentsOf, incoming, trailOf, type Kind, type ProjectModel } from "@/lib/domain";

const REVIEW: Kind[] = ["REQ", "RSK", "TST"];

export function Impact() {
  return (
    <ModelView title="Análise de impacto" description="O que rever se um componente mudar.">
      {(model) => <Analysis model={model} />}
    </ModelView>
  );
}

function Analysis({ model }: { model: ProjectModel }) {
  const components = componentsOf(model);
  const [selected, setSelected] = useState("");
  const component = components.find((c) => c.id === selected) ?? components[0];
  if (!component) return <EmptyState title="Nenhum componente para analisar" />;

  const rules = incoming(model, component.id, "REG");
  return (
    <>
      <ItemSelect label="Componente que vai mudar" items={components} value={component.id} onChange={setSelected} />
      <section aria-labelledby="affected">
        <div role="status">
          <h2 id="affected">
            {rules.length === 1 ? "1 regra afetada" : `${rules.length} regras afetadas`} por {component.id}
          </h2>
        </div>
        <p className="mt-2 mb-4 text-muted-foreground">
          Segue os vínculos cadastrados. Dependências que ninguém registrou não aparecem aqui.
        </p>
        {rules.map(({ item: rule, state }) => {
          const review = trailOf(model, rule.id)
            .filter((step) => REVIEW.includes(step.kind))
            .flatMap((step) => step.related);
          return (
            <article key={rule.id} aria-labelledby={`rule-${rule.id}`} className="space-y-2 border-t py-4">
              <h3 id={`rule-${rule.id}`}>
                <ItemLink item={rule} />
              </h3>
              <LinkStateBadge state={state} />
              {review.length ? (
                <>
                  <p className="text-sm font-semibold text-muted-foreground">Rever</p>
                  <ul>
                    {review.map(({ item }) => (
                      <li key={item.id}>
                        <ItemLink item={item} />
                      </li>
                    ))}
                  </ul>
                </>
              ) : (
                <p>Nenhum requisito, risco ou teste vinculado para rever.</p>
              )}
            </article>
          );
        })}
      </section>
    </>
  );
}
