import { unwrap } from "@/lib/api/apiResult";
import type { ApiError } from "@/models/ApiError";
import { createAppAsyncThunk } from "@/store/createAppAsyncThunk";
import * as api from "../api/tripsApi";
import type { BookingStatus } from "../models/Trip";
import type { CancelTripInput, DecideMileageInput, GoodwillInput } from "../schemas/tripSchemas";

const fail = (error: unknown) => error as ApiError;

export type TripFilter = api.TripFilter;
export type TripQuery = { bookingId: string; status: BookingStatus | null; page: number };

/** The key of a trip list (a car's, a renter's or a host's trips). */
export const filterKey = (filter: TripFilter) =>
  Object.entries(filter)
    .filter(([, value]) => Boolean(value))
    .map(([key, value]) => `${key}:${value}`)
    .join("|");

export const searchTrips = createAppAsyncThunk("trips/search", async (query: TripQuery, { rejectWithValue }) => {
  try {
    return await unwrap(api.searchTrips({ bookingId: query.bookingId || undefined }, query.status, query.page));
  } catch (error) {
    return rejectWithValue(fail(error));
  }
});

/** A car's, a renter's or a host's trips, latest pick-up first (first page), for their pages. */
export const loadTripList = createAppAsyncThunk("trips/list", async (filter: TripFilter, { rejectWithValue }) => {
  try {
    return await unwrap(api.searchTrips(filter, null, 0));
  } catch (error) {
    return rejectWithValue(fail(error));
  }
});

export const loadTrip = createAppAsyncThunk("trips/load", async (bookingId: string, { rejectWithValue }) => {
  try {
    return await unwrap(api.getTrip(bookingId));
  } catch (error) {
    return rejectWithValue(fail(error));
  }
});

type ActionArgs = { bookingId: string; caseId: string | null };

/** Cancels the trip, then reads it again: the refund and the released dates follow from Booking's event. */
export const cancelTrip = createAppAsyncThunk(
  "trips/cancel",
  async ({ bookingId, caseId, input }: ActionArgs & { input: CancelTripInput }, { rejectWithValue }) => {
    try {
      await unwrap(api.cancelTrip(bookingId, input, caseId));
      return await unwrap(api.getTrip(bookingId));
    } catch (error) {
      return rejectWithValue(fail(error));
    }
  },
);

export const decideMileageDispute = createAppAsyncThunk(
  "trips/decideMileage",
  async ({ bookingId, caseId, input }: ActionArgs & { input: DecideMileageInput }, { rejectWithValue }) => {
    try {
      await unwrap(api.decideMileageDispute(bookingId, input, caseId));
      return await unwrap(api.getTrip(bookingId));
    } catch (error) {
      return rejectWithValue(fail(error));
    }
  },
);

export const refundGoodwill = createAppAsyncThunk(
  "trips/goodwill",
  async (
    { bookingId, caseId, paymentId, input }: ActionArgs & { paymentId: string; input: GoodwillInput },
    { rejectWithValue },
  ) => {
    try {
      await unwrap(api.refundGoodwill(paymentId, input, caseId));
      return await unwrap(api.getTrip(bookingId));
    } catch (error) {
      return rejectWithValue(fail(error));
    }
  },
);
