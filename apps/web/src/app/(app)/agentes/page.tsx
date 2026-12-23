import type { Metadata } from "next";
import { Agents } from "./agents";

export const metadata: Metadata = { title: "Catálogo de agentes" };

export default function Page() {
  return <Agents />;
}
