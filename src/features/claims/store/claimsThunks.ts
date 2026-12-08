import { unwrap } from "@/lib/api/apiResult";
import type { ApiError } from "@/models/ApiError";
import { createAppAsyncThunk } from "@/store/createAppAsyncThunk";
import * as api from "../api/claimsApi";
import type { ClaimQueue, ClaimsAbout } from "../models/Claim";
import type { ClaimNoteInput, DecideClaimInput } from "../schemas/claimSchemas";

const fail = (error: unknown) => error as ApiError;

/** A queue of the Claims page, with the counts for its tabs. */
export const loadClaimQueue = createAppAsyncThunk("claims/queue", async (queue: ClaimQueue, { rejectWithValue }) => {
  try {
    const [claims, stats] = await Promise.all([unwrap(api.searchClaims(queue)), unwrap(api.getClaimStats())]);
    return { claims, stats };
  } catch (error) {
    return rejectWithValue(fail(error));
  }
});

/** A car's, a trip's, a host's or a renter's claims, for their pages. */
export const loadClaimsAbout = createAppAsyncThunk(
  "claims/about",
  async (about: ClaimsAbout, { rejectWithValue }) => {
    try {
      return await unwrap(api.claimsAbout(about));
    } catch (error) {
      return rejectWithValue(fail(error));
    }
  },
);

export const loadClaim = createAppAsyncThunk("claims/load", async (claimId: string, { rejectWithValue }) => {
  try {
    return await unwrap(api.getClaim(claimId));
  } catch (error) {
    return rejectWithValue(fail(error));
  }
});

type ActionArgs = { claimId: string; caseId: string | null };

export const decideClaim = createAppAsyncThunk(
  "claims/decide",
  async ({ claimId, caseId, input }: ActionArgs & { input: DecideClaimInput }, { rejectWithValue }) => {
    try {
      return await unwrap(api.decideClaim(claimId, input, caseId));
    } catch (error) {
      return rejectWithValue(fail(error));
    }
  },
);

export const addClaimNote = createAppAsyncThunk(
  "claims/note",
  async ({ claimId, caseId, input }: ActionArgs & { input: ClaimNoteInput }, { rejectWithValue }) => {
    try {
      return await unwrap(api.addClaimNote(claimId, input, caseId));
    } catch (error) {
      return rejectWithValue(fail(error));
    }
  },
);
