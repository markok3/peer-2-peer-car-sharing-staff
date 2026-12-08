import { createSlice } from "@reduxjs/toolkit";
import type { ApiError } from "@/models/ApiError";
import type { CaseQueue } from "../models/CaseQueue";
import {
  mergeEntries,
  type Agent,
  type RequesterAccount,
  type StaffCase,
  type StaffCaseSummary,
  type StaffEntry,
  type SupportStats,
} from "../models/StaffCase";
import { aboutKey } from "../models/CasesAbout";
import {
  changeCase,
  loadAgents,
  loadCase,
  loadOlderEntries,
  loadQueue,
  loadRelatedCases,
  loadRequester,
  openCase,
  postEntry,
} from "./casesThunks";

type Loadable = "idle" | "loading" | "loaded" | "failed";

type CaseEntry = {
  supportCase: StaffCase | null;
  entries: StaffEntry[];
  hasMore: boolean;
  oldestSequence: number | null;
  loadingOlder: boolean;
  status: Loadable;
  error: ApiError | null;
};

type RequesterEntry = { account: RequesterAccount | null; cases: StaffCaseSummary[]; status: Loadable };

export type CasesState = {
  queues: Partial<Record<CaseQueue, { cases: StaffCaseSummary[]; status: Loadable; error: ApiError | null }>>;
  stats: SupportStats | null;
  cases: Record<string, CaseEntry>;
  /** Requester panels, by "KIND:id". */
  requesters: Record<string, RequesterEntry>;
  /** Cases about a car or a trip, by "listing:id" or "booking:id" (support v6). */
  related: Record<string, { cases: StaffCaseSummary[]; status: Loadable }>;
  agents: Agent[];
};

const initialState: CasesState = { queues: {}, stats: null, cases: {}, requesters: {}, related: {}, agents: [] };

const toError = (payload: ApiError | undefined, message: string | undefined): ApiError =>
  payload ?? { status: 0, error: "Error", message: message ?? "Something went wrong." };

const caseEntry = (state: CasesState, caseId: string): CaseEntry =>
  (state.cases[caseId] ??= {
    supportCase: null,
    entries: [],
    hasMore: false,
    oldestSequence: null,
    loadingOlder: false,
    status: "idle",
    error: null,
  });

export const requesterKey = (kind: string, id: string) => `${kind}:${id}`;

const casesSlice = createSlice({
  name: "cases",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadQueue.pending, (state, { meta }) => {
        const queue = (state.queues[meta.arg.queue] ??= { cases: [], status: "idle", error: null });
        if (!meta.arg.silent) {
          queue.status = "loading";
          queue.error = null;
        }
      })
      .addCase(loadQueue.fulfilled, (state, { meta, payload }) => {
        state.queues[meta.arg.queue] = { cases: payload.cases, status: "loaded", error: null };
        state.stats = payload.stats;
      })
      .addCase(loadQueue.rejected, (state, { meta, payload, error }) => {
        const queue = (state.queues[meta.arg.queue] ??= { cases: [], status: "idle", error: null });
        if (!meta.arg.silent || queue.status !== "loaded") {
          queue.status = "failed";
          queue.error = toError(payload, error.message);
        }
      })
      .addCase(loadCase.pending, (state, { meta }) => {
        const entry = caseEntry(state, meta.arg.caseId);
        if (!meta.arg.silent) {
          entry.status = "loading";
          entry.error = null;
        }
      })
      .addCase(loadCase.fulfilled, (state, { meta, payload }) => {
        const entry = caseEntry(state, meta.arg.caseId);
        const first = entry.entries.length === 0;
        entry.supportCase = payload.supportCase;
        entry.entries = mergeEntries(entry.entries, payload.page.entries);
        if (first) {
          entry.hasMore = payload.page.hasMore;
          entry.oldestSequence = payload.page.oldestSequence;
        }
        entry.status = "loaded";
        entry.error = null;
      })
      .addCase(loadCase.rejected, (state, { meta, payload, error }) => {
        const entry = caseEntry(state, meta.arg.caseId);
        if (!meta.arg.silent || entry.status !== "loaded") {
          entry.status = "failed";
          entry.error = toError(payload, error.message);
        }
      })
      .addCase(loadOlderEntries.pending, (state, { meta }) => {
        caseEntry(state, meta.arg.caseId).loadingOlder = true;
      })
      .addCase(loadOlderEntries.fulfilled, (state, { meta, payload }) => {
        const entry = caseEntry(state, meta.arg.caseId);
        entry.entries = mergeEntries(entry.entries, payload.entries);
        entry.hasMore = payload.hasMore;
        entry.oldestSequence = payload.oldestSequence;
        entry.loadingOlder = false;
      })
      .addCase(loadOlderEntries.rejected, (state, { meta }) => {
        caseEntry(state, meta.arg.caseId).loadingOlder = false;
      })
      .addCase(postEntry.fulfilled, (state, { meta, payload }) => {
        const entry = caseEntry(state, meta.arg.caseId);
        entry.entries = mergeEntries(entry.entries, [payload]);
      })
      .addCase(changeCase.fulfilled, (state, { meta, payload }) => {
        caseEntry(state, meta.arg.caseId).supportCase = payload;
      })
      .addCase(loadRequester.pending, (state, { meta }) => {
        const key = requesterKey(meta.arg.kind, meta.arg.requesterId);
        state.requesters[key] = { ...(state.requesters[key] ?? { account: null, cases: [] }), status: "loading" };
      })
      .addCase(loadRequester.fulfilled, (state, { meta, payload }) => {
        state.requesters[requesterKey(meta.arg.kind, meta.arg.requesterId)] = { ...payload, status: "loaded" };
      })
      .addCase(loadRequester.rejected, (state, { meta }) => {
        const key = requesterKey(meta.arg.kind, meta.arg.requesterId);
        state.requesters[key] = { account: null, cases: [], status: "failed" };
      })
      .addCase(loadRelatedCases.pending, (state, { meta }) => {
        const key = aboutKey(meta.arg);
        state.related[key] = { cases: state.related[key]?.cases ?? [], status: "loading" };
      })
      .addCase(loadRelatedCases.fulfilled, (state, { meta, payload }) => {
        state.related[aboutKey(meta.arg)] = { cases: payload, status: "loaded" };
      })
      .addCase(loadRelatedCases.rejected, (state, { meta }) => {
        const key = aboutKey(meta.arg);
        state.related[key] = { cases: state.related[key]?.cases ?? [], status: "failed" };
      })
      .addCase(openCase.fulfilled, (state, { meta }) => {
        // The car's or trip's page lists its cases again when it is opened next.
        if (meta.arg.listingId) delete state.related[aboutKey({ listingId: meta.arg.listingId })];
        if (meta.arg.bookingId) delete state.related[aboutKey({ bookingId: meta.arg.bookingId })];
      })
      .addCase(loadAgents.fulfilled, (state, { payload }) => {
        state.agents = payload;
      });
  },
});

export const casesReducer = casesSlice.reducer;
