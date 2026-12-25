"use client";

import { useState, type FormEvent } from "react";
import { stepOf, type Step } from "../../lib/auth-guard";
import { errorMessage } from "../../lib/error-message";
import { Guard } from "../guard";
import { usePluggie } from "../providers";

export default function SignInPage() {
  return (
    <Guard area="public">
      <SignInForm />
    </Guard>
  );
}

function SignInForm() {
  const { client } = usePluggie();
  const { auth } = client;
  const [mode, setMode] = useState<"sign-in" | "sign-up">("sign-in");
  const [step, setStep] = useState<Step>({ step: "done" });
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      // On "done" the guard sees the new user and moves on to the home page.
      if (step.step === "mfa") await auth.completeMfa({ mfaToken: step.mfaToken, code });
      else if (step.step === "confirm") {
        setStep(stepOf(await auth.confirmSignUp({ verificationId: step.verificationId, code })));
      } else {
        const input = { email, password };
        setStep(stepOf(await (mode === "sign-in" ? auth.signIn(input) : auth.signUp(input))));
      }
      setCode("");
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  const needsCode = step.step !== "done";
  return (
    <form onSubmit={(e) => void submit(e)}>
      <h1>{mode === "sign-in" ? "Sign in" : "Sign up"}</h1>
      {needsCode ? (
        <label>
          {step.step === "mfa" ? "Authenticator code" : "Code from your email"}
          <input
            value={code}
            onChange={(e) => setCode(e.target.value)}
            autoComplete="one-time-code"
            required
          />
        </label>
      ) : (
        <>
          <label>
            Email
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
          </label>
          <label>
            Password
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={mode === "sign-in" ? "current-password" : "new-password"}
              required
            />
          </label>
        </>
      )}
      {error !== null && <p role="alert">{error}</p>}
      <button type="submit" disabled={busy}>
        {needsCode ? "Continue" : mode === "sign-in" ? "Sign in" : "Sign up"}
      </button>
      {!needsCode && (
        <button type="button" onClick={() => setMode(mode === "sign-in" ? "sign-up" : "sign-in")}>
          {mode === "sign-in" ? "Create an account" : "I have an account"}
        </button>
      )}
    </form>
  );
}
