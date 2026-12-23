import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { AGENTS } from "@/lib/agents";

export function Agents() {
  return (
    <>
      <PageHeader
        title="Catálogo de agentes"
        description={`0 de ${AGENTS.length} agentes têm serviço implementado. O estado virá do backend.`}
      />
      <p className="mt-4">
        Enquanto isso, a{" "}
        <Link href="/execucoes" className="text-link">
          análise de lacunas simulada
        </Link>{" "}
        mostra como as sugestões serão revisadas.
      </p>
      <div className="mt-6 overflow-x-auto" role="region" tabIndex={0} aria-label="Lista de agentes">
        <table className="w-full">
          <thead>
            <tr>
              <th scope="col">Agente</th>
              <th scope="col">Estado</th>
              <th scope="col">Custo e latência</th>
            </tr>
          </thead>
          <tbody>
            {AGENTS.map((name) => (
              <tr key={name}>
                <td className="font-semibold">{name}</td>
                <td>Planejado</td>
                <td className="text-muted-foreground">Não disponível</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
