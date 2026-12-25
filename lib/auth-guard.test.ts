import { describe, expect, it } from "vitest";
import type { AuthUser } from "@pluggie/sdk/client";
import { guardTarget, stepOf, watchAuth, type AuthState } from "./auth-guard";

const user: AuthUser = {
  id: "u1",
  email: "a@example.com",
  emailVerified: true,
  name: null,
  status: "active",
  providers: [],
  mfa: false,
  lastSignInAt: null,
  createdAt: "2026-01-01T00:00:00Z",
};

describe("guardTarget", () => {
  const loading: AuthState = { status: "loading" };
  const out: AuthState = { status: "signed-out" };
  const signedIn: AuthState = { status: "signed-in", user };

  it("waits while the session loads", () => {
    expect(guardTarget(loading, "private")).toBeNull();
    expect(guardTarget(loading, "public")).toBeNull();
  });

  it("sends a visitor from a private page to sign-in", () => {
    expect(guardTarget(out, "private")).toBe("/sign-in");
    expect(guardTarget(signedIn, "private")).toBeNull();
  });

  it("sends a signed-in user from sign-in to the home page", () => {
    expect(guardTarget(signedIn, "public")).toBe("/");
    expect(guardTarget(out, "public")).toBeNull();
  });
});

describe("stepOf", () => {
  it("asks for a code only when the answer says so", () => {
    expect(stepOf({ status: "signed_in", user })).toEqual({ step: "done" });
    expect(stepOf({ status: "mfa_required", mfaToken: "t", expiresAt: "x" })).toEqual({
      step: "mfa",
      mfaToken: "t",
    });
    expect(
      stepOf({ status: "verification_sent", verificationId: "v", email: "a@example.com" }),
    ).toEqual({ step: "confirm", verificationId: "v" });
  });
});

describe("watchAuth", () => {
  function fakeAuth(initial: AuthUser | null) {
    const listeners = new Set<(user: AuthUser | null) => void>();
    const auth = {
      user: initial,
      ready: Promise.resolve(),
      onChange(listener: (user: AuthUser | null) => void) {
        listeners.add(listener);
        return () => void listeners.delete(listener);
      },
    };
    return {
      auth,
      change(next: AuthUser | null) {
        auth.user = next;
        for (const listener of listeners) listener(next);
      },
      listeners,
    };
  }

  it("reports the stored session, then each change", async () => {
    const fake = fakeAuth(user);
    const seen: AuthState[] = [];
    watchAuth(fake.auth, (state) => seen.push(state));
    await fake.auth.ready;
    fake.change(null);
    expect(seen).toEqual([{ status: "signed-in", user }, { status: "signed-out" }]);
  });

  it("stops reporting after the unsubscribe", async () => {
    const fake = fakeAuth(null);
    const seen: AuthState[] = [];
    const stop = watchAuth(fake.auth, (state) => seen.push(state));
    stop();
    await fake.auth.ready;
    fake.change(user);
    expect(seen).toEqual([]);
    expect(fake.listeners.size).toBe(0);
  });
});
