import { unwrap } from "@/lib/api/apiResult";
import type { ApiError } from "@/models/ApiError";
import { createAppAsyncThunk } from "@/store/createAppAsyncThunk";
import * as api from "../api/macrosApi";
import type { MacroInput } from "../schemas/macroSchema";

const fail = (error: unknown) => error as ApiError;

export const loadMacros = createAppAsyncThunk("macros/load", async (_: void, { rejectWithValue }) => {
  try {
    return await unwrap(api.getMacros());
  } catch (error) {
    return rejectWithValue(fail(error));
  }
});

export const saveMacro = createAppAsyncThunk(
  "macros/save",
  async ({ macroId, input }: { macroId: string | null; input: MacroInput }, { rejectWithValue }) => {
    try {
      return await unwrap(macroId ? api.reviseMacro(macroId, input) : api.createMacro(input));
    } catch (error) {
      return rejectWithValue(fail(error));
    }
  },
);

export const retireMacro = createAppAsyncThunk("macros/retire", async (macroId: string, { rejectWithValue }) => {
  try {
    return await unwrap(api.retireMacro(macroId));
  } catch (error) {
    return rejectWithValue(fail(error));
  }
});
