"use client";

import { Catalog, type CatalogColumn } from "@/components/quality/catalog";
import { ItemLink } from "@/components/quality/item-link";
import { LinkStateBadge } from "@/components/quality/link-state";
import { incoming, weakest } from "@/lib/domain";

const columns: CatalogColumn[] = [
  {
    label: "Processo",
    cell: (rule, model) => {
      const processes = incoming(model, rule.id, "PRO");
      if (!processes.length) return "Nenhum processo";
      return processes.map(({ item }) => (
        <div key={item.id}>
          <ItemLink item={item} />
        </div>
      ));
    },
  },
  {
    label: "Vínculo com o processo",
    cell: (rule, model) => (
      <LinkStateBadge state={weakest(incoming(model, rule.id, "PRO").map((p) => p.state))} />
    ),
  },
];

export function Rules() {
  return (
    <Catalog
      kind="REG"
      title="Regras de negócio"
      description="Abra uma regra para seguir a trilha até a evidência."
      columns={columns}
    />
  );
}
