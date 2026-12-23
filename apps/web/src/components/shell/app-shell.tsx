"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { MenuIcon } from "lucide-react";
import { DemoNotice } from "@/components/demo-notice";
import { LoadingState } from "@/components/states";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { ROLES, setDemoState, useDemoState } from "@/lib/demo-store";
import { cn } from "@/lib/utils";
import { MainNav } from "./main-nav";
import { ProjectSelect } from "./project-select";
import { ThemeToggle } from "./theme-toggle";

export function AppShell({ children }: { children: React.ReactNode }) {
  const state = useDemoState();
  const router = useRouter();
  const signedOut = state !== null && state.role === null;

  useEffect(() => {
    if (signedOut) router.replace("/entrar");
  }, [signedOut, router]);

  if (!state?.role) {
    return (
      <main className="mx-auto max-w-5xl p-7">
        <LoadingState label="Verificando a sessão" />
      </main>
    );
  }
  return (
    <SignedInShell role={ROLES[state.role]} focus={state.focus}>
      {children}
    </SignedInShell>
  );
}

function SignedInShell({ role, focus, children }: { role: string; focus: boolean; children: React.ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const main = useRef<HTMLElement>(null);
  const pathname = usePathname();
  const previous = useRef(pathname);

  // Ao trocar de tela, o foco do teclado vai para o conteúdo novo.
  useEffect(() => {
    if (previous.current !== pathname) main.current?.focus({ preventScroll: true });
    previous.current = pathname;
  }, [pathname]);

  return (
    <>
      <a
        href="#conteudo"
        className="sr-only z-50 bg-background p-3 font-semibold focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        Ir para o conteúdo
      </a>
      <DemoNotice>Dados sintéticos de demonstração. Nenhum valor vem de sistema real.</DemoNotice>
      <div className={cn("min-h-screen", !focus && "lg:grid lg:grid-cols-[17.5rem_minmax(0,1fr)]")}>
        {!focus && (
          <aside aria-label="Barra lateral" className="hidden border-e bg-muted px-3 py-5 lg:block">
            <p className="px-2.5 pb-4 text-lg font-bold">Professional Suite</p>
            <MainNav />
          </aside>
        )}
        <div className="min-w-0">
          <header className="flex flex-wrap items-center gap-3 border-b px-4 py-2.5 lg:px-7">
            <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
              <SheetTrigger render={<Button variant="outline" className={cn(!focus && "lg:hidden")} />}>
                <MenuIcon /> Menu
              </SheetTrigger>
              <SheetContent side="left" className="overflow-y-auto p-4 text-base">
                <SheetTitle className="text-lg">Professional Suite</SheetTitle>
                <MainNav onNavigate={() => setMenuOpen(false)} />
              </SheetContent>
            </Sheet>
            <ProjectSelect />
            <div className="ms-auto flex flex-wrap items-center gap-3">
              <Button
                variant="outline"
                className="hidden lg:inline-flex"
                aria-pressed={focus}
                onClick={() => setDemoState({ focus: !focus })}
              >
                Modo foco
              </Button>
              <ThemeToggle />
              <span className="text-sm">{role}</span>
              <Button variant="link" className="px-0 underline" onClick={() => setDemoState({ role: null })}>
                Sair
              </Button>
            </div>
          </header>
          <main
            id="conteudo"
            ref={main}
            tabIndex={-1}
            className="max-w-7xl px-4 pt-6 pb-16 focus-visible:outline-none lg:px-7"
          >
            {children}
          </main>
        </div>
      </div>
    </>
  );
}
