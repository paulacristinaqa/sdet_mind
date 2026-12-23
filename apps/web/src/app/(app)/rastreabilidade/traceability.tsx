"use client";

import Link from "next/link";
import { ItemId, ItemLink } from "@/components/quality/item-link";
import { LinkLegend, LinkStateBadge } from "@/components/quality/link-state";
import { ModelView } from "@/components/quality/model-view";
import { KIND_LABEL, ofKind, trailOf, type Kind } from "@/lib/domain";

const STAGES: Kind[] = ["REQ", "RSK", "TST", "EVD"];

export function Traceability() {
  return (
    <ModelView
      title="Rastreabilidade"
      description="Uma linha por regra. O traço mostra o vínculo mais fraco de cada etapa."
    >
      {(model) => (
        <>
          <LinkLegend />
          <div className="overflow-x-auto" role="region" tabIndex={0} aria-label="Matriz de rastreabilidade">
            <table className="w-full min-w-[860px]">
              <thead>
                <tr>
                  <th scope="col" className="w-1/3">
                    {KIND_LABEL.REG}
                  </th>
                  {STAGES.map((kind) => (
                    <th key={kind} scope="col">
                      {KIND_LABEL[kind]}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {ofKind(model, "REG").map((rule) => (
                  <tr key={rule.id}>
                    <td>
                      <ItemLink item={rule} />
                    </td>
                    {trailOf(model, rule.id)
                      .filter((step) => STAGES.includes(step.kind))
                      .map((step) => (
                        <td key={step.kind}>
                          <div className="flex flex-wrap gap-x-3">
                            {step.related.map(({ item }) => (
                              <Link
                                key={item.id}
                                href={`/itens/${item.id}`}
                                aria-label={`${item.id} ${item.name}`}
                                className="text-link"
                              >
                                <ItemId id={item.id} />
                              </Link>
                            ))}
                          </div>
                          <LinkStateBadge state={step.state} />
                        </td>
                      ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </ModelView>
  );
}
