import type { Metadata } from "next";
import { MacrosView } from "@/features/macros";

export const metadata: Metadata = { title: "Macros" };

/** Saved replies. */
export default function MacrosPage() {
  return <MacrosView />;
}
