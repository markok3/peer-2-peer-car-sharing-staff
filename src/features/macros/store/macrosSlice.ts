import { createSlice } from "@reduxjs/toolkit";
import type { ApiError } from "@/models/ApiError";
import type { Macro } from "../models/Macro";
import { loadMacros, retireMacro, saveMacro } from "./macrosThunks";

export type MacrosState = {
  items: Macro[];
  status: "idle" | "loading" | "loaded" | "failed";
  error: ApiError | null;
};

const initialState: MacrosState = { items: [], status: "idle", error: null };

const byTitle = (a: Macro, b: Macro) => a.title.localeCompare(b.title);

const macrosSlice = createSlice({
  name: "macros",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadMacros.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(loadMacros.fulfilled, (state, { payload }) => {
        state.items = [...payload].sort(byTitle);
        state.status = "loaded";
      })
      .addCase(loadMacros.rejected, (state, { payload, error }) => {
        state.status = "failed";
        state.error = payload ?? { status: 0, error: "Error", message: error.message ?? "Something went wrong." };
      })
      .addCase(saveMacro.fulfilled, (state, { payload }) => {
        state.items = [...state.items.filter((macro) => macro.id !== payload.id), payload].sort(byTitle);
      })
      .addCase(retireMacro.fulfilled, (state, { payload }) => {
        state.items = state.items.filter((macro) => macro.id !== payload.id);
      });
  },
});

export const macrosReducer = macrosSlice.reducer;
