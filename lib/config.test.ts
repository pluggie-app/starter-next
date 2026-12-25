import { describe, expect, it } from "vitest";
import { readConfig } from "./config";

const valid = {
  NEXT_PUBLIC_PLUGGIE_URL: "http://localhost:3300",
  NEXT_PUBLIC_PLUGGIE_ENVIRONMENT: "env_1",
  NEXT_PUBLIC_PLUGGIE_PUBLISHABLE_KEY: "plg_pk_abc",
};

describe("readConfig", () => {
  it("reads the three public variables", () => {
    expect(readConfig(valid)).toEqual({
      url: "http://localhost:3300",
      environment: "env_1",
      publishableKey: "plg_pk_abc",
    });
  });

  it("names every variable that is missing", () => {
    expect(() => readConfig({})).toThrow(
      [
        "Set NEXT_PUBLIC_PLUGGIE_URL",
        "NEXT_PUBLIC_PLUGGIE_ENVIRONMENT",
        "NEXT_PUBLIC_PLUGGIE_PUBLISHABLE_KEY",
      ].join(", "),
    );
  });

  it("refuses a key that is not publishable", () => {
    expect(() =>
      readConfig({ ...valid, NEXT_PUBLIC_PLUGGIE_PUBLISHABLE_KEY: "plg_secret" }),
    ).toThrow("NEXT_PUBLIC_PLUGGIE_PUBLISHABLE_KEY");
  });
});
