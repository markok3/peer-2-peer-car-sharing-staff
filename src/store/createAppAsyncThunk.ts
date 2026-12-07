import { createAsyncThunk } from "@reduxjs/toolkit";
import type { ApiError } from "@/models/ApiError";
import type { AppDispatch, RootState } from "./store";

/** `createAsyncThunk` with the app's state, dispatch and error types. Thunks reject with an {@link ApiError}. */
export const createAppAsyncThunk = createAsyncThunk.withTypes<{
  state: RootState;
  dispatch: AppDispatch;
  rejectValue: ApiError;
}>();
