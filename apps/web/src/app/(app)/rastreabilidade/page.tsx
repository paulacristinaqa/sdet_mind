import type { Metadata } from "next";
import { Traceability } from "./traceability";

export const metadata: Metadata = { title: "Rastreabilidade" };

export default function Page() {
  return <Traceability />;
}
