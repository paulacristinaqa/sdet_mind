import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/page-header";
import { EmptyState } from "@/components/states";
import { PENDING_MODULES } from "@/lib/navigation";

export const dynamicParams = false;
export const generateStaticParams = () => PENDING_MODULES.map(({ slug }) => ({ modulo: slug }));

const find = (slug: string) => PENDING_MODULES.find((m) => m.slug === slug);

export async function generateMetadata({ params }: PageProps<"/[modulo]">): Promise<Metadata> {
  return { title: find((await params).modulo)?.label };
}

export default async function Page({ params }: PageProps<"/[modulo]">) {
  const entry = find((await params).modulo);
  if (!entry) notFound();
  const building = entry.status === "building";
  return (
    <>
      <PageHeader title={entry.label} description={entry.summary} />
      <EmptyState title={building ? "Esta tela ainda não foi construída" : "Módulo planejado"}>
        <p>
          {building
            ? "Faz parte do MVP e entra em uma das próximas entregas."
            : "Está fora do MVP e ainda não tem serviço nem telas."}
        </p>
        <Link href="/" className="text-link">
          Voltar à Central de comando
        </Link>
      </EmptyState>
    </>
  );
}
