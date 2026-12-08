import { combineReducers } from "@reduxjs/toolkit";
import { accountsReducer } from "@/features/accounts";
import { auditReducer } from "@/features/audit";
import { carsReducer } from "@/features/cars";
import { casesReducer } from "@/features/cases";
import { claimsReducer } from "@/features/claims";
import { earningsReducer } from "@/features/earnings";
import { macrosReducer } from "@/features/macros";
import { tripsReducer } from "@/features/trips";

/** One slice per feature, registered under the feature's name. */
export const rootReducer = combineReducers({
  accounts: accountsReducer,
  audit: auditReducer,
  cars: carsReducer,
  cases: casesReducer,
  claims: claimsReducer,
  earnings: earningsReducer,
  macros: macrosReducer,
  trips: tripsReducer,
});
