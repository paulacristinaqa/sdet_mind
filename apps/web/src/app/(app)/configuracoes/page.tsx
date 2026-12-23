import type { Metadata } from "next";
import { Settings } from "./settings";

export const metadata: Metadata = { title: "Configurações" };

export default function Page() {
  return <Settings />;
}
