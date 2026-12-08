import { z } from "zod";

/** A reply to the requester or an internal note. */
export const entrySchema = z.object({
  text: z.string().trim().min(1, "Write something first.").max(5000, "Keep it under 5,000 characters."),
  then: z.enum(["PENDING", "OPEN", "ON_HOLD", "SOLVED"]),
});
export type EntryInput = z.infer<typeof entrySchema>;

/** Staff open a case for a renter or host (after a phone call or an email). */
export const openCaseSchema = z.object({
  requesterKind: z.enum(["RENTER", "HOST"], { error: "Pick renter or host." }),
  requesterId: z.uuid({ error: "Paste the account's id (a UUID)." }),
  topic: z.enum(
    ["TRIP_PROBLEM", "BOOKING", "PAYMENTS", "PAYOUTS", "DAMAGE", "ACCOUNT", "LISTING", "SAFETY", "OTHER"],
    { error: "Pick a topic." },
  ),
  subject: z.string().trim().min(3, "At least 3 characters.").max(120, "At most 120 characters."),
  bookingId: z.union([z.literal(""), z.uuid({ error: "A booking id is a UUID, or leave it empty." })]),
  listingId: z.union([z.literal(""), z.uuid({ error: "A listing id is a UUID, or leave it empty." })]),
  message: z.string().trim().min(1, "Write the first message to the requester.").max(5000),
});
export type OpenCaseInput = z.infer<typeof openCaseSchema>;
