"use client";

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { guardTarget, type Area } from "../lib/auth-guard";
import { usePluggie } from "./providers";

/** Shows its children once the visitor may see this area; otherwise sends them to the other one. */
export function Guard({ area, children }: { area: Area; children: ReactNode }) {
  const { state } = usePluggie();
  const router = useRouter();
  const target = guardTarget(state, area);

  useEffect(() => {
    if (target !== null) router.replace(target);
  }, [target, router]);

  if (state.status === "loading" || target !== null) return <p>Loading…</p>;
  return children;
}
