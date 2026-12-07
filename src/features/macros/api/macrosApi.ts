"use server";

import { callApi } from "@/lib/api/serverApi";
import type { Macro } from "../models/Macro";
import type { MacroInput } from "../schemas/macroSchema";

// Saved replies (backend module `support`, STAFF only): `/v1/admin/support/macros`.

export async function getMacros() {
  return callApi<Macro[]>("/v1/admin/support/macros");
}

export async function createMacro(input: MacroInput) {
  return callApi<Macro>("/v1/admin/support/macros", {
    method: "POST",
    body: { title: input.title.trim(), body: input.body.trim() },
  });
}

export async function reviseMacro(macroId: string, input: MacroInput) {
  return callApi<Macro>(`/v1/admin/support/macros/${encodeURIComponent(macroId)}`, {
    method: "PUT",
    body: { title: input.title.trim(), body: input.body.trim() },
  });
}

export async function retireMacro(macroId: string) {
  return callApi<Macro>(`/v1/admin/support/macros/${encodeURIComponent(macroId)}/retirement`, { method: "POST" });
}
