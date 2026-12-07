"use client";

import { useTransition } from "react";
import { logOut } from "../api/authActions";

/** "Log out": ends the console session and the Keycloak session. */
export function useLogOut() {
  const [pending, startTransition] = useTransition();
  return { pending, logOut: () => startTransition(() => logOut()) };
}
