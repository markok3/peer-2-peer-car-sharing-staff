import { combineReducers } from "@reduxjs/toolkit";
import { accountsReducer } from "@/features/accounts";
import { auditReducer } from "@/features/audit";
import { casesReducer } from "@/features/cases";
import { macrosReducer } from "@/features/macros";

/** One slice per feature, registered under the feature's name. */
export const rootReducer = combineReducers({
  accounts: accountsReducer,
  audit: auditReducer,
  cases: casesReducer,
  macros: macrosReducer,
});
