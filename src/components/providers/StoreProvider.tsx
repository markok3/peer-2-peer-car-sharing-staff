"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Provider } from "react-redux";
import { rootReducer } from "@/store/rootReducer";
import { makeStore } from "@/store/store";

/** Creates the Redux store once per browser tab and provides it to the tree. */
export function StoreProvider({ children }: { children: ReactNode }) {
  const [store] = useState(makeStore);

  // Development: the store lives as long as the tab, so after a hot reload it still runs the old reducers. Swap in
  // the new ones; slices added since then start from their initial state.
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") store.replaceReducer(rootReducer);
  }, [store]);
  return <Provider store={store}>{children}</Provider>;
}
