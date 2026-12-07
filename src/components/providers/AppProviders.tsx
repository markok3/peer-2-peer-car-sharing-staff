"use client";

import type { ReactNode } from "react";
import { Toaster } from "@/components/ui/sonner";
import { StoreProvider } from "./StoreProvider";
import { ThemeProvider } from "./ThemeProvider";

/** Every client-side provider the app needs, in one place for app/layout.tsx. */
export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <StoreProvider>
      <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
        {children}
        <Toaster position="top-center" />
      </ThemeProvider>
    </StoreProvider>
  );
}
