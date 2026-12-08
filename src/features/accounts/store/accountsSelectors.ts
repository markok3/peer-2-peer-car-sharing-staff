import type { RootState } from "@/store/store";
import { accountKey } from "./accountsSlice";

export const selectAccountSearch = (state: RootState) => state.accounts.search;

export const selectAccount = (state: RootState, kind: string, accountId: string) =>
  state.accounts.accounts[accountKey(kind, accountId)];
