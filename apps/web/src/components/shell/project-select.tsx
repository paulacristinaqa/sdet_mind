"use client";

import { useRouter } from "next/navigation";
import { useProjects } from "@/lib/data/queries";
import { setDemoState, useDemoState } from "@/lib/demo-store";

export function ProjectSelect() {
  const router = useRouter();
  const projectId = useDemoState()?.projectId;
  const { data, isError } = useProjects();
  if (isError) return <span className="text-sm">Projetos indisponíveis</span>;
  return (
    <div className="flex min-w-0 items-center gap-2">
      <label htmlFor="active-project" className="text-sm font-semibold">
        Projeto
      </label>
      <select
        id="active-project"
        className="h-11 min-w-0 rounded-lg border border-input bg-background px-3"
        value={data ? projectId : ""}
        disabled={!data}
        onChange={(event) => {
          setDemoState({ projectId: event.target.value });
          router.push("/");
        }}
      >
        {!data && <option value="">Carregando</option>}
        {data?.map((p) => (
          <option key={p.id} value={p.id}>
            {p.name}
          </option>
        ))}
      </select>
    </div>
  );
}
