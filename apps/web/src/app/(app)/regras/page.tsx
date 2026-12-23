import type { Metadata } from "next";
import { Rules } from "./rules";

export const metadata: Metadata = { title: "Regras de negócio" };

export default function Page() {
  return <Rules />;
}
