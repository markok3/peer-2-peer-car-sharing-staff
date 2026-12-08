import { unwrap } from "@/lib/api/apiResult";
import type { ApiError } from "@/models/ApiError";
import { createAppAsyncThunk } from "@/store/createAppAsyncThunk";
import * as api from "../api/earningsApi";

const fail = (error: unknown) => error as ApiError;

export const loadHostMoney = createAppAsyncThunk("earnings/host", async (hostId: string, { rejectWithValue }) => {
  try {
    return await unwrap(api.getHostMoney(hostId));
  } catch (error) {
    return rejectWithValue(fail(error));
  }
});

export const loadTripEarnings = createAppAsyncThunk("earnings/trip", async (bookingId: string, { rejectWithValue }) => {
  try {
    return await unwrap(api.getTripEarnings(bookingId));
  } catch (error) {
    return rejectWithValue(fail(error));
  }
});
