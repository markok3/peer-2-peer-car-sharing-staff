// Listing's staff view of cars (backend `listing`, `/v1/admin/listings/**`, support v6) and Inspections' damage
// register (`/v1/admin/car-damages`).

export type ListingStatus = "IN_PROGRESS" | "SUBMITTED" | "ACTIVE" | "PAUSED" | "DELISTED" | "REMOVED";
export type RemovalReason = "UNSAFE_CAR" | "MISLEADING_LISTING" | "FRAUD" | "POLICY_BREACH" | "OTHER";

type BadgeVariant = "destructive-soft" | "warning-soft" | "info-soft" | "neutral-soft" | "success-soft" | "primary-soft";

export const LISTING_STATUS: Record<ListingStatus, { label: string; variant: BadgeVariant }> = {
  IN_PROGRESS: { label: "Being set up", variant: "neutral-soft" },
  SUBMITTED: { label: "Waiting for host", variant: "info-soft" },
  ACTIVE: { label: "Listed", variant: "success-soft" },
  PAUSED: { label: "Paused", variant: "warning-soft" },
  DELISTED: { label: "Delisted", variant: "neutral-soft" },
  REMOVED: { label: "Removed by us", variant: "destructive-soft" },
};
export const LISTING_STATUSES = Object.keys(LISTING_STATUS) as ListingStatus[];

export const REMOVAL_REASON: Record<RemovalReason, string> = {
  UNSAFE_CAR: "The car may not be safe",
  MISLEADING_LISTING: "The listing misleads renters",
  FRAUD: "Fraud",
  POLICY_BREACH: "Breach of our rules",
  OTHER: "Other",
};
export const REMOVAL_REASONS = Object.keys(REMOVAL_REASON) as RemovalReason[];

export type Money = { amount: number; currency: string };

/** A row of the car search (backend `StaffListingSummaryResponse`). */
export type CarSummary = {
  id: string;
  hostId: string;
  status: ListingStatus;
  carName: string | null;
  city: string | null;
  thumbnailUrl: string | null;
  dailyPrice: Money | null;
  createdAt: string;
};

export type CarSearchPage = { items: CarSummary[]; page: number; size: number; totalItems: number; totalPages: number };

/** Why our team removed the car (backend `StaffListingRemovalResponse`), with the name of who did it. */
export type CarRemoval = {
  reason: RemovalReason;
  statement: string;
  removedBy: string;
  removedByName: string | null;
  removedAt: string;
  statusBefore: ListingStatus;
};

/** A car as staff see it: the host's whole listing (exact location included) and the removal, if any. */
export type StaffCar = {
  id: string;
  hostId: string;
  status: ListingStatus;
  carName: string;
  make: string | null;
  model: string | null;
  year: number | null;
  vin: string | null;
  plate: string | null;
  address: string | null;
  city: string | null;
  latitude: number | null;
  longitude: number | null;
  dailyPrice: Money | null;
  bookingMode: "INSTANT" | "REQUEST" | null;
  photoUrls: string[];
  description: string | null;
  removal: CarRemoval | null;
};

/** A damage on the car's register (backend `CarDamageResponse`), repaired ones too. */
export type CarDamage = {
  id: string;
  description: string | null;
  photos: { imageId: string; thumbnailUrl: string | null; largeUrl: string | null }[];
  status: "ACTIVE" | "REPAIRED";
  reportedAtStage: string;
  reportedAt: string;
  timesSeenAgain: number;
  lastSeenAt: string | null;
  repairedAt: string | null;
  repairNote: string | null;
};

export const canRemove = (status: ListingStatus) => status !== "REMOVED";
export const canRestore = (status: ListingStatus) => status === "REMOVED";

export const formatMoney = (money: Money | null) =>
  money ? new Intl.NumberFormat("en-GB", { style: "currency", currency: money.currency }).format(money.amount) : "None";

export const formatDay = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" }).format(new Date(iso));
