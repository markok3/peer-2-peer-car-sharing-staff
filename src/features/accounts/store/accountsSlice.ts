import { createSlice } from "@reduxjs/toolkit";
import type { ApiError } from "@/models/ApiError";
import type { AccountSearchPage, StaffAccount } from "../models/Account";
import {
  loadAccount,
  reinstateAccount,
  restrictAccount,
  searchAccounts,
  type AccountQuery,
} from "./accountsThunks";

type Loadable = "idle" | "loading" | "loaded" | "failed";

export type AccountsState = {
  /** The last search: kept while staff open an account and come back. */
  search: {
    query: AccountQuery;
    result: AccountSearchPage | null;
    status: Loadable;
    error: ApiError | null;
    /** The latest search; answers to older ones are ignored. */
    requestId: string | null;
  };
  /** Accounts opened, by `kind:id`. */
  accounts: Record<string, { account: StaffAccount | null; status: Loadable; error: ApiError | null }>;
};

export const accountKey = (kind: string, accountId: string) => `${kind}:${accountId}`;

const initialState: AccountsState = {
  search: {
    query: { kind: "RENTER", q: "", status: null, page: 0 },
    result: null,
    status: "idle",
    error: null,
    requestId: null,
  },
  accounts: {},
};

const errorOf = (payload: ApiError | undefined, message: string | undefined): ApiError =>
  payload ?? { status: 0, error: "Error", message: message ?? "Something went wrong." };

const accountsSlice = createSlice({
  name: "accounts",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(searchAccounts.pending, (state, { meta }) => {
        state.search.query = meta.arg;
        state.search.requestId = meta.requestId;
        state.search.status = "loading";
        state.search.error = null;
      })
      .addCase(searchAccounts.fulfilled, (state, { payload, meta }) => {
        if (meta.requestId !== state.search.requestId) {
          return;
        }
        state.search.result = payload;
        state.search.status = "loaded";
      })
      .addCase(searchAccounts.rejected, (state, { payload, error, meta }) => {
        if (meta.requestId !== state.search.requestId) {
          return;
        }
        state.search.status = "failed";
        state.search.error = errorOf(payload, error.message);
      })
      .addCase(loadAccount.pending, (state, { meta }) => {
        const key = accountKey(meta.arg.kind, meta.arg.accountId);
        state.accounts[key] = { account: state.accounts[key]?.account ?? null, status: "loading", error: null };
      })
      .addCase(loadAccount.fulfilled, (state, { payload }) => {
        state.accounts[accountKey(payload.kind, payload.id)] = { account: payload, status: "loaded", error: null };
      })
      .addCase(loadAccount.rejected, (state, { payload, error, meta }) => {
        const key = accountKey(meta.arg.kind, meta.arg.accountId);
        state.accounts[key] = {
          account: state.accounts[key]?.account ?? null,
          status: "failed",
          error: errorOf(payload, error.message),
        };
      })
      .addCase(restrictAccount.fulfilled, (state, { payload }) => {
        state.accounts[accountKey(payload.kind, payload.id)] = { account: payload, status: "loaded", error: null };
      })
      .addCase(reinstateAccount.fulfilled, (state, { payload }) => {
        state.accounts[accountKey(payload.kind, payload.id)] = { account: payload, status: "loaded", error: null };
      });
  },
});

export const accountsReducer = accountsSlice.reducer;
