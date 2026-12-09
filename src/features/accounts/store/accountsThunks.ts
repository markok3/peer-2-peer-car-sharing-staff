import { unwrap } from "@/lib/api/apiResult";
import type { ApiError } from "@/models/ApiError";
import { createAppAsyncThunk } from "@/store/createAppAsyncThunk";
import * as api from "../api/accountsApi";
import type { AccountKind, AccountStatus } from "../models/Account";
import type { ReinstateInput, RestrictInput } from "../schemas/accountSchemas";

const fail = (error: unknown) => error as ApiError;

export type AccountQuery = { kind: AccountKind; q: string; status: AccountStatus | null; page: number };

export const searchAccounts = createAppAsyncThunk(
  "accounts/search",
  async (query: AccountQuery, { rejectWithValue }) => {
    try {
      return await unwrap(api.searchAccounts(query.kind, query.q, query.status, query.page));
    } catch (error) {
      return rejectWithValue(fail(error));
    }
  },
);

export const loadAccount = createAppAsyncThunk(
  "accounts/load",
  async (
    { kind, accountId, caseId }: { kind: AccountKind; accountId: string; caseId?: string | null },
    { rejectWithValue },
  ) => {
    try {
      return await unwrap(api.getAccount(kind, accountId, caseId ?? null));
    } catch (error) {
      return rejectWithValue(fail(error));
    }
  },
);

type ActionArgs = { kind: AccountKind; accountId: string; caseId: string | null };

export const restrictAccount = createAppAsyncThunk(
  "accounts/restrict",
  async (
    { kind, accountId, caseId, action, input }: ActionArgs & { action: "suspension" | "termination"; input: RestrictInput },
    { dispatch, rejectWithValue },
  ) => {
    try {
      await unwrap(api.restrictAccount(kind, accountId, action, input, caseId));
      // Reload to show who decided it (the action's answer has only their id).
      return await dispatch(loadAccount({ kind, accountId })).unwrap();
    } catch (error) {
      return rejectWithValue(fail(error));
    }
  },
);

export const reinstateAccount = createAppAsyncThunk(
  "accounts/reinstate",
  async ({ kind, accountId, caseId, input }: ActionArgs & { input: ReinstateInput }, { rejectWithValue }) => {
    try {
      return await unwrap(api.reinstateAccount(kind, accountId, input, caseId));
    } catch (error) {
      return rejectWithValue(fail(error));
    }
  },
);
