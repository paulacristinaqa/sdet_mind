import type { Metadata } from "next";
import { CommandCenter } from "./command-center";

export const metadata: Metadata = { title: "Central de comando" };

export default function Page() {
  return <CommandCenter />;
}
