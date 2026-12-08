import { z } from "zod";

const optionalUuid = (message: string) => z.union([z.literal(""), z.uuid({ error: message })]);

/** The audit log's filters (all optional). */
export const auditFilterSchema = z.object({
  staffId: z.string(),
  kind: z.enum(["ALL", "CHANGE", "VIEW", "SEARCH"]),
  targetId: z.string().trim().max(100, "At most 100 characters."),
  caseId: optionalUuid("A case id is a UUID, or leave it empty."),
});
export type AuditFilterInput = z.infer<typeof auditFilterSchema>;
