import type { Metadata } from "next";
import { AccountsView } from "@/features/accounts";

export const metadata: Metadata = { title: "Accounts" };

/** Search renters and hosts. */
export default function AccountsPage() {
  return <AccountsView />;
}
