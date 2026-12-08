import type { RootState } from "@/store/store";

export const selectTripSearch = (state: RootState) => state.trips.search;

export const selectTrip = (state: RootState, bookingId: string) => state.trips.trips[bookingId];

export const selectTripList = (state: RootState, key: string) => state.trips.lists[key];
