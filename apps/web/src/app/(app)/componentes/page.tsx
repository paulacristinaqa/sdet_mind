import type { Metadata } from "next";
import { Components } from "./components";

export const metadata: Metadata = { title: "Componentes" };

export default function Page() {
  return <Components />;
}
