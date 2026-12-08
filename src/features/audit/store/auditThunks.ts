import { unwrap } from "@/lib/api/apiResult";
import type { ApiError } from "@/models/ApiError";
import { createAppAsyncThunk } from "@/store/createAppAsyncThunk";
import * as api from "../api/auditApi";
import type { AuditFilter } from "../models/StaffAction";

const fail = (error: unknown) => error as ApiError;

export const loadAuditLog = createAppAsyncThunk(
  "audit/load",
  async ({ filter, page }: { filter: AuditFilter; page: number }, { rejectWithValue }) => {
    try {
      return await unwrap(api.getAuditLog(filter, page));
    } catch (error) {
      return rejectWithValue(fail(error));
    }
  },
);

export const loadStaffMembers = createAppAsyncThunk("audit/staff", async (_: void, { rejectWithValue }) => {
  try {
    return await unwrap(api.getStaffMembers());
  } catch (error) {
    return rejectWithValue(fail(error));
  }
});
