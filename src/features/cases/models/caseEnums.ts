// The support module's words (backend `support.domain.enums`), with how the console shows them.

export type RequesterKind = "RENTER" | "HOST";
export type CaseStatus = "NEW" | "OPEN" | "PENDING" | "ON_HOLD" | "SOLVED" | "CLOSED";
export type CasePriority = "URGENT" | "HIGH" | "NORMAL" | "LOW";
export type CaseOrigin = "REQUESTER" | "STAFF" | "SYSTEM";
/** What the account's owner reported about the requester's account; `null` on a case: usable. */
export type RequesterAccountState = "SUSPENDED" | "TERMINATED" | "CLOSED";
export type EntryAuthor = "REQUESTER" | "AGENT" | "SYSTEM";
export type EntryVisibility = "PUBLIC" | "INTERNAL";
export type CaseTopic =
  | "TRIP_PROBLEM"
  | "BOOKING"
  | "PAYMENTS"
  | "PAYOUTS"
  | "DAMAGE"
  | "ACCOUNT"
  | "LISTING"
  | "SAFETY"
  | "APPEAL"
  | "OTHER";

type BadgeVariant = "destructive-soft" | "warning-soft" | "info-soft" | "neutral-soft" | "success-soft" | "primary-soft";

export const STATUS: Record<CaseStatus, { label: string; variant: BadgeVariant; hint: string }> = {
  NEW: { label: "New", variant: "primary-soft", hint: "Nobody has answered yet" },
  OPEN: { label: "Open", variant: "info-soft", hint: "Support is working on it" },
  PENDING: { label: "Pending", variant: "warning-soft", hint: "Waiting for the requester; solved after 10 days" },
  ON_HOLD: { label: "On hold", variant: "neutral-soft", hint: "Waiting for someone else (bank, team); clock stops" },
  SOLVED: { label: "Solved", variant: "success-soft", hint: "Closed after 7 days unless the requester writes" },
  CLOSED: { label: "Closed", variant: "neutral-soft", hint: "Final; a new message opens a new case" },
};

export const PRIORITY: Record<CasePriority, { label: string; variant: BadgeVariant }> = {
  URGENT: { label: "Urgent", variant: "destructive-soft" },
  HIGH: { label: "High", variant: "warning-soft" },
  NORMAL: { label: "Normal", variant: "info-soft" },
  LOW: { label: "Low", variant: "neutral-soft" },
};

export const TOPIC: Record<CaseTopic, string> = {
  TRIP_PROBLEM: "Trip problem",
  BOOKING: "Booking",
  PAYMENTS: "Payments",
  PAYOUTS: "Payouts",
  DAMAGE: "Damage",
  ACCOUNT: "Account",
  LISTING: "Listing",
  SAFETY: "Safety",
  APPEAL: "Appeal",
  OTHER: "Other",
};

/**
 * Topics staff may open a case on for a requester of this kind (payouts and listings are hosts' only; only the account
 * holder appeals).
 */
export const topicsFor = (kind: RequesterKind): CaseTopic[] =>
  (Object.keys(TOPIC) as CaseTopic[]).filter(
    (topic) => topic !== "APPEAL" && (kind === "HOST" || (topic !== "PAYOUTS" && topic !== "LISTING")),
  );

export const KIND: Record<RequesterKind, string> = { RENTER: "Renter", HOST: "Host" };

export const ACCOUNT_STATE: Record<RequesterAccountState, string> = {
  SUSPENDED: "Account suspended",
  TERMINATED: "Account terminated",
  CLOSED: "Account closed",
};

/** The account's status as Renters or Hosts report it (`RenterStatus` / `HostStatus`), in words. */
const ACCOUNT_STATUS: Record<string, string> = {
  ONBOARDING: "Onboarding",
  ACTIVE: "Active",
  SUSPENDED: "Suspended",
  TERMINATED: "Terminated",
  CLOSED: "Closed by owner",
};
export const accountStatusLabel = (status: string) => ACCOUNT_STATUS[status] ?? status;

/**
 * The account a case concerns: its "requester" when they opened it, otherwise the account it is "about" (cases staff
 * or the system opened).
 */
export const accountRole = (origin: CaseOrigin) => (origin === "REQUESTER" ? "Requester" : "About");

/** Statuses an agent can set by hand; NEW is only where a case starts, and only the system closes a case. */
export const AGENT_STATUSES: CaseStatus[] = ["OPEN", "PENDING", "ON_HOLD", "SOLVED"];

/** What an agent's reply may leave the case as ("Send and set pending"). */
export const REPLY_THEN: CaseStatus[] = ["PENDING", "OPEN", "ON_HOLD", "SOLVED"];
