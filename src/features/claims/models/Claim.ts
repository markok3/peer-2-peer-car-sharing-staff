// Damage claims (backend `claims`, `/v1/admin/claims/**`), support v6 slice 3: a host claims repair costs after a
// trip, the renter accepts or disputes, staff decide disputed claims.

export type ClaimStatus = "FILED" | "ACCEPTED" | "IN_REVIEW" | "APPROVED" | "PARTLY_APPROVED" | "DENIED" | "WITHDRAWN";
export type DecisionReason =
  | "DAMAGE_CONFIRMED"
  | "PRE_EXISTING_DAMAGE"
  | "NOT_ENOUGH_EVIDENCE"
  | "WEAR_AND_TEAR"
  | "ESTIMATE_TOO_HIGH"
  | "OTHER";

type BadgeVariant = "destructive-soft" | "warning-soft" | "info-soft" | "neutral-soft" | "success-soft" | "primary-soft";

export const CLAIM_STATUS: Record<ClaimStatus, { label: string; variant: BadgeVariant }> = {
  FILED: { label: "Waiting for renter", variant: "info-soft" },
  IN_REVIEW: { label: "Needs a decision", variant: "warning-soft" },
  ACCEPTED: { label: "Accepted by renter", variant: "primary-soft" },
  APPROVED: { label: "Approved", variant: "success-soft" },
  PARTLY_APPROVED: { label: "Partly approved", variant: "success-soft" },
  DENIED: { label: "Denied", variant: "neutral-soft" },
  WITHDRAWN: { label: "Withdrawn", variant: "neutral-soft" },
};

/** The queue's tabs: the backend's status filter values. */
export const CLAIM_QUEUES = [
  { value: "IN_REVIEW", label: "Needs a decision" },
  { value: "FILED", label: "Waiting for renter" },
  { value: "ACCEPTED", label: "Accepted" },
  { value: "DECIDED", label: "Decided" },
  { value: "WITHDRAWN", label: "Withdrawn" },
  { value: "ALL", label: "All" },
] as const;
export type ClaimQueue = (typeof CLAIM_QUEUES)[number]["value"];

export const DECISION_REASONS: { value: DecisionReason; label: string; hint: string }[] = [
  { value: "DAMAGE_CONFIRMED", label: "Damage confirmed", hint: "The evidence shows the trip caused it." },
  { value: "PRE_EXISTING_DAMAGE", label: "There before the trip", hint: "The check-in or an earlier report shows it." },
  { value: "NOT_ENOUGH_EVIDENCE", label: "Not enough evidence", hint: "The photos don't show the damage or when it happened." },
  { value: "WEAR_AND_TEAR", label: "Wear and tear", hint: "Normal use, which hosts carry." },
  { value: "ESTIMATE_TOO_HIGH", label: "Estimate too high", hint: "Real damage, but the repair costs less." },
  { value: "OTHER", label: "Other", hint: "Explain it in the note." },
];
export const decisionReasonLabel = (reason: string | null) =>
  DECISION_REASONS.find((option) => option.value === reason)?.label ?? reason ?? "";

export const ENTRY_LABEL: Record<string, string> = {
  FILED: "filed the claim",
  ACCEPTED: "accepted the claim",
  DISPUTED: "disputed the claim",
  NO_ANSWER: "The renter didn't answer in time: the claim came to us",
  COMMENT: "wrote",
  NOTE: "noted",
  DECIDED: "decided",
  WITHDRAWN: "withdrew the claim",
};

/** How the renter's payment of what they owe stands (claims v2), from Payments; null while nothing is owed. */
export type ClaimPaymentStatus = "DUE" | "PAYING" | "ACTION_REQUIRED" | "PROCESSING" | "PAID";
export type ClaimPayment = {
  status: ClaimPaymentStatus;
  /** The whole claim the renter owes, deposit included. */
  amount: number;
  currency: string;
  /** Security deposit v1: what the renter's deposit paid of it. */
  fromDeposit: number;
  /** What is left to pay by card. */
  due: number;
  paidAt: string | null;
  /** Claims v3: when it becomes overdue (the renter can't book; the card is charged when they agreed at checkout). */
  payBy: string | null;
  overdue: boolean;
  /** The renter agreed at checkout that the card they booked with may be charged for it. */
  autoChargeAllowed: boolean;
  cardLast4: string | null;
  /** When the card is charged automatically next; null when it won't be. */
  nextAutomaticChargeAt: string | null;
  autoAttempts: number;
  /** Why the latest attempt failed, in the renter's words. */
  lastFailure: string | null;
  /** When the claim's case asked our team to act on the renter's account. */
  escalatedAt: string | null;
  /** When our protection fund paid the host; the renter still owes it until they pay. */
  coveredAt: string | null;
};

export const CLAIM_PAYMENT: Record<ClaimPaymentStatus, { label: string; variant: BadgeVariant }> = {
  DUE: { label: "Payment due", variant: "warning-soft" },
  PAYING: { label: "Renter is paying", variant: "info-soft" },
  ACTION_REQUIRED: { label: "Waiting for the renter's bank", variant: "info-soft" },
  PROCESSING: { label: "Payment processing", variant: "info-soft" },
  PAID: { label: "Paid", variant: "success-soft" },
};

export type ClaimSummary = {
  id: string;
  bookingId: string;
  listingId: string;
  carName: string | null;
  hostId: string;
  hostName: string;
  renterId: string;
  renterName: string;
  tripEndDate: string;
  status: ClaimStatus;
  claimedAmount: number;
  owedAmount: number | null;
  currency: string;
  itemCount: number;
  filedAt: string;
  answerDueAt: string;
  lastActivityAt: string;
  payment: ClaimPayment | null;
};

export type DamagePhoto = { thumbnailUrl: string; largeUrl: string };
export type ReportedDamage = {
  damageId: string;
  stage: "CHECK_IN" | "CHECK_OUT";
  description: string | null;
  photos: DamagePhoto[];
  reportedAt: string;
  claimable: boolean;
};
export type ClaimPhoto = {
  imageId: string;
  status: "PROCESSING" | "READY" | "REJECTED";
  thumbnailUrl: string | null;
  largeUrl: string | null;
};
export type ClaimItem = { description: string; estimate: number; damages: ReportedDamage[]; photos: ClaimPhoto[] };
export type ClaimEntry = {
  id: string;
  sequence: number;
  author: "HOST" | "RENTER" | "STAFF" | "SYSTEM";
  authorId: string | null;
  authorName: string | null;
  kind: string;
  text: string | null;
  internal: boolean;
  postedAt: string;
};
export type DamageClaim = {
  id: string;
  bookingId: string;
  listingId: string;
  carName: string | null;
  hostId: string;
  hostName: string;
  renterId: string;
  renterName: string;
  tripStartDate: string;
  tripEndDate: string;
  status: ClaimStatus;
  claimedAmount: number;
  currency: string;
  filedAt: string;
  answerDueAt: string;
  answer: { answer: "ACCEPTED" | "DISPUTED"; comment: string | null; answeredAt: string } | null;
  inReviewSince: string | null;
  decision: {
    outcome: "APPROVED" | "PARTLY_APPROVED" | "DENIED";
    approvedAmount: number;
    reason: DecisionReason;
    note: string;
    decidedByName: string | null;
    decidedAt: string;
  } | null;
  withdrawnAt: string | null;
  owedAmount: number | null;
  items: ClaimItem[];
  entries: ClaimEntry[];
  viewer: string;
  canAnswer: boolean;
  canComment: boolean;
  canWithdraw: boolean;
  canDecide: boolean;
  payment: ClaimPayment | null;
};
export type ClaimStats = { inReview: number; awaitingRenter: number };

/** Lists of claims about a car, a trip, a host or a renter. */
export type ClaimsAbout = { listingId: string } | { bookingId: string } | { hostId: string } | { renterId: string };
export const aboutKey = (about: ClaimsAbout) =>
  Object.entries(about)
    .map(([key, value]) => `${key}:${value}`)
    .join("|");

export const formatMoney = (amount: number, currency: string) =>
  new Intl.NumberFormat("en-GB", { style: "currency", currency }).format(amount);

export const formatDay = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" }).format(new Date(iso));

export const formatMoment = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(
    new Date(iso),
  );
