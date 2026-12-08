import type { RootState } from "@/store/store";
import { filterKey, type AuditFilter } from "../models/StaffAction";

export const selectAuditLog = (state: RootState, filter: AuditFilter) => state.audit.logs[filterKey(filter)];

export const selectStaffMembers = (state: RootState) => state.audit.staff;
