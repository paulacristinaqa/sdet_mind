import { COMPONENT_KINDS, findItem, outgoing, type Item, type Kind, type Link, type ProjectModel } from "./domain";

export type GraphColumn = { label: string; items: Item[] };
export type ProcessGraph = { columns: GraphColumn[]; links: Link[] };

/** Itens alcançados pelas regras de um processo, em colunas, e os vínculos entre eles. */
export function graphOf(m: ProjectModel, processId: string): ProcessGraph {
  const step = (from: Item[], kinds: readonly Kind[]): Item[] => {
    const ids = new Set(
      from.flatMap((i) => outgoing(m, i.id).filter((r) => kinds.includes(r.item.kind)).map((r) => r.item.id)),
    );
    return [...ids].map((id) => findItem(m, id)!);
  };
  const process = findItem(m, processId);
  const rules = process ? step([process], ["REG"]) : [];
  const requirements = step(rules, ["REQ"]);
  const risks = step(requirements, ["RSK"]);
  const tests = step(risks, ["TST"]);
  const columns = [
    { label: "Componentes", items: step(rules, COMPONENT_KINDS) },
    { label: "Regras", items: rules },
    { label: "Requisitos", items: requirements },
    { label: "Riscos", items: risks },
    { label: "Testes", items: tests },
    { label: "Evidências", items: step(tests, ["EVD"]) },
  ];
  const shown = new Set(columns.flatMap((c) => c.items.map((i) => i.id)));
  return { columns, links: m.links.filter((l) => shown.has(l.from) && shown.has(l.to)) };
}

/** O item, tudo o que ele alcança e tudo de que depende. */
export function connectedTo(links: Link[], id: string): Set<string> {
  const walk = (from: "from" | "to", to: "from" | "to") => {
    const seen = new Set([id]);
    // Um Set visita também o que é incluído durante a iteração.
    for (const current of seen) for (const l of links) if (l[from] === current) seen.add(l[to]);
    return seen;
  };
  return new Set([...walk("from", "to"), ...walk("to", "from")]);
}
