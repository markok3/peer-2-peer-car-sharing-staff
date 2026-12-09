import { unwrap } from "@/lib/api/apiResult";
import type { ApiError } from "@/models/ApiError";
import { createAppAsyncThunk } from "@/store/createAppAsyncThunk";
import * as api from "../api/staffCasesApi";
import type { CasePriority, CaseStatus, RequesterKind } from "../models/caseEnums";
import type { CaseQueue } from "../models/CaseQueue";
import type { EntryInput, OpenCaseInput } from "../schemas/staffSchemas";
import type { CasesAbout } from "../models/CasesAbout";

const fail = (error: unknown) => error as ApiError;

/** A queue and the numbers; `silent` (polling) keeps what is shown and ignores a failure. */
export const loadQueue = createAppAsyncThunk(
  "cases/loadQueue",
  async ({ queue }: { queue: CaseQueue; silent?: boolean }, { rejectWithValue }) => {
    try {
      return await unwrap(api.getQueue(queue));
    } catch (error) {
      return rejectWithValue(fail(error));
    }
  },
);

export const loadCase = createAppAsyncThunk(
  "cases/loadCase",
  async ({ caseId }: { caseId: string; silent?: boolean }, { rejectWithValue }) => {
    try {
      return await unwrap(api.getCase(caseId));
    } catch (error) {
      return rejectWithValue(fail(error));
    }
  },
);

export const loadOlderEntries = createAppAsyncThunk(
  "cases/loadOlderEntries",
  async ({ caseId, before }: { caseId: string; before: number }, { rejectWithValue }) => {
    try {
      return await unwrap(api.getOlderEntries(caseId, before));
    } catch (error) {
      return rejectWithValue(fail(error));
    }
  },
);

export const loadRequester = createAppAsyncThunk(
  "cases/loadRequester",
  async (
    { kind, requesterId, caseId }: { kind: RequesterKind; requesterId: string; caseId?: string | null },
    { rejectWithValue },
  ) => {
    try {
      return await unwrap(api.getRequester(kind, requesterId, caseId ?? null));
    } catch (error) {
      return rejectWithValue(fail(error));
    }
  },
);

/** Cases about a car or a trip, for its page. */
export const loadRelatedCases = createAppAsyncThunk(
  "cases/loadRelated",
  async (about: CasesAbout, { rejectWithValue }) => {
    try {
      return await unwrap(api.getRelatedCases(about));
    } catch (error) {
      return rejectWithValue(fail(error));
    }
  },
);

export const loadAgents = createAppAsyncThunk("cases/loadAgents", async (_: void, { rejectWithValue }) => {
  try {
    return await unwrap(api.getAgents());
  } catch (error) {
    return rejectWithValue(fail(error));
  }
});

/** A reply (or a note), then the case again: status, due time and the thread change together. */
export const postEntry = createAppAsyncThunk(
  "cases/postEntry",
  async (
    { caseId, input, note }: { caseId: string; input: EntryInput; note: boolean },
    { dispatch, rejectWithValue },
  ) => {
    try {
      const entry = await unwrap(note ? api.addNote(caseId, input.text, input.photoIds) : api.reply(caseId, input));
      await dispatch(loadCase({ caseId, silent: true }));
      return entry;
    } catch (error) {
      return rejectWithValue(fail(error));
    }
  },
);

type Change =
  | { kind: "assignee"; agentId: string | null }
  | { kind: "priority"; priority: CasePriority }
  | { kind: "status"; status: CaseStatus };

/** Assignee, priority or status; the thread is reloaded too (a status change writes a system line). */
export const changeCase = createAppAsyncThunk(
  "cases/change",
  async ({ caseId, change }: { caseId: string; change: Change }, { dispatch, rejectWithValue }) => {
    try {
      const updated = await unwrap(
        change.kind === "assignee"
          ? api.assign(caseId, change.agentId)
          : change.kind === "priority"
            ? api.setPriority(caseId, change.priority)
            : api.setStatus(caseId, change.status),
      );
      await dispatch(loadCase({ caseId, silent: true }));
      return updated;
    } catch (error) {
      return rejectWithValue(fail(error));
    }
  },
);

export const openCase = createAppAsyncThunk("cases/open", async (input: OpenCaseInput, { rejectWithValue }) => {
  try {
    return await unwrap(api.openCase(input));
  } catch (error) {
    return rejectWithValue(fail(error));
  }
});
