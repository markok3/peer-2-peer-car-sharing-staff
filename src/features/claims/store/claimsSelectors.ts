import type { RootState } from "@/store/store";

export const selectClaimQueue = (state: RootState) => state.claims.queue;

export const selectClaim = (state: RootState, claimId: string) => state.claims.claims[claimId];

export const selectClaimsAbout = (state: RootState, key: string) => state.claims.lists[key];
