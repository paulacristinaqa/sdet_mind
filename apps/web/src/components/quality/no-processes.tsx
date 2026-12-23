"use client";

import Link from "next/link";
import { EmptyState } from "@/components/states";
import { Button, buttonVariants } from "@/components/ui/button";
import { useCan } from "@/lib/demo-store";

/** Projeto sem processos. Sem `onCreate`, leva à tela onde o cadastro acontece. */
export function NoProcesses({ onCreate }: { onCreate?: () => void }) {
  const canWrite = useCan("process:write");
  return (
    <EmptyState title="Este projeto ainda não tem processos">
      {!canWrite ? (
        <p>Peça a alguém com permissão de edição para cadastrar o primeiro.</p>
      ) : (
        <>
          <p>Cadastre o primeiro processo para começar a mapear regras e riscos.</p>
          {onCreate ? (
            <Button onClick={onCreate}>Cadastrar processo</Button>
          ) : (
            <Link href="/processos" className={buttonVariants()}>
              Ir para Processos
            </Link>
          )}
        </>
      )}
    </EmptyState>
  );
}
