// Public API of the accounts feature (backend modules `renters` and `hosts`, staff endpoints, support v6): search
// renters and hosts, and suspend, terminate (supervisors) or reinstate an account.
export { AccountDetail } from "./components/AccountDetail";
export { AccountsView } from "./components/AccountsView";
export { kindOfPath } from "./models/Account";
export { accountsReducer } from "./store/accountsSlice";
