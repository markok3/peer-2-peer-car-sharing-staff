import { combineReducers } from "@reduxjs/toolkit";
import { casesReducer } from "@/features/cases";
import { macrosReducer } from "@/features/macros";

/** One slice per feature, registered under the feature's name. */
export const rootReducer = combineReducers({
  cases: casesReducer,
  macros: macrosReducer,
});
