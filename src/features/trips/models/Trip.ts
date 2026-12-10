// Booking's staff view of trips (backend `booking`, `/v1/admin/bookings/**`), the trip's payment (`payments`,
// `/v1/admin/trip-payments`) and its inspections (`inspections`, `/v1/admin/trip-inspections`), support v6.

export type BookingStatus = "REQUESTED" | "CONFIRMED" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED" | "DECLINED" | "EXPIRED";
export type SupportCancelReason =
  | "SAFETY_CONCERN"
  | "LISTING_REMOVED"
  | "ACCOUNT_RESTRICTED"
  | "CAR_UNAVAILABLE"
  | "CAR_NEEDS_REPAIR"
  | "OTHER";

type BadgeVariant = "destructive-soft" | "warning-soft" | "info-soft" | "neutral-soft" | "success-soft" | "primary-soft";

export const BOOKING_STATUS: Record<BookingStatus, { label: string; variant: BadgeVariant }> = {
  REQUESTED: { label: "Requested", variant: "info-soft" },
  CONFIRMED: { label: "Confirmed", variant: "primary-soft" },
  IN_PROGRESS: { label: "Under way", variant: "success-soft" },
  COMPLETED: { label: "Completed", variant: "neutral-soft" },
  CANCELLED: { label: "Cancelled", variant: "destructive-soft" },
  DECLINED: { label: "Declined", variant: "neutral-soft" },
  EXPIRED: { label: "Expired", variant: "neutral-soft" },
};
export const BOOKING_STATUSES = Object.keys(BOOKING_STATUS) as BookingStatus[];

export const SUPPORT_CANCEL_REASON: Record<SupportCancelReason, string> = {
  SAFETY_CONCERN: "A safety concern",
  LISTING_REMOVED: "We removed the car",
  ACCOUNT_RESTRICTED: "We restricted an account",
  CAR_UNAVAILABLE: "The car isn't available",
  CAR_NEEDS_REPAIR: "The car needs a repair",
  OTHER: "Other",
};
export const SUPPORT_CANCEL_REASONS = Object.keys(SUPPORT_CANCEL_REASON) as SupportCancelReason[];

const CANCEL_REASON_LABEL: Record<string, string> = {
  ...SUPPORT_CANCEL_REASON,
  PERSONAL_REASONS: "Personal reasons",
  PLANS_CHANGED: "Plans changed",
  CAR_DELISTED: "The host delisted the car",
};
export const cancelReasonLabel = (reason: string | null) => (reason ? (CANCEL_REASON_LABEL[reason] ?? reason) : null);

export const CANCELLED_BY: Record<string, string> = { RENTER: "the renter", HOST: "the host", SUPPORT: "our team" };

/** A booking as Booking answers it (backend `BookingResponse`). */
export type Trip = {
  id: string;
  listingId: string;
  renterId: string;
  hostId: string;
  startDate: string;
  endDate: string;
  days: number;
  totalPriceAmount: number;
  totalPriceCurrency: string;
  dailyPriceAmount: number;
  status: BookingStatus;
  bookingMode: "INSTANT" | "REQUEST";
  placedAt: string;
  responseDeadline: string | null;
  declineReason: string | null;
  carName: string | null;
  thumbnailUrl: string | null;
  city: string | null;
  pickupAddress: string | null;
  delivery: { type: string; airportCode: string | null; address: string | null } | null;
  renterFirstName: string | null;
  hostFirstName: string | null;
  cancelledBy: "RENTER" | "HOST" | "SUPPORT" | null;
  cancelledAt: string | null;
  cancelReason: string | null;
  cancelMessage: string | null;
  earlyReturn: { status: string; returnDate: string; refundAmount: number | null } | null;
};

export type TripSearchPage = { items: Trip[]; page: number; size: number; totalItems: number; totalPages: number };

export type Amount = { amount: number; currency: string };

/** One refund (backend `StaffRefundResponse`); goodwill ones say who gave it and why. */
export type Refund = {
  id: string;
  amount: Amount;
  reason: "BOOKING_CANCELLED" | "EARLY_RETURN" | "GOODWILL" | string;
  status: "PENDING" | "SUCCEEDED" | "FAILED";
  requestedAt: string;
  completedAt: string | null;
  failureReason: string | null;
  requestedBy: string | null;
  requestedByName: string | null;
  note: string | null;
  caseId: string | null;
};

/** The trip's payment (backend `StaffTripPaymentResponse`). */
export type TripPayment = {
  id: string;
  status: string;
  amount: Amount;
  deliveryFee: Amount;
  refunded: Amount;
  refundable: Amount;
  goodwillRefunded: Amount;
  agentGoodwillLeft: Amount;
  card: { brand: string | null; last4: string | null };
  authorizedAt: string | null;
  capturedAt: string | null;
  voidedAt: string | null;
  voidReason: string | null;
  failureReason: string | null;
  refunds: Refund[];
  disputes: { id: string; amount: Amount; reason: string | null; status: string; openedAt: string; closedAt: string | null }[];
};

export type InspectionPhoto = { slot: string; thumbnailUrl: string | null; largeUrl: string | null };

/** A check-in or check-out (backend `TripInspectionResponse`). */
export type Inspection = {
  id: string;
  stage: "CHECK_IN" | "CHECK_OUT";
  status: "IN_PROGRESS" | "COMPLETED";
  photos: InspectionPhoto[];
  odometerKm: number | null;
  fuelLevelEighths: number | null;
  damageFound: boolean | null;
  newDamages: { damageId: string; description: string | null; imageIds: string[] }[];
  stillThereIds: string[];
  parkingSpot: { latitude: number; longitude: number; note: string | null } | null;
  startedAt: string;
  completedAt: string | null;
};

/** A trip with everything staff need on its page. */
export type StaffTrip = {
  trip: Trip;
  answeredAt: string | null;
  payment: TripPayment | null;
  /** Security deposit v1: null when the car asked for none. */
  deposit: TripDeposit | null;
  /** Extra mileage v1: null when the trip stayed within its kilometres (or had no limit). */
  mileage: StaffMileageCharge | null;
  inspections: Inspection[];
};

/**
 * A trip's extra kilometres (Payments' `StaffMileageChargeResponse`, extra mileage v1): the odometer readings, the
 * charge, how it was paid, and the renter's dispute our team decides.
 */
export type StaffMileageCharge = {
  charge: {
    bookingId: string;
    status: "DUE" | "PAYING" | "ACTION_REQUIRED" | "PROCESSING" | "PAID" | "WAIVED";
    pickUpOdometerKm: number;
    returnOdometerKm: number;
    drivenKm: number;
    includedKm: number;
    extraKm: number;
    feePerKm: Amount;
    amount: Amount;
    owed: Amount;
    due: Amount;
    paid: Amount;
    cardBrand: string | null;
    cardLast4: string | null;
    lastFailure: string | null;
    openedAt: string;
    paidAt: string | null;
    automatic: boolean;
    disputable: boolean;
    disputeUntil: string;
    dispute: {
      status: "OPEN" | "UPHELD" | "REDUCED" | "CANCELLED";
      reason: string;
      disputedAt: string;
      note: string | null;
      decidedAt: string | null;
    } | null;
    refund: { amount: Amount; status: "PENDING" | "SUCCEEDED" | "FAILED"; refundedAt: string | null } | null;
  };
  attempts: number;
  autoChargeAllowed: boolean;
  decidedBy: string | null;
  refundFailure: string | null;
};

/** A trip's security deposit (Payments' `SecurityDepositResponse`, security deposit v1). */
export type TripDeposit = {
  status: string;
  amount: Amount;
  cardBrand: string | null;
  cardLast4: string | null;
  holdFrom: string;
  heldAt: string | null;
  holdExpiresAt: string | null;
  renewalNeeded: boolean;
  lastFailure: string | null;
  releaseAt: string | null;
  closedAt: string | null;
  claimId: string | null;
  captured: Amount;
  applied: Amount;
  refunded: Amount;
  refundStatus: string | null;
};

type DepositBadge = { label: string; variant: "neutral-soft" | "success-soft" | "warning-soft" | "info-soft" };

export const DEPOSIT_STATUS: Record<string, DepositBadge> = {
  AWAITING_HOLD: { label: "Not held yet", variant: "neutral-soft" },
  ACTION_REQUIRED: { label: "Waiting for the bank", variant: "warning-soft" },
  HELD: { label: "On hold", variant: "info-soft" },
  CAPTURING: { label: "Being taken", variant: "warning-soft" },
  CHARGED: { label: "Taken for the claim", variant: "warning-soft" },
  APPLIED: { label: "Paid the claim", variant: "success-soft" },
  RELEASED: { label: "Released", variant: "success-soft" },
  LAPSED: { label: "Hold ran out", variant: "neutral-soft" },
  CANCELLED: { label: "Not needed", variant: "neutral-soft" },
};

export const PAYMENT_STATUS: Record<string, string> = {
  AUTHORIZING: "Authorizing",
  PENDING: "Authorizing",
  ACTION_REQUIRED: "Waiting for the bank",
  AUTHORIZED: "Held on the card",
  CAPTURED: "Charged",
  PARTLY_REFUNDED: "Partly refunded",
  REFUNDED: "Refunded",
  VOIDED: "Hold released",
  FAILED: "Failed",
};

export const REFUND_REASON: Record<string, string> = {
  BOOKING_CANCELLED: "Cancellation",
  EARLY_RETURN: "Early return",
  GOODWILL: "Goodwill",
};

export const SLOT_LABEL: Record<string, string> = {
  FRONT: "Front",
  LEFT: "Left side",
  BACK: "Back",
  RIGHT: "Right side",
  INTERIOR_FRONT: "Front seats",
  INTERIOR_BACK: "Back seats",
  TRUNK: "Trunk",
  DASHBOARD: "Dashboard",
  DAMAGE: "Damage",
  PARKING: "Where it was left",
};

export const canCancel = (trip: Trip) => trip.status === "CONFIRMED";
export const wasCharged = (payment: TripPayment | null) =>
  payment !== null && ["CAPTURED", "PARTLY_REFUNDED"].includes(payment.status) && payment.refundable.amount > 0;

export const formatAmount = (value: Amount | number, currency?: string) => {
  const amount = typeof value === "number" ? value : value.amount;
  const code = typeof value === "number" ? (currency ?? "EUR") : value.currency;
  return new Intl.NumberFormat("en-GB", { style: "currency", currency: code }).format(amount);
};

export const formatDay = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" }).format(new Date(iso));

export const formatMoment = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(
    new Date(iso),
  );

export const tripDates = (trip: Pick<Trip, "startDate" | "endDate">) => `${formatDay(trip.startDate)} to ${formatDay(trip.endDate)}`;
