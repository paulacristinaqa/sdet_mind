import type { Metadata } from "next";
import { Processes } from "./processes";

export const metadata: Metadata = { title: "Processos" };

export default function Page() {
  return <Processes />;
}
