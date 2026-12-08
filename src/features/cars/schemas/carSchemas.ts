import { z } from "zod";

/** The search box: make, model, city or a listing id. */
export const carSearchSchema = z.object({
  q: z.string().trim().max(100, "At most 100 characters."),
  status: z.enum(["ALL", "IN_PROGRESS", "SUBMITTED", "ACTIVE", "PAUSED", "DELISTED", "REMOVED"]),
});
export type CarSearchInput = z.infer<typeof carSearchSchema>;

/** Removing a car: the reason and the statement of reasons the host receives (EU DSA Article 17). */
export const removeCarSchema = z.object({
  reason: z.enum(["UNSAFE_CAR", "MISLEADING_LISTING", "FRAUD", "POLICY_BREACH", "OTHER"], { error: "Pick a reason." }),
  statement: z
    .string()
    .trim()
    .min(20, "Explain the decision in at least 20 characters: the host reads it.")
    .max(2000, "At most 2,000 characters."),
});
export type RemoveCarInput = z.infer<typeof removeCarSchema>;

/** Restoring a removed car; the note goes to the host. */
export const restoreCarSchema = z.object({
  note: z.string().trim().max(1000, "At most 1,000 characters."),
});
export type RestoreCarInput = z.infer<typeof restoreCarSchema>;
