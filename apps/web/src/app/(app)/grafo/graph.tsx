"use client";

import { useState } from "react";
import Link from "next/link";
import { ItemId } from "@/components/quality/item-link";
import { ItemSelect } from "@/components/quality/item-select";
import { LinkLegend } from "@/components/quality/link-state";
import { ModelView } from "@/components/quality/model-view";
import { Button, buttonVariants } from "@/components/ui/button";
import { ofKind, type LinkState, type ProjectModel } from "@/lib/domain";
import { connectedTo, graphOf } from "@/lib/graph";
import { cn } from "@/lib/utils";

const NODE = { width: 144, height: 80 };
const STEP = { x: 175, y: 96 };
const HEADER = 36;
const DASH: Partial<Record<LinkState, string>> = { hypothesis: "8 5", insufficient: "2 5" };

export function Graph() {
  return (
    <ModelView
      title="Grafo de dependências"
      description={
        <>
          Selecione um item para destacar o que ele alcança e do que depende. As mesmas informações estão em tabela, em{" "}
          <Link href="/rastreabilidade" className="text-link">
            Rastreabilidade
          </Link>{" "}
          e{" "}
          <Link href="/componentes" className="text-link">
            Componentes
          </Link>
          .
        </>
      }
    >
      {(model) => <ProcessMap model={model} />}
    </ModelView>
  );
}

function ProcessMap({ model }: { model: ProjectModel }) {
  const processes = ofKind(model, "PRO");
  const [processId, setProcessId] = useState(processes[0].id);
  const [selected, setSelected] = useState<string>();
  const { columns, links } = graphOf(model, processId);
  const active = selected ? connectedTo(links, selected) : undefined;
  const isOn = (id: string) => !active || active.has(id);

  const rows = Math.max(...columns.map((c) => c.items.length));
  const height = HEADER + rows * STEP.y;
  const width = (columns.length - 1) * STEP.x + NODE.width;
  const position = new Map(
    columns.flatMap(({ items }, column) =>
      items.map((item, row) => {
        // Cada coluna distribui seus itens por toda a altura.
        const slot = (rows * STEP.y) / items.length;
        return [item.id, { x: column * STEP.x, y: HEADER + slot * (row + 0.5) - NODE.height / 2 }] as const;
      }),
    ),
  );

  return (
    <>
      <ItemSelect
        label="Processo"
        items={processes}
        value={processId}
        onChange={(id) => {
          setProcessId(id);
          setSelected(undefined);
        }}
      />
      {rows === 0 ? (
        <p>Este processo ainda não tem regras.</p>
      ) : (
        <>
          <LinkLegend />
          <div className="mb-2 flex min-h-12 flex-wrap items-center gap-x-6 gap-y-2">
            <p role="status">
              {selected && active && `${selected} alcança ou depende de ${active.size - 1} itens neste processo.`}
            </p>
            {selected && (
              <div className="flex flex-wrap gap-3">
                <Link href={`/itens/${selected}`} className={cn(buttonVariants({ variant: "outline" }))}>
                  Abrir {selected}
                </Link>
                <Button variant="outline" onClick={() => setSelected(undefined)}>
                  Limpar seleção
                </Button>
              </div>
            )}
          </div>
          <div className="overflow-x-auto p-1" role="region" tabIndex={0} aria-label="Grafo do processo">
            <div className="relative" style={{ width, height }}>
              <svg aria-hidden width={width} height={height} className="absolute inset-0">
                {links.map(({ from, to, state }) => {
                  const a = position.get(from)!;
                  const b = position.get(to)!;
                  // Os componentes ficam à esquerda das regras que os citam.
                  const backwards = b.x < a.x;
                  const x1 = a.x + (backwards ? 0 : NODE.width);
                  const x2 = b.x + (backwards ? NODE.width : 0);
                  const y1 = a.y + NODE.height / 2;
                  const y2 = b.y + NODE.height / 2;
                  const middle = (x1 + x2) / 2;
                  return (
                    <path
                      key={`${from} ${to}`}
                      data-link-state={state}
                      d={`M${x1} ${y1}C${middle} ${y1} ${middle} ${y2} ${x2} ${y2}`}
                      fill="none"
                      style={{ stroke: "var(--link-color)", strokeWidth: "var(--link-width)" }}
                      strokeDasharray={DASH[state]}
                      opacity={isOn(from) && isOn(to) ? 1 : 0.15}
                    />
                  );
                })}
              </svg>
              {columns.map(({ label, items }, column) => (
                <div key={label}>
                  <p
                    id={`column-${column}`}
                    className="absolute top-0 text-sm font-semibold text-muted-foreground"
                    style={{ left: column * STEP.x }}
                  >
                    {label}
                  </p>
                  <ul aria-labelledby={`column-${column}`}>
                    {items.map((item) => {
                      const { x, y } = position.get(item.id)!;
                      return (
                        <li key={item.id} className="absolute" style={{ left: x, top: y, ...NODE }}>
                          <button
                            type="button"
                            title={item.name}
                            aria-pressed={selected === item.id}
                            onClick={() => setSelected(selected === item.id ? undefined : item.id)}
                            className={cn(
                              "size-full overflow-hidden rounded-md border px-2 py-1 text-start",
                              selected === item.id
                                ? "border-primary bg-primary text-primary-foreground"
                                : isOn(item.id)
                                  ? "border-foreground bg-background hover:bg-accent"
                                  : "border-dashed bg-background text-muted-foreground hover:bg-accent",
                            )}
                          >
                            <ItemId id={item.id} />{" "}
                            <span className="line-clamp-3 text-[0.8125rem] leading-[1.2]">{item.name}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </>
  );
}
