import type { Metadata } from "next";
import { Quality } from "./quality";

export const metadata: Metadata = { title: "Inteligência de qualidade" };

export default function Page() {
  return <Quality />;
}
