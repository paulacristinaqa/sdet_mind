import type { Metadata } from "next";
import { Graph } from "./graph";

export const metadata: Metadata = { title: "Grafo de dependências" };

export default function Page() {
  return <Graph />;
}
