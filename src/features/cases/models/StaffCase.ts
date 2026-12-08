import type {
  CaseOrigin,
  CasePriority,
  CaseStatus,
  CaseTopic,
  EntryAuthor,
  EntryVisibility,
  RequesterAccountState,
  RequesterKind,
} from "./caseEnums";

/** A trip as Support has it (backend `CaseTripResponse`). */
export type CaseTrip = {
  bookingId: string;
  carName: string | null;
  startDate: string;
  endDate: string;
  status: string;
};

/** A row of a queue (backend `StaffCaseSummaryResponse`). */
export type StaffCaseSummary = {
  id: string;
  requesterKind: RequesterKind;
  requesterId: string;
  requesterName: string;
  requesterAccountState: RequesterAccountState | null;
  topic: CaseTopic;
  subject: string;
  priority: CasePriority;
  status: CaseStatus;
  origin: CaseOrigin;
  internal: boolean;
  assigneeId: string | null;
  assigneeName: string | null;
  bookingId: string | null;
  /** The car the case is about (support v6), with its name as it was when the case was opened. */
  listingId: string | null;
  listingCarName: string | null;
  lastPreview: string | null;
  lastAuthor: EntryAuthor | null;
  lastActivityAt: string;
  openedAt: string;
  replyDueAt: string | null;
  breached: boolean;
  satisfactionRating: number | null;
  /** The damage claim this case follows (claims v2): opened by the system when the host filed it. */
  claimId: string | null;
};

/** A whole case (backend `StaffCaseResponse`): `trip` is how Booking sees it now, `tripAsOpened` the copy. */
export type StaffCase = Omit<StaffCaseSummary, "bookingId" | "listingId" | "listingCarName" | "satisfactionRating"> & {
  /** The car the case is about (support v6). */
  listing: { listingId: string; carName: string | null } | null;
  /** The staff member who suspended or terminated the requester: they can't reply to or take an appeal. */
  restrictedBy: string | null;
  trip: CaseTrip | null;
  tripAsOpened: CaseTrip | null;
  awaitingReplySince: string | null;
  firstRepliedAt: string | null;
  solvedAt: string | null;
  closedAt: string | null;
  lastSequence: number;
  requesterRead: boolean;
  satisfaction: { rating: number; comment: string | null; ratedAt: string } | null;
};

/**
 * Someone can read a reply: not an internal case and the account isn't closed. Otherwise staff only add notes, and
 * the case can't wait for the requester (the backend refuses both).
 */
export const canReachRequester = (supportCase: Pick<StaffCase, "internal" | "requesterAccountState">) =>
  !supportCase.internal && supportCase.requesterAccountState !== "CLOSED";

/** A thread entry with internal notes (backend `StaffEntryResponse`). */
export type StaffEntry = {
  id: string;
  sequence: number;
  author: EntryAuthor;
  authorId: string | null;
  authorName: string | null;
  visibility: EntryVisibility;
  /** Null for photos only. */
  text: string | null;
  writtenAt: string;
  /** Photos the author attached (support photos): their own Media images. */
  photos: EntryPhoto[];
};

/**
 * A photo in a case's thread (backend `CasePhotoResponse`): PROCESSING until Support has Media's answer (the case is
 * polled), READY with its URLs, or REJECTED (Media refused it, or it isn't the author's own image).
 */
export type EntryPhoto = {
  imageId: string;
  status: "PROCESSING" | "READY" | "REJECTED";
  thumbnailUrl: string | null;
  largeUrl: string | null;
};

export type StaffEntryPage = { entries: StaffEntry[]; hasMore: boolean; oldestSequence: number | null };

/** The numbers strip (backend `SupportStatsResponse`). */
export type SupportStats = {
  activeUrgent: number;
  activeHigh: number;
  activeNormal: number;
  activeLow: number;
  unassigned: number;
  breached: number;
  waitingOnRequester: number;
  mine: number;
  satisfactionAverage: number | null;
  satisfactionCount: number;
};

export type Agent = { id: string; displayName: string; email: string | null; lastSeenAt: string };

/** The requester's account as the account modules show it to staff (subset of the admin responses). */
export type RequesterAccount = {
  id: string;
  firstName: string | null;
  lastName: string | null;
  email: string | null;
  status: string;
  /** Renters: whether the driver's license is verified. */
  licenseVerified?: boolean;
  phoneNumber?: string | null;
};

/** Adds entries in order without duplicates (polling returns some again). */
export function mergeEntries(current: StaffEntry[], incoming: StaffEntry[]): StaffEntry[] {
  const bySequence = new Map(current.map((entry) => [entry.sequence, entry]));
  incoming.forEach((entry) => bySequence.set(entry.sequence, entry));
  return [...bySequence.values()].sort((a, b) => a.sequence - b.sequence);
}
