import { coverage, type ProjectModel } from "@/lib/domain";
import { cn } from "@/lib/utils";

export function Coverage({ model, stacked }: { model: ProjectModel; stacked?: boolean }) {
  return (
    <div className={cn("grid gap-7", !stacked && "md:grid-cols-3")}>
      {coverage(model).map((m) => (
        <div key={m.name} className="border-t-2 border-foreground pt-3">
          <h3>{m.name}</h3>
          <p className="text-3xl font-bold">{m.total ? `${m.value} de ${m.total}` : "Sem dados"}</p>
          <div aria-hidden className="my-2.5 h-2.5 border border-input bg-muted">
            <div className="h-full bg-primary" style={{ width: `${m.total ? (m.value / m.total) * 100 : 0}%` }} />
          </div>
          <details>
            <summary className="min-h-8 cursor-pointer font-semibold text-primary">Como é calculado</summary>
            <dl className="space-y-1 text-sm [&_dt]:font-bold">
              <dt>Numerador</dt>
              <dd>{m.numerator}.</dd>
              <dt>Denominador</dt>
              <dd>todos os itens do tipo no projeto ativo.</dd>
              <dt>Limitação</dt>
              <dd>{m.limitation}</dd>
              <dt>Origem</dt>
              <dd>dados sintéticos.</dd>
            </dl>
          </details>
        </div>
      ))}
    </div>
  );
}
