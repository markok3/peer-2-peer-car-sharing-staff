// The account modules' staff view (backend `renters` and `hosts`, `/v1/admin/renters|hosts/**`, support v6).

export type AccountKind = "RENTER" | "HOST";
/** The path segment of each kind, in the API and in the console's URLs. */
export type AccountKindPath = "renters" | "hosts";

export const KIND_PATH: Record<AccountKind, AccountKindPath> = { RENTER: "renters", HOST: "hosts" };
export const kindOfPath = (path: string): AccountKind | null =>
  path === "renters" ? "RENTER" : path === "hosts" ? "HOST" : null;

export type AccountStatus = "ONBOARDING" | "ACTIVE" | "SUSPENDED" | "CLOSED" | "TERMINATED";
export type RestrictionKind = "SUSPENSION" | "TERMINATION";
export type RestrictionReason =
  | "FRAUD"
  | "SAFETY"
  | "POLICY_BREACH"
  | "PAYMENT_ABUSE"
  | "FALSE_IDENTITY"
  | "UNPAID_CLAIM"
  | "OTHER";

type BadgeVariant = "destructive-soft" | "warning-soft" | "info-soft" | "neutral-soft" | "success-soft" | "primary-soft";

export const ACCOUNT_STATUS: Record<AccountStatus, { label: string; variant: BadgeVariant }> = {
  ONBOARDING: { label: "Onboarding", variant: "info-soft" },
  ACTIVE: { label: "Active", variant: "success-soft" },
  SUSPENDED: { label: "Suspended", variant: "warning-soft" },
  TERMINATED: { label: "Terminated", variant: "destructive-soft" },
  CLOSED: { label: "Closed by owner", variant: "neutral-soft" },
};

export const RESTRICTION_REASON: Record<RestrictionReason, string> = {
  FRAUD: "Fraud",
  SAFETY: "Safety of others",
  POLICY_BREACH: "Breach of our rules",
  PAYMENT_ABUSE: "Misuse of payments",
  FALSE_IDENTITY: "False identity",
  UNPAID_CLAIM: "Unpaid damage claim",
  OTHER: "Other",
};

export const RESTRICTION_REASONS = Object.keys(RESTRICTION_REASON) as RestrictionReason[];

/** The reasons staff can pick for this kind of account: only renters owe damage claims (claims v3). */
export const restrictionReasonsFor = (kind: AccountKind) =>
  RESTRICTION_REASONS.filter((reason) => kind === "RENTER" || reason !== "UNPAID_CLAIM");

/** A row of the account search (backend `RenterSummaryResponse` / `HostSummaryResponse`). */
export type AccountSummary = {
  id: string;
  firstName: string | null;
  lastName: string | null;
  email: string | null;
  status: AccountStatus;
  /** Renters only. */
  licenseVerified?: boolean;
  createdAt: string;
};

export type AccountSearchPage = {
  items: AccountSummary[];
  page: number;
  size: number;
  totalItems: number;
  totalPages: number;
};

/** Why and by whom the account is suspended or terminated (backend `AccountRestrictionResponse`). */
export type AccountRestriction = {
  kind: RestrictionKind;
  reason: RestrictionReason;
  statement: string;
  decidedBy: string;
  /** Filled by the console from Support's agents; `null` when unknown. */
  decidedByName?: string | null;
  decidedAt: string;
  appealUntil: string;
};

/** An account as the console shows it (subset of `RenterAccountResponse` / `HostAccountResponse`). */
export type StaffAccount = {
  kind: AccountKind;
  id: string;
  firstName: string | null;
  lastName: string | null;
  email: string | null;
  status: AccountStatus;
  restriction: AccountRestriction | null;
  /** Renters only. */
  licenseVerified?: boolean;
  /** Hosts only. */
  phoneNumber?: string | null;
};

export const displayName = (account: Pick<StaffAccount, "firstName" | "lastName" | "email">) =>
  [account.firstName, account.lastName].filter(Boolean).join(" ") || account.email || "Unnamed account";

/** What staff may do with an account in this status (the aggregates decide again). */
export const canSuspend = (status: AccountStatus) => status === "ACTIVE" || status === "ONBOARDING";
export const canTerminate = (status: AccountStatus) => canSuspend(status) || status === "SUSPENDED";
export const canReinstate = (status: AccountStatus) => status === "SUSPENDED" || status === "TERMINATED";
