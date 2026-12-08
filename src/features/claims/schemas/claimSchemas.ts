import { z } from "zod";

/** Staff decide a claim under review: the amount the renter owes (0 denies it), why, and the note both sides read. */
export const decideClaimSchema = (max: number) =>
  z.object({
    approvedAmount: z
      .string()
      .trim()
      .regex(/^\d+(\.\d{1,2})?$/, "An amount like 0, 120 or 120.50.")
      .refine((value) => Number(value) <= max, `At most the ${max.toFixed(2)} claimed.`),
    reason: z.enum(
      ["DAMAGE_CONFIRMED", "PRE_EXISTING_DAMAGE", "NOT_ENOUGH_EVIDENCE", "WEAR_AND_TEAR", "ESTIMATE_TOO_HIGH", "OTHER"],
      { error: "Pick a reason." },
    ),
    note: z
      .string()
      .trim()
      .min(10, "Explain the decision to both sides, in at least 10 characters.")
      .max(2000, "At most 2,000 characters."),
  });
export type DecideClaimInput = z.infer<ReturnType<typeof decideClaimSchema>>;

/** A staff note on the claim's timeline, never shown to the host or the renter. */
export const claimNoteSchema = z.object({
  text: z.string().trim().min(1, "Write the note.").max(2000, "At most 2,000 characters."),
});
export type ClaimNoteInput = z.infer<typeof claimNoteSchema>;
