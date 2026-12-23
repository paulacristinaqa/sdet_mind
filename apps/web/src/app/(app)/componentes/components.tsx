"use client";

import { ItemLink } from "@/components/quality/item-link";
import { ModelView } from "@/components/quality/model-view";
import { EmptyState } from "@/components/states";
import { COMPONENT_KINDS, componentsOf, incoming, ofKind } from "@/lib/domain";

const GROUP_LABEL: Record<(typeof COMPONENT_KINDS)[number], string> = {
  API: "APIs",
  SIS: "Sistemas",
  TAB: "Tabelas",
  EVT: "Eventos",
};

export function Components() {
  return (
    <ModelView title="Componentes" description="APIs, sistemas, tabelas e eventos citados pelas regras.">
      {(model) =>
        !componentsOf(model).length ? (
          <EmptyState title="Nenhum componente neste projeto" />
        ) : (
          COMPONENT_KINDS.filter((kind) => ofKind(model, kind).length).map((kind) => (
            <section key={kind} className="mt-9">
              <h2 id={`group-${kind}`} className="mb-2">
                {GROUP_LABEL[kind]}
              </h2>
              <div className="overflow-x-auto" role="region" tabIndex={0} aria-labelledby={`group-${kind}`}>
                <table className="w-full min-w-[640px] table-fixed">
                  <thead>
                    <tr>
                      <th scope="col">Componente</th>
                      <th scope="col">Usado por</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ofKind(model, kind).map((component) => {
                      const rules = incoming(model, component.id, "REG");
                      return (
                        <tr key={component.id}>
                          <td>
                            <ItemLink item={component} />
                          </td>
                          <td>
                            {rules.length
                              ? rules.map(({ item }) => (
                                  <div key={item.id}>
                                    <ItemLink item={item} />
                                  </div>
                                ))
                              : "Nenhuma regra"}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          ))
        )
      }
    </ModelView>
  );
}
