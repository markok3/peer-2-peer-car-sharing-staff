/** What a list of cases is about: a car or a trip (support v6), or a damage claim the case follows (claims v2). */
export type CasesAbout = { listingId: string } | { bookingId: string } | { claimId: string };

/** The staff queue's query parameter that lists these cases, and its value. */
export function aboutQuery(about: CasesAbout): { param: string; id: string } {
  if ("listingId" in about) {
    return { param: "listingId", id: about.listingId };
  }
  if ("bookingId" in about) {
    return { param: "bookingId", id: about.bookingId };
  }
  return { param: "claimId", id: about.claimId };
}

export const aboutKey = (about: CasesAbout) => {
  const { param, id } = aboutQuery(about);
  return `${param}:${id}`;
};
