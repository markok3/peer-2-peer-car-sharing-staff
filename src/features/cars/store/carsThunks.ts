import { unwrap } from "@/lib/api/apiResult";
import type { ApiError } from "@/models/ApiError";
import { createAppAsyncThunk } from "@/store/createAppAsyncThunk";
import * as api from "../api/carsApi";
import type { ListingStatus } from "../models/Car";
import type { RemoveCarInput, RestoreCarInput } from "../schemas/carSchemas";

const fail = (error: unknown) => error as ApiError;

export type CarQuery = { q: string; status: ListingStatus | null; hostId: string | null; page: number };

export const searchCars = createAppAsyncThunk("cars/search", async (query: CarQuery, { rejectWithValue }) => {
  try {
    return await unwrap(api.searchCars(query.q, query.status, query.hostId, query.page));
  } catch (error) {
    return rejectWithValue(fail(error));
  }
});

/** A host's cars, for their account page (kept apart from the search). */
export const loadHostCars = createAppAsyncThunk("cars/ofHost", async (hostId: string, { rejectWithValue }) => {
  try {
    return await unwrap(api.searchCars("", null, hostId, 0));
  } catch (error) {
    return rejectWithValue(fail(error));
  }
});

export const loadCar = createAppAsyncThunk("cars/load", async (listingId: string, { rejectWithValue }) => {
  try {
    const [car, damage] = await Promise.all([unwrap(api.getCar(listingId)), unwrap(api.getCarDamage(listingId))]);
    return { car, damage };
  } catch (error) {
    return rejectWithValue(fail(error));
  }
});

type ActionArgs = { listingId: string; caseId: string | null };

export const removeCar = createAppAsyncThunk(
  "cars/remove",
  async ({ listingId, caseId, input }: ActionArgs & { input: RemoveCarInput }, { rejectWithValue }) => {
    try {
      return await unwrap(api.removeCar(listingId, input, caseId));
    } catch (error) {
      return rejectWithValue(fail(error));
    }
  },
);

export const restoreCar = createAppAsyncThunk(
  "cars/restore",
  async ({ listingId, caseId, input }: ActionArgs & { input: RestoreCarInput }, { rejectWithValue }) => {
    try {
      return await unwrap(api.restoreCar(listingId, input, caseId));
    } catch (error) {
      return rejectWithValue(fail(error));
    }
  },
);
