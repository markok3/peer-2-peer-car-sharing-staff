/** What a list of cases is about: a car or a trip (support v6). */
export type CasesAbout = { listingId: string } | { bookingId: string };

export const aboutKey = (about: CasesAbout) =>
  "listingId" in about ? `listing:${about.listingId}` : `booking:${about.bookingId}`;
