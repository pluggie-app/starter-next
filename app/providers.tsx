"use client";

import type { AuthUser, PluggieClient } from "@pluggie/sdk/client";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { watchAuth, type AuthState } from "../lib/auth-guard";
import { errorMessage } from "../lib/error-message";
import { getClient } from "../lib/pluggie";

interface Pluggie {
  client: PluggieClient;
  state: AuthState;
}

const PluggieContext = createContext<Pluggie | null>(null);

/** Creates the client in the browser, then follows the signed-in user. */
export function PluggieProvider({ children }: { children: ReactNode }) {
  const [client, setClient] = useState<PluggieClient | null>(null);
  const [failure, setFailure] = useState<string | null>(null);
  const [state, setState] = useState<AuthState>({ status: "loading" });

  useEffect(() => {
    try {
      const created = getClient();
      setClient(created);
      return watchAuth(created.auth, setState);
    } catch (error) {
      setFailure(errorMessage(error));
      return undefined;
    }
  }, []);

  if (failure !== null) return <p role="alert">{failure}</p>;
  if (client === null) return <p>Loading…</p>;
  return <PluggieContext value={{ client, state }}>{children}</PluggieContext>;
}

export function usePluggie(): Pluggie {
  const value = useContext(PluggieContext);
  if (value === null) throw new Error("usePluggie must be used inside <PluggieProvider>");
  return value;
}

/** For pages behind the guard: the client and the signed-in user. */
export function useSignedIn(): { client: PluggieClient; user: AuthUser } {
  const { client, state } = usePluggie();
  if (state.status !== "signed-in")
    throw new Error("useSignedIn must be used inside a private <Guard>");
  return { client, user: state.user };
}
