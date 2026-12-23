import type { Metadata } from "next";
import { Impact } from "./impact";

export const metadata: Metadata = { title: "Análise de impacto" };

export default function Page() {
  return <Impact />;
}
