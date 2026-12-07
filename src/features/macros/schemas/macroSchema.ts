import { z } from "zod";

export const macroSchema = z.object({
  title: z.string().trim().min(1, "Give it a title.").max(80, "At most 80 characters."),
  body: z.string().trim().min(1, "Write the reply.").max(5000, "At most 5,000 characters."),
});

export type MacroInput = z.infer<typeof macroSchema>;
