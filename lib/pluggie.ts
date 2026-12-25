import {
  createPluggieClient,
  localStorageAdapter,
  type PluggieClient,
  type SessionStorage,
} from "@pluggie/sdk/client";
import { readConfig, type PublicEnv } from "./config";

/** Each variable is named in full so Next inlines it into the browser bundle. */
const publicEnv: PublicEnv = {
  NEXT_PUBLIC_PLUGGIE_URL: process.env.NEXT_PUBLIC_PLUGGIE_URL,
  NEXT_PUBLIC_PLUGGIE_ENVIRONMENT: process.env.NEXT_PUBLIC_PLUGGIE_ENVIRONMENT,
  NEXT_PUBLIC_PLUGGIE_PUBLISHABLE_KEY: process.env.NEXT_PUBLIC_PLUGGIE_PUBLISHABLE_KEY,
};

export function createAppClient(
  env: PublicEnv,
  storage: SessionStorage,
  fetchImpl?: typeof fetch,
): PluggieClient {
  return createPluggieClient({ ...readConfig(env), storage, fetch: fetchImpl });
}

let client: PluggieClient | undefined;

/** The one client of the app. Browser only: the server render has no localStorage. */
export function getClient(): PluggieClient {
  client ??= createAppClient(publicEnv, localStorageAdapter());
  return client;
}
