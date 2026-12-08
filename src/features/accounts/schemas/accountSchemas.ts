import { z } from "zod";

/** The search box: a name, an email or an account id. */
export const accountSearchSchema = z.object({
  q: z.string().trim().max(100, "At most 100 characters."),
  status: z.enum(["ALL", "ONBOARDING", "ACTIVE", "SUSPENDED", "TERMINATED", "CLOSED"]),
});
export type AccountSearchInput = z.infer<typeof accountSearchSchema>;

/**
 * Suspending or terminating: the reason and the statement of reasons the account holder receives by email (EU DSA
 * Article 17), so written to them, not about them.
 */
export const restrictSchema = z.object({
  reason: z.enum(["FRAUD", "SAFETY", "POLICY_BREACH", "PAYMENT_ABUSE", "FALSE_IDENTITY", "UNPAID_CLAIM", "OTHER"], {
    error: "Pick a reason.",
  }),
  statement: z
    .string()
    .trim()
    .min(20, "Explain the decision in at least 20 characters: the account holder reads it.")
    .max(2000, "At most 2,000 characters."),
});
export type RestrictInput = z.infer<typeof restrictSchema>;

/** Lifting a suspension or termination; the note goes to the account holder. */
export const reinstateSchema = z.object({
  note: z.string().trim().max(1000, "At most 1,000 characters."),
});
export type ReinstateInput = z.infer<typeof reinstateSchema>;
