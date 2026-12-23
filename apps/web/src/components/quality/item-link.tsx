import Link from "next/link";
import type { Item } from "@/lib/domain";

export const ItemId = ({ id }: { id: string }) => (
  <span className="font-mono text-sm font-semibold whitespace-nowrap">{id}</span>
);

export const ItemLink = ({ item }: { item: Item }) => (
  <Link href={`/itens/${item.id}`} className="text-link">
    <ItemId id={item.id} /> {item.name}
  </Link>
);
