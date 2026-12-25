import { z } from "zod";

const configSchema = z.object({
  url: z.url(),
  environment: z.string().min(1),
  publishableKey: z.string().startsWith("plg_pk_"),
});
export type PluggieConfig = z.infer<typeof configSchema>;

/** The variable each config field is read from, for error messages. */
const VARIABLES = {
  url: "NEXT_PUBLIC_PLUGGIE_URL",
  environment: "NEXT_PUBLIC_PLUGGIE_ENVIRONMENT",
  publishableKey: "NEXT_PUBLIC_PLUGGIE_PUBLISHABLE_KEY",
} as const;

export interface PublicEnv {
  NEXT_PUBLIC_PLUGGIE_URL?: string | undefined;
  NEXT_PUBLIC_PLUGGIE_ENVIRONMENT?: string | undefined;
  NEXT_PUBLIC_PLUGGIE_PUBLISHABLE_KEY?: string | undefined;
}

/** Parses the public environment; throws naming every variable that is missing or malformed. */
export function readConfig(env: PublicEnv): PluggieConfig {
  const result = configSchema.safeParse({
    url: env.NEXT_PUBLIC_PLUGGIE_URL,
    environment: env.NEXT_PUBLIC_PLUGGIE_ENVIRONMENT,
    publishableKey: env.NEXT_PUBLIC_PLUGGIE_PUBLISHABLE_KEY,
  });
  if (result.success) return result.data;
  const names = new Set(
    result.error.issues.flatMap((issue) => {
      const field = issue.path[0];
      return field === "url" || field === "environment" || field === "publishableKey"
        ? [VARIABLES[field]]
        : [];
    }),
  );
  throw new Error(`Set ${[...names].join(", ")} in .env.local (see .env.example).`);
}
