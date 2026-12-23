"use client";

import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { PageHeader } from "@/components/page-header";
import { RoleSelect } from "@/components/role-select";
import { Button } from "@/components/ui/button";
import { resetDemoData, setDemoState, useDemoState } from "@/lib/demo-store";

export function Settings() {
  const state = useDemoState();
  const client = useQueryClient();
  const [notice, setNotice] = useState("");
  if (!state?.role) return null;
  return (
    <>
      <PageHeader title="Configurações" description="Simulações desta demonstração. Valem só para esta aba." />
      <section className="mt-9 max-w-2xl space-y-3">
        <h2>Perfil</h2>
        <p>Troque o perfil para ver como as permissões mudam a interface. No produto, quem autoriza é o servidor.</p>
        <RoleSelect label="Perfil ativo" value={state.role} onChange={(role) => setDemoState({ role })} />
      </section>
      <section className="mt-9 max-w-2xl space-y-3">
        <h2>Simular falha da API</h2>
        <label className="flex min-h-11 items-center gap-3">
          <input
            type="checkbox"
            className="size-5 accent-primary"
            checked={state.failApi}
            onChange={(event) => {
              setDemoState({ failApi: event.target.checked });
              void client.resetQueries();
            }}
          />
          Responder com erro 503 ao carregar e salvar dados
        </label>
      </section>
      <section className="mt-9 max-w-2xl space-y-3">
        <h2>Recomeçar</h2>
        <Button
          variant="outline"
          onClick={() => {
            resetDemoData();
            void client.resetQueries();
            setNotice("Dados de exemplo restaurados.");
          }}
        >
          Restaurar dados de exemplo
        </Button>
        <p role="status">{notice}</p>
      </section>
    </>
  );
}
