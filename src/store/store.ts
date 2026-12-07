import { configureStore } from "@reduxjs/toolkit";
import { rootReducer } from "./rootReducer";

/**
 * A new store per request on the server and one per browser tab on the client
 * (the Redux Toolkit pattern for the Next.js App Router). Never export a store singleton:
 * on the server it would leak state between users.
 */
export const makeStore = () =>
  configureStore({
    reducer: rootReducer,
    devTools: process.env.NODE_ENV !== "production",
  });

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];
