import type { Metadata } from "next";
import { ClaimsView } from "@/features/claims";

export const metadata: Metadata = { title: "Damage claims" };

/** Damage claims hosts filed after trips; the ones that need a decision first. */
export default function ClaimsPage() {
  return <ClaimsView />;
}
