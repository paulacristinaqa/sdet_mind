import type { Metadata } from "next";
import { ItemDetail } from "./item-detail";

export async function generateMetadata({ params }: PageProps<"/itens/[id]">): Promise<Metadata> {
  return { title: (await params).id };
}

export default async function Page({ params }: PageProps<"/itens/[id]">) {
  return <ItemDetail id={(await params).id} />;
}
