// The staff audit log (backend `shared.audit`, SUPERVISOR only): every staff request to the admin API, who made it,
// for which case, and what it was about.

export type StaffActionKind = "CHANGE" | "VIEW" | "SEARCH";

export type StaffAction = {
  id: string;
  occurredAt: string;
  staffId: string;
  staffName: string | null;
  kind: StaffActionKind;
  /** The route's words, for example `renters.suspension`, `support.cases.replies`, `renters.view`. */
  action: string;
  httpMethod: string;
  path: string;
  /** What it was about, for example `renters`, `support.cases`. */
  targetKind: string | null;
  targetId: string | null;
  caseId: string | null;
  status: number;
  succeeded: boolean;
  /** The request body of a change (cut at 2,000 characters), or a search's query string. */
  details: string | null;
  clientIp: string | null;
};

export type StaffActionPage = {
  items: StaffAction[];
  page: number;
  size: number;
  totalItems: number;
  totalPages: number;
};

/** What the log is filtered by; empty values are left out. */
export type AuditFilter = {
  staffId?: string;
  targetId?: string;
  caseId?: string;
  kind?: StaffActionKind;
};

export const filterKey = (filter: AuditFilter) =>
  JSON.stringify([filter.staffId ?? "", filter.targetId ?? "", filter.caseId ?? "", filter.kind ?? ""]);

type BadgeVariant = "destructive-soft" | "warning-soft" | "info-soft" | "neutral-soft" | "success-soft" | "primary-soft";

export const ACTION_KIND: Record<StaffActionKind, { label: string; variant: BadgeVariant }> = {
  CHANGE: { label: "Change", variant: "primary-soft" },
  VIEW: { label: "Viewed", variant: "neutral-soft" },
  SEARCH: { label: "Search", variant: "info-soft" },
};

const ACTIONS: Record<string, string> = {
  "renters.suspension": "Suspended a renter",
  "renters.termination": "Terminated a renter",
  "renters.reinstatement": "Reinstated a renter",
  "renters.view": "Opened a renter's account",
  "renters.search": "Searched renters",
  "hosts.suspension": "Suspended a host",
  "hosts.termination": "Terminated a host",
  "hosts.reinstatement": "Reinstated a host",
  "hosts.view": "Opened a host's account",
  "hosts.search": "Searched hosts",
  "support.cases.view": "Opened a case",
  "support.cases.replies": "Replied on a case",
  "support.cases.notes": "Added a note",
  "support.cases.assignee": "Changed the assignee",
  "support.cases.priority": "Changed the priority",
  "support.cases.status": "Changed the status",
  "support.cases": "Opened a case for an account",
  "support.cases.search": "Searched cases",
  "support.macros": "Added or changed a macro",
  "support.macros.retirement": "Retired a macro",
  "support.agents.me": "Signed in to the console",
  "audit-log.search": "Read the audit log",
  "listings.view": "Opened a car",
  "listings.search": "Searched cars",
  "listings.removal": "Removed a car",
  "listings.restoration": "Restored a car",
  "bookings.view": "Opened a trip",
  "bookings.cancellation": "Cancelled a trip",
  "trip-payments.goodwill-refunds": "Gave a goodwill refund",
  "trip-deposits.view": "Opened a trip's deposit",
  "trip-inspections.view": "Opened a trip's inspections",
  "claims.view": "Opened a damage claim",
  "claims.decision": "Decided a damage claim",
  "claims.notes": "Added a note to a damage claim",
  "balances.hosts.view": "Opened a host's money",
  "trip-reviews.car-review.removal": "Removed a car review",
  "trip-reviews.renter-review.removal": "Removed a renter review",
  "media.reprocessing": "Reprocessed images",
};

/** The action in words, or its route words when the console has no wording for it yet. */
export const describeAction = (action: StaffAction) =>
  ACTIONS[action.action] ?? `${action.httpMethod} ${action.action.replaceAll(".", " · ")}`;
