import { z } from "zod";

/** The search box: a booking id, and a status. */
export const tripSearchSchema = z.object({
  bookingId: z.union([z.literal(""), z.uuid({ error: "A booking id is a UUID, or leave it empty." })]),
  status: z.enum(["ALL", "REQUESTED", "CONFIRMED", "IN_PROGRESS", "COMPLETED", "CANCELLED", "DECLINED", "EXPIRED"]),
});
export type TripSearchInput = z.infer<typeof tripSearchSchema>;

/** Our team cancels a trip: the reason both sides read and optional words to them. */
export const cancelTripSchema = z.object({
  reason: z.enum(["SAFETY_CONCERN", "LISTING_REMOVED", "ACCOUNT_RESTRICTED", "CAR_UNAVAILABLE", "CAR_NEEDS_REPAIR", "OTHER"], {
    error: "Pick a reason.",
  }),
  message: z.string().trim().max(1000, "At most 1,000 characters."),
});
export type CancelTripInput = z.infer<typeof cancelTripSchema>;

/**
 * Extra mileage v1: what the renter owes for the extra kilometres after their dispute (0 to the whole charge), and
 * our team's note, which both sides read.
 */
export const decideMileageSchema = (max: number) =>
  z.object({
    owedAmount: z
      .string()
      .trim()
      .regex(/^\d+(\.\d{1,2})?$/, "An amount like 0, 25 or 25.50.")
      .refine((value) => Number(value) <= max, `At most the whole charge, ${max.toFixed(2)}.`),
    note: z
      .string()
      .trim()
      .min(10, "Tell both sides in a sentence what the photos showed.")
      .max(2000, "At most 2,000 characters."),
  });
export type DecideMileageInput = z.infer<ReturnType<typeof decideMileageSchema>>;

/** A goodwill refund: how much, and why (for the trip's record, not sent to the renter). */
export const goodwillSchema = (max: number) =>
  z.object({
    amount: z
      .string()
      .trim()
      .regex(/^\d+(\.\d{1,2})?$/, "An amount like 25 or 25.50.")
      .refine((value) => Number(value) > 0, "More than 0.")
      .refine((value) => Number(value) <= max, `At most ${max.toFixed(2)} can still be paid back.`),
    note: z.string().trim().min(1, "Say why, for the trip's record.").max(500, "At most 500 characters."),
  });
export type GoodwillInput = z.infer<ReturnType<typeof goodwillSchema>>;
