// The support module's words (backend `support.domain.enums`), with how the console shows them.

export type RequesterKind = "RENTER" | "HOST";
export type CaseStatus = "NEW" | "OPEN" | "PENDING" | "ON_HOLD" | "SOLVED" | "CLOSED";
export type CasePriority = "URGENT" | "HIGH" | "NORMAL" | "LOW";
export type CaseOrigin = "REQUESTER" | "STAFF" | "SYSTEM";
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
  OTHER: "Other",
};

/** Topics a requester of this kind may have (payouts and listings are hosts' only). */
export const topicsFor = (kind: RequesterKind): CaseTopic[] =>
  (Object.keys(TOPIC) as CaseTopic[]).filter(
    (topic) => kind === "HOST" || (topic !== "PAYOUTS" && topic !== "LISTING"),
  );

export const KIND: Record<RequesterKind, string> = { RENTER: "Renter", HOST: "Host" };

/** Statuses an agent can set by hand; NEW is only where a case starts. */
export const AGENT_STATUSES: CaseStatus[] = ["OPEN", "PENDING", "ON_HOLD", "SOLVED", "CLOSED"];

/** What an agent's reply may leave the case as ("Send and set pending"). */
export const REPLY_THEN: CaseStatus[] = ["PENDING", "OPEN", "ON_HOLD", "SOLVED"];
