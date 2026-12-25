import { memoryStorage } from "@pluggie/sdk/client";
import { describe, expect, it, vi } from "vitest";
import { createAppClient } from "./pluggie";

const env = {
  NEXT_PUBLIC_PLUGGIE_URL: "http://localhost:3300",
  NEXT_PUBLIC_PLUGGIE_ENVIRONMENT: "env_1",
  NEXT_PUBLIC_PLUGGIE_PUBLISHABLE_KEY: "plg_pk_abc",
};

const user = {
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

const json = (body: unknown): Response =>
  new Response(JSON.stringify(body), { headers: { "content-type": "application/json" } });

describe("createAppClient", () => {
  it("signs in against the environment's issuer, then lists todos as that user", async () => {
    const requests: Request[] = [];
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const request = new Request(input, init);
      requests.push(request);
      if (request.url.endsWith("/sign-in"))
        return json({
          status: "signed_in",
          accessToken: "access-1",
          tokenType: "Bearer",
          expiresIn: 600,
          refreshToken: "refresh-1",
          refreshExpiresAt: "2099-01-01T00:00:00Z",
          user,
        });
      return json({ data: [{ id: "t1", title: "first" }], hasMore: false, nextCursor: null });
    });
    const client = createAppClient(env, memoryStorage(), fetchMock);

    const result = await client.auth.signIn({ email: "a@example.com", password: "pw" });
    const page = await client.collection("todos").list();

    expect(result.status).toBe("signed_in");
    expect(client.auth.user?.id).toBe("u1");
    expect(requests[0]?.url).toBe("http://localhost:3300/api/v1/_svc/auth/id/env_1/sign-in");
    expect(page.items.map((item) => item.id)).toEqual(["t1"]);
    const list = requests.at(-1);
    expect(list?.url).toContain("/api/v1/todos");
    expect(list?.headers.get("authorization")).toBe("Bearer plg_pk_abc");
    expect(list?.headers.get("x-user-token")).toBe("access-1");
  });

  it("refuses a missing configuration", () => {
    expect(() => createAppClient({}, memoryStorage())).toThrow("NEXT_PUBLIC_PLUGGIE_URL");
  });
});
