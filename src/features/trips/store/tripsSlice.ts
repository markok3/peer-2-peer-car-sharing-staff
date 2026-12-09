import { createSlice } from "@reduxjs/toolkit";
import type { ApiError } from "@/models/ApiError";
import type { StaffTrip, TripSearchPage } from "../models/Trip";
import {
  cancelTrip,
  filterKey,
  loadTrip,
  loadTripList,
  decideMileageDispute,
  refundGoodwill,
  searchTrips,
  type TripQuery,
} from "./tripsThunks";

type Loadable = "idle" | "loading" | "loaded" | "failed";

export type TripsState = {
  /** The last search: kept while staff open a trip and come back. */
  search: {
    query: TripQuery;
    result: TripSearchPage | null;
    status: Loadable;
    error: ApiError | null;
    /** The latest search; answers to older ones are ignored. */
    requestId: string | null;
  };
  /** Trips opened, by booking id, with their payment and inspections. */
  trips: Record<string, { trip: StaffTrip | null; status: Loadable; error: ApiError | null }>;
  /** A car's, a renter's or a host's trips, by filter key. */
  lists: Record<string, { result: TripSearchPage | null; status: Loadable }>;
};

const initialState: TripsState = {
  search: { query: { bookingId: "", status: null, page: 0 }, result: null, status: "idle", error: null, requestId: null },
  trips: {},
  lists: {},
};

const errorOf = (payload: ApiError | undefined, message: string | undefined): ApiError =>
  payload ?? { status: 0, error: "Error", message: message ?? "Something went wrong." };

const tripsSlice = createSlice({
  name: "trips",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(searchTrips.pending, (state, { meta }) => {
        state.search.query = meta.arg;
        state.search.requestId = meta.requestId;
        state.search.status = "loading";
        state.search.error = null;
      })
      .addCase(searchTrips.fulfilled, (state, { payload, meta }) => {
        if (meta.requestId !== state.search.requestId) {
          return;
        }
        state.search.result = payload;
        state.search.status = "loaded";
      })
      .addCase(searchTrips.rejected, (state, { payload, error, meta }) => {
        if (meta.requestId !== state.search.requestId) {
          return;
        }
        state.search.status = "failed";
        state.search.error = errorOf(payload, error.message);
      })
      .addCase(loadTripList.pending, (state, { meta }) => {
        const key = filterKey(meta.arg);
        state.lists[key] = { result: state.lists[key]?.result ?? null, status: "loading" };
      })
      .addCase(loadTripList.fulfilled, (state, { meta, payload }) => {
        state.lists[filterKey(meta.arg)] = { result: payload, status: "loaded" };
      })
      .addCase(loadTripList.rejected, (state, { meta }) => {
        const key = filterKey(meta.arg);
        state.lists[key] = { result: state.lists[key]?.result ?? null, status: "failed" };
      })
      .addCase(loadTrip.pending, (state, { meta }) => {
        state.trips[meta.arg] = { trip: state.trips[meta.arg]?.trip ?? null, status: "loading", error: null };
      })
      .addCase(loadTrip.fulfilled, (state, { meta, payload }) => {
        state.trips[meta.arg] = { trip: payload, status: "loaded", error: null };
      })
      .addCase(loadTrip.rejected, (state, { meta, payload, error }) => {
        state.trips[meta.arg] = {
          trip: state.trips[meta.arg]?.trip ?? null,
          status: "failed",
          error: errorOf(payload, error.message),
        };
      })
      .addCase(cancelTrip.fulfilled, (state, { meta, payload }) => {
        state.trips[meta.arg.bookingId] = { trip: payload, status: "loaded", error: null };
        // Lists show the old status: read them again when they are shown next.
        state.lists = {};
      })
      .addCase(refundGoodwill.fulfilled, (state, { meta, payload }) => {
        state.trips[meta.arg.bookingId] = { trip: payload, status: "loaded", error: null };
      })
      .addCase(decideMileageDispute.fulfilled, (state, { meta, payload }) => {
        state.trips[meta.arg.bookingId] = { trip: payload, status: "loaded", error: null };
      });
  },
});

export const tripsReducer = tripsSlice.reducer;
