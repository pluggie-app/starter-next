import type { Auth, AuthUser, SignUpResult } from "@pluggie/sdk/client";

export type AuthState =
  { status: "loading" } | { status: "signed-out" } | { status: "signed-in"; user: AuthUser };

/** Pages that need a user, and pages (sign-in) that are for visitors. */
export type Area = "private" | "public";

/** Where to send the visitor from this area, or null to show the page. */
export function guardTarget(state: AuthState, area: Area): string | null {
  if (state.status === "loading") return null;
  if (area === "private") return state.status === "signed-out" ? "/sign-in" : null;
  return state.status === "signed-in" ? "/" : null;
}

/** Reports the stored session once it is loaded, then every change. Returns the unsubscribe. */
export function watchAuth(
  auth: Pick<Auth, "ready" | "user" | "onChange">,
  listener: (state: AuthState) => void,
): () => void {
  const stateOf = (user: AuthUser | null): AuthState =>
    user === null ? { status: "signed-out" } : { status: "signed-in", user };
  let active = true;
  const stop = auth.onChange((user) => {
    if (active) listener(stateOf(user));
  });
  void auth.ready.then(() => {
    if (active) listener(stateOf(auth.user));
  });
  return () => {
    active = false;
    stop();
  };
}

/** What a sign-in or sign-up answer asks for next; the code step shows only when asked for. */
export type Step =
  | { step: "done" }
  | { step: "mfa"; mfaToken: string }
  | { step: "confirm"; verificationId: string };

export function stepOf(result: SignUpResult): Step {
  switch (result.status) {
    case "signed_in":
      return { step: "done" };
    case "mfa_required":
      return { step: "mfa", mfaToken: result.mfaToken };
    case "verification_sent":
      return { step: "confirm", verificationId: result.verificationId };
  }
}
