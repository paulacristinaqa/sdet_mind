import type { Metadata } from "next";
import { Projects } from "./projects";

export const metadata: Metadata = { title: "Projetos" };

export default function Page() {
  return <Projects />;
}
