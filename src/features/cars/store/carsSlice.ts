import { createSlice } from "@reduxjs/toolkit";
import type { ApiError } from "@/models/ApiError";
import type { CarDamage, CarSearchPage, StaffCar } from "../models/Car";
import { loadCar, loadHostCars, removeCar, restoreCar, searchCars, type CarQuery } from "./carsThunks";

type Loadable = "idle" | "loading" | "loaded" | "failed";

export type CarsState = {
  /** The last search: kept while staff open a car and come back. */
  search: {
    query: CarQuery;
    result: CarSearchPage | null;
    status: Loadable;
    error: ApiError | null;
    /** The latest search; answers to older ones are ignored. */
    requestId: string | null;
  };
  /** Cars opened, by listing id, with their damage register. */
  cars: Record<string, { car: StaffCar | null; damage: CarDamage[]; status: Loadable; error: ApiError | null }>;
  /** Each host's cars, for the account page. */
  ofHost: Record<string, { result: CarSearchPage | null; status: Loadable }>;
};

const initialState: CarsState = {
  search: {
    query: { q: "", status: null, hostId: null, page: 0 },
    result: null,
    status: "idle",
    error: null,
    requestId: null,
  },
  cars: {},
  ofHost: {},
};

const errorOf = (payload: ApiError | undefined, message: string | undefined): ApiError =>
  payload ?? { status: 0, error: "Error", message: message ?? "Something went wrong." };

const carsSlice = createSlice({
  name: "cars",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(searchCars.pending, (state, { meta }) => {
        state.search.query = meta.arg;
        state.search.requestId = meta.requestId;
        state.search.status = "loading";
        state.search.error = null;
      })
      .addCase(searchCars.fulfilled, (state, { payload, meta }) => {
        if (meta.requestId !== state.search.requestId) {
          return;
        }
        state.search.result = payload;
        state.search.status = "loaded";
      })
      .addCase(searchCars.rejected, (state, { payload, error, meta }) => {
        if (meta.requestId !== state.search.requestId) {
          return;
        }
        state.search.status = "failed";
        state.search.error = errorOf(payload, error.message);
      })
      .addCase(loadHostCars.pending, (state, { meta }) => {
        state.ofHost[meta.arg] = { result: state.ofHost[meta.arg]?.result ?? null, status: "loading" };
      })
      .addCase(loadHostCars.fulfilled, (state, { meta, payload }) => {
        state.ofHost[meta.arg] = { result: payload, status: "loaded" };
      })
      .addCase(loadHostCars.rejected, (state, { meta }) => {
        state.ofHost[meta.arg] = { result: state.ofHost[meta.arg]?.result ?? null, status: "failed" };
      })
      .addCase(loadCar.pending, (state, { meta }) => {
        const known = state.cars[meta.arg];
        state.cars[meta.arg] = { car: known?.car ?? null, damage: known?.damage ?? [], status: "loading", error: null };
      })
      .addCase(loadCar.fulfilled, (state, { meta, payload }) => {
        state.cars[meta.arg] = { car: payload.car, damage: payload.damage, status: "loaded", error: null };
      })
      .addCase(loadCar.rejected, (state, { meta, payload, error }) => {
        const known = state.cars[meta.arg];
        state.cars[meta.arg] = {
          car: known?.car ?? null,
          damage: known?.damage ?? [],
          status: "failed",
          error: errorOf(payload, error.message),
        };
      })
      .addCase(removeCar.fulfilled, (state, { payload }) => {
        state.cars[payload.id] = { car: payload, damage: state.cars[payload.id]?.damage ?? [], status: "loaded", error: null };
      })
      .addCase(restoreCar.fulfilled, (state, { payload }) => {
        state.cars[payload.id] = { car: payload, damage: state.cars[payload.id]?.damage ?? [], status: "loaded", error: null };
      });
  },
});

export const carsReducer = carsSlice.reducer;
