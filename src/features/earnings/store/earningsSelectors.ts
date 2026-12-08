import type { RootState } from "@/store/store";

export const selectHostMoney = (state: RootState, hostId: string) => state.earnings.hosts[hostId];

export const selectTripEarnings = (state: RootState, bookingId: string) => state.earnings.trips[bookingId];
