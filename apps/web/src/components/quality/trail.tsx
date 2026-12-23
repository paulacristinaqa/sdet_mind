import Link from "next/link";
import { KIND_LABEL, LINK_LABEL, RESULT_LABEL, trailOf, type ProjectModel } from "@/lib/domain";
import { cn } from "@/lib/utils";
import { ItemId } from "./item-link";

/** Linha do processo à evidência. O traço de cada etapa mostra o vínculo mais fraco. */
export function Trail({ model, ruleId }: { model: ProjectModel; ruleId: string }) {
  return (
    <div className="overflow-x-auto" role="region" tabIndex={0} aria-label={`Trilha da regra ${ruleId}`}>
      <ol className="my-4 grid min-w-[840px] grid-cols-6">
        {trailOf(model, ruleId).map((step) => (
          <li key={step.kind} className="trail-step space-y-1.5" data-link-state={step.state}>
            <p className="text-sm font-semibold text-muted-foreground">{KIND_LABEL[step.kind]}</p>
            {step.related.length === 0 && <p className="text-sm">Nenhum vínculo</p>}
            {step.related.map(({ item }) => (
              <div key={item.id}>
                <Link href={`/itens/${item.id}`} className="text-link block text-[0.9375rem] leading-snug">
                  <ItemId id={item.id} />
                  <span className="block">{item.name}</span>
                </Link>
                {item.result && (
                  <span className={cn("text-sm", item.result === "failed" && "font-semibold text-destructive")}>
                    {RESULT_LABEL[item.result]}
                  </span>
                )}
              </div>
            ))}
            <p className="text-sm text-(--link-color)">Vínculo: {LINK_LABEL[step.state].toLowerCase()}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
