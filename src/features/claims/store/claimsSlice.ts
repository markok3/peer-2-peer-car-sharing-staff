import { createSlice } from "@reduxjs/toolkit";
import type { ApiError } from "@/models/ApiError";
import { aboutKey, type ClaimQueue, type ClaimStats, type ClaimSummary, type DamageClaim } from "../models/Claim";
import { addClaimNote, decideClaim, loadClaim, loadClaimQueue, loadClaimsAbout } from "./claimsThunks";

type Loadable = "idle" | "loading" | "loaded" | "failed";

export type ClaimsState = {
  /** The Claims page: the queue shown, kept while staff open a claim and come back. */
  queue: {
    queue: ClaimQueue;
    claims: ClaimSummary[] | null;
    stats: ClaimStats | null;
    status: Loadable;
    error: ApiError | null;
    /** The latest load; answers to older ones are ignored. */
    requestId: string | null;
  };
  /** Claims opened, by id. */
  claims: Record<string, { claim: DamageClaim | null; status: Loadable; error: ApiError | null }>;
  /** A car's, a trip's, a host's or a renter's claims, by `aboutKey`. */
  lists: Record<string, { claims: ClaimSummary[] | null; status: Loadable }>;
};

const initialState: ClaimsState = {
  queue: { queue: "IN_REVIEW", claims: null, stats: null, status: "idle", error: null, requestId: null },
  claims: {},
  lists: {},
};

const errorOf = (payload: ApiError | undefined, message: string | undefined): ApiError =>
  payload ?? { status: 0, error: "Error", message: message ?? "Something went wrong." };

const claimsSlice = createSlice({
  name: "claims",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadClaimQueue.pending, (state, { meta }) => {
        if (state.queue.queue !== meta.arg) {
          state.queue.claims = null;
        }
        state.queue.queue = meta.arg;
        state.queue.requestId = meta.requestId;
        state.queue.status = "loading";
        state.queue.error = null;
      })
      .addCase(loadClaimQueue.fulfilled, (state, { payload, meta }) => {
        if (meta.requestId !== state.queue.requestId) {
          return;
        }
        state.queue.claims = payload.claims;
        state.queue.stats = payload.stats;
        state.queue.status = "loaded";
      })
      .addCase(loadClaimQueue.rejected, (state, { payload, error, meta }) => {
        if (meta.requestId !== state.queue.requestId) {
          return;
        }
        state.queue.status = "failed";
        state.queue.error = errorOf(payload, error.message);
      })
      .addCase(loadClaimsAbout.pending, (state, { meta }) => {
        const key = aboutKey(meta.arg);
        state.lists[key] = { claims: state.lists[key]?.claims ?? null, status: "loading" };
      })
      .addCase(loadClaimsAbout.fulfilled, (state, { meta, payload }) => {
        state.lists[aboutKey(meta.arg)] = { claims: payload, status: "loaded" };
      })
      .addCase(loadClaimsAbout.rejected, (state, { meta }) => {
        const key = aboutKey(meta.arg);
        state.lists[key] = { claims: state.lists[key]?.claims ?? null, status: "failed" };
      })
      .addCase(loadClaim.pending, (state, { meta }) => {
        state.claims[meta.arg] = { claim: state.claims[meta.arg]?.claim ?? null, status: "loading", error: null };
      })
      .addCase(loadClaim.fulfilled, (state, { meta, payload }) => {
        state.claims[meta.arg] = { claim: payload, status: "loaded", error: null };
      })
      .addCase(loadClaim.rejected, (state, { meta, payload, error }) => {
        state.claims[meta.arg] = {
          claim: state.claims[meta.arg]?.claim ?? null,
          status: "failed",
          error: errorOf(payload, error.message),
        };
      })
      .addCase(decideClaim.fulfilled, (state, { meta, payload }) => {
        state.claims[meta.arg.claimId] = { claim: payload, status: "loaded", error: null };
        // The queue and lists show the old status: read them again when they are shown next.
        state.queue.status = "idle";
        state.lists = {};
      })
      .addCase(addClaimNote.fulfilled, (state, { meta, payload }) => {
        state.claims[meta.arg.claimId] = { claim: payload, status: "loaded", error: null };
      });
  },
});

export const claimsReducer = claimsSlice.reducer;
