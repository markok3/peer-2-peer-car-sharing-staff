import { createSlice } from "@reduxjs/toolkit";
import type { HostEarning, HostMoney } from "../models/HostMoney";
import { loadHostMoney, loadTripEarnings } from "./earningsThunks";

type Loadable = "loading" | "loaded" | "failed";

export type EarningsState = {
  /** Hosts' money, by host id. */
  hosts: Record<string, { money: HostMoney | null; status: Loadable }>;
  /** A trip's earnings (the trip and its damage claim), by booking id. */
  trips: Record<string, { earnings: HostEarning[] | null; status: Loadable }>;
};

const initialState: EarningsState = { hosts: {}, trips: {} };

const earningsSlice = createSlice({
  name: "earnings",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadHostMoney.pending, (state, { meta }) => {
        state.hosts[meta.arg] = { money: state.hosts[meta.arg]?.money ?? null, status: "loading" };
      })
      .addCase(loadHostMoney.fulfilled, (state, { meta, payload }) => {
        state.hosts[meta.arg] = { money: payload, status: "loaded" };
      })
      .addCase(loadHostMoney.rejected, (state, { meta }) => {
        state.hosts[meta.arg] = { money: state.hosts[meta.arg]?.money ?? null, status: "failed" };
      })
      .addCase(loadTripEarnings.pending, (state, { meta }) => {
        state.trips[meta.arg] = { earnings: state.trips[meta.arg]?.earnings ?? null, status: "loading" };
      })
      .addCase(loadTripEarnings.fulfilled, (state, { meta, payload }) => {
        state.trips[meta.arg] = { earnings: payload, status: "loaded" };
      })
      .addCase(loadTripEarnings.rejected, (state, { meta }) => {
        state.trips[meta.arg] = { earnings: state.trips[meta.arg]?.earnings ?? null, status: "failed" };
      });
  },
});

export const earningsReducer = earningsSlice.reducer;
