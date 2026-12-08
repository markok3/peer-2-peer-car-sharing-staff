// Balances' staff answers (backend `StaffHostMoneyResponse`, `HostEarningResponse`, `StaffPayoutResponse`): what the
// platform owes a host, read-only.

export type Amount = { amount: number; currency: string };

export type EarningStatus = "PENDING_TRIP" | "IN_DISPUTE_WINDOW" | "AVAILABLE" | "PAID_OUT" | "REVERSED";
export type PayoutStatus = "REQUESTED" | "SENT" | "FAILED" | "OFFSET";
export type PayoutAccountStatus = "NOT_STARTED" | "ONBOARDING" | "READY" | "RESTRICTED";

/** The host's balance; `owed` is what the host owes after a refund of money already sent. */
export type HostBalance = {
  pending: Amount;
  available: Amount;
  owed: Amount;
  paidOut: Amount;
  underDispute: Amount;
  frozen: boolean;
  frozenReason: string | null;
};

export type PayoutAccount = {
  status: PayoutAccountStatus;
  requirementsDue: number;
  readySince: string | null;
  provider: string;
};

/** The host's share of one trip (`TRIP`) or of a damage claim the renter paid (`CLAIM`, no fee). */
export type HostEarning = {
  id: string;
  bookingId: string;
  listingId: string;
  carName: string;
  tripStart: string;
  tripEnd: string;
  gross: Amount;
  fee: Amount;
  feePercent: number;
  refunded: Amount;
  net: Amount;
  status: EarningStatus;
  chargedAt: string;
  releaseOn: string | null;
  releasedAt: string | null;
  underDispute: boolean;
  /** `DEPOSIT`: what the renter's security deposit paid of a damage claim (security deposit v1). */
  kind: "TRIP" | "CLAIM" | "DEPOSIT";
  claimId: string | null;
};

export type Payout = {
  id: string;
  bookingId: string;
  earningId: string;
  carName: string;
  tripStart: string;
  tripEnd: string;
  amount: Amount;
  status: PayoutStatus;
  attempts: number;
  requestedAt: string;
  sentAt: string | null;
  failedAt: string | null;
  failureReason: string | null;
};

export type HostMoney = {
  hostId: string;
  balance: HostBalance;
  payoutAccount: PayoutAccount;
  earnings: HostEarning[];
  payouts: Payout[];
};

type Variant = "success-soft" | "warning-soft" | "destructive-soft" | "neutral-soft" | "info-soft";

export const EARNING_STATUS: Record<EarningStatus, { label: string; variant: Variant }> = {
  PENDING_TRIP: { label: "Trip not over", variant: "neutral-soft" },
  IN_DISPUTE_WINDOW: { label: "Pending", variant: "info-soft" },
  AVAILABLE: { label: "Available", variant: "warning-soft" },
  PAID_OUT: { label: "Paid out", variant: "success-soft" },
  REVERSED: { label: "Refunded", variant: "destructive-soft" },
};

export const PAYOUT_STATUS: Record<PayoutStatus, { label: string; variant: Variant }> = {
  REQUESTED: { label: "Sending", variant: "info-soft" },
  SENT: { label: "Sent", variant: "success-soft" },
  FAILED: { label: "Failed", variant: "destructive-soft" },
  OFFSET: { label: "Paid what they owed", variant: "neutral-soft" },
};

export const PAYOUT_ACCOUNT_STATUS: Record<PayoutAccountStatus, { label: string; variant: Variant; hint: string }> = {
  NOT_STARTED: { label: "Not started", variant: "neutral-soft", hint: "The host hasn't set up payouts." },
  ONBOARDING: { label: "Onboarding", variant: "warning-soft", hint: "The payment provider still needs details." },
  READY: { label: "Ready", variant: "success-soft", hint: "Payouts can be sent." },
  RESTRICTED: { label: "Restricted", variant: "destructive-soft", hint: "The provider stopped transfers to it." },
};

export const formatAmount = (value: Amount) =>
  new Intl.NumberFormat("en-GB", { style: "currency", currency: value.currency }).format(value.amount);

export const formatDay = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" }).format(new Date(iso));

export const formatMoment = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(
    new Date(iso),
  );
