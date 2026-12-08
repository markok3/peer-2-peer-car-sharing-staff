import { createSlice } from "@reduxjs/toolkit";
import type { ApiError } from "@/models/ApiError";
import { filterKey, type StaffActionPage } from "../models/StaffAction";
import { loadAuditLog, loadStaffMembers } from "./auditThunks";

type Loadable = "idle" | "loading" | "loaded" | "failed";

type LogEntry = { result: StaffActionPage | null; status: Loadable; error: ApiError | null; requestId: string | null };

export type AuditState = {
  /** One view of the log per filter (the Audit log page, an account's history). */
  logs: Record<string, LogEntry>;
  staff: { id: string; displayName: string }[];
};

const initialState: AuditState = { logs: {}, staff: [] };

const auditSlice = createSlice({
  name: "audit",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadAuditLog.pending, (state, { meta }) => {
        const key = filterKey(meta.arg.filter);
        state.logs[key] = { result: state.logs[key]?.result ?? null, status: "loading", error: null, requestId: meta.requestId };
      })
      .addCase(loadAuditLog.fulfilled, (state, { payload, meta }) => {
        const entry = state.logs[filterKey(meta.arg.filter)];
        if (entry?.requestId === meta.requestId) {
          entry.result = payload;
          entry.status = "loaded";
        }
      })
      .addCase(loadAuditLog.rejected, (state, { payload, error, meta }) => {
        const entry = state.logs[filterKey(meta.arg.filter)];
        if (entry?.requestId === meta.requestId) {
          entry.status = "failed";
          entry.error = payload ?? { status: 0, error: "Error", message: error.message ?? "Something went wrong." };
        }
      })
      .addCase(loadStaffMembers.fulfilled, (state, { payload }) => {
        state.staff = [...payload].sort((a, b) => a.displayName.localeCompare(b.displayName));
      });
  },
});

export const auditReducer = auditSlice.reducer;
