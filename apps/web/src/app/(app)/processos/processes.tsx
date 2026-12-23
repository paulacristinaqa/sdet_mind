"use client";

import { Catalog, type CatalogColumn } from "@/components/quality/catalog";
import { LinkStateBadge } from "@/components/quality/link-state";
import { outgoing, weakest } from "@/lib/domain";

const columns: CatalogColumn[] = [
  { label: "Regras", cell: (process, model) => outgoing(model, process.id, "REG").length },
  {
    label: "Vínculo mais fraco",
    cell: (process, model) => (
      <LinkStateBadge state={weakest(outgoing(model, process.id, "REG").map((r) => r.state))} />
    ),
  },
];

export function Processes() {
  return (
    <Catalog
      kind="PRO"
      title="Processos"
      description="Cada processo reúne as regras que o governam."
      columns={columns}
    />
  );
}
