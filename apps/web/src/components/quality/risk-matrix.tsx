import { ofKind, type ProjectModel } from "@/lib/domain";
import { cn } from "@/lib/utils";

const SCALE = [1, 2, 3, 4, 5];

/** Matriz 5 x 5. O tom do fundo só reforça a posição; os valores estão nos eixos e no nome de cada botão. */
export function RiskMatrix({
  model,
  selected,
  onSelect,
}: {
  model: ProjectModel;
  selected?: string;
  onSelect: (id: string | undefined) => void;
}) {
  const risks = ofKind(model, "RSK");
  return (
    <div className="overflow-x-auto" role="region" tabIndex={0} aria-label="Matriz de riscos, impacto por probabilidade">
      <table className="w-full min-w-[460px] table-fixed">
        <thead>
          <tr>
            <th scope="col" className="w-24">
              Impacto
            </th>
            {SCALE.map((probability) => (
              <th key={probability} scope="col">
                <abbr title={`Probabilidade ${probability}`} className="no-underline">
                  Prob. {probability}
                </abbr>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {SCALE.toReversed().map((impact) => (
            <tr key={impact}>
              <th scope="row">{impact}</th>
              {SCALE.map((probability) => (
                <td
                  key={probability}
                  className="h-14 border p-1"
                  style={{
                    background: `color-mix(in srgb, var(--destructive) ${probability * impact}%, var(--background))`,
                  }}
                >
                  {risks
                    .filter((r) => r.risk?.probability === probability && r.risk.impact === impact)
                    .map((r) => (
                      <button
                        key={r.id}
                        type="button"
                        aria-pressed={selected === r.id}
                        aria-label={`${r.id}, ${r.name}, probabilidade ${probability}, impacto ${impact}`}
                        onClick={() => onSelect(selected === r.id ? undefined : r.id)}
                        className={cn(
                          "my-0.5 block min-h-11 w-full rounded-md border border-input font-mono text-sm font-semibold",
                          selected === r.id ? "bg-primary text-primary-foreground" : "bg-background hover:bg-accent",
                        )}
                      >
                        {r.id}
                      </button>
                    ))}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
