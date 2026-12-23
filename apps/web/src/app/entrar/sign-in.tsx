"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { DemoNotice } from "@/components/demo-notice";
import { RoleSelect } from "@/components/role-select";
import { Button } from "@/components/ui/button";
import { setDemoState, type Role } from "@/lib/demo-store";

export function SignIn() {
  const router = useRouter();
  const [role, setRole] = useState<Role>("lead");
  return (
    <>
      <DemoNotice>Demonstração com dados sintéticos</DemoNotice>
      <main className="mx-auto mt-[9vh] max-w-lg space-y-5 px-5">
        <h1>Professional Suite</h1>
        <p>Siga cada regra de negócio até a evidência que a sustenta.</p>
        <form
          className="space-y-5"
          onSubmit={(event) => {
            event.preventDefault();
            setDemoState({ role });
            router.push("/");
          }}
        >
          <RoleSelect label="Entrar como" value={role} onChange={setRole} />
          <Button type="submit">Entrar na demonstração</Button>
        </form>
        <p className="text-sm text-muted-foreground">
          Esta versão não pede senha nem protege dados. O método de autenticação depende do contrato do backend.
        </p>
      </main>
    </>
  );
}
