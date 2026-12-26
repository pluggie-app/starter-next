# starter-next

A Next.js (App Router) app on Pluggie, in TypeScript strict. It is the thin `next` kit: the SDK
(`@pluggie/sdk/client`) installed and wired, email-and-password sign-in with sign-up, confirm code
and MFA, one signed-in page that lists, adds and live-updates `todos`, and a `pluggie.yaml` that
creates that collection. Delete the example page and start your app.

## Five minutes

1. Create the app: `git clone https://github.com/pluggie-app/starter-next my-app`, or
   `pluggie init my-app --kit next`.
2. Create the collections: `pluggie config apply -f pluggie.yaml`. It makes `todos`, readable and
   writable by the signed-in owner only.
3. Mint a publishable key for the environment: `pluggie tokens create --scope delivery`. It starts
   with `plg_pk_` and is safe in a browser.
4. `cp .env.example .env.local` and fill in `NEXT_PUBLIC_PLUGGIE_ENVIRONMENT` and
   `NEXT_PUBLIC_PLUGGIE_PUBLISHABLE_KEY`.
5. `npm install && npm run dev`, open http://localhost:3000, sign up, add a todo.

`npm run build` makes the production build, `npm test` runs the unit tests (vitest, mocked fetch).

## How it is wired

- The client is browser-side only. `app/providers.tsx` is a `'use client'` provider that creates it
  once in an effect with `localStorageAdapter`, so Next's server render never touches
  `localStorage`. The publishable key and the user's token live in the browser; this thin kit has no
  server-side session.
- `NEXT_PUBLIC_PLUGGIE_*` values are shipped to the browser, so they must stay public: the
  publishable key (`plg_pk_...`) is the only credential that belongs here.
- Server routes (route handlers, server actions) that need trust use an environment token held on
  the server, read from a variable **without** the `NEXT_PUBLIC_` prefix, and never sent to the
  browser. Never put an environment token or a management token in a `NEXT_PUBLIC_` variable.
- `lib/auth-guard.ts` holds the pure logic (where a visitor is sent, the auth state, which sign-in
  step is next); `app/guard.tsx` applies it to a page.

## Where to go next

- `client.push.register({ token, platform })`: register a device for push notifications.
- `client.collection(name).upload(file, { field, entryId })`: store a file as an asset.
- `client.services.*`: every service operation an end user may call, typed (chat, subscriptions,
  analytics, ai).
- The [demo apps](https://github.com/pluggie-app/demos): full use cases built on this kit.

## Folder structure

```
.
├── app/
│   ├── layout.tsx        root layout, wraps the app in the provider
│   ├── providers.tsx     'use client' provider: creates the client, follows auth.onChange
│   ├── guard.tsx         redirects by auth state (private and public pages)
│   ├── page.tsx          signed-in home: live todos list (delete this and start here)
│   └── sign-in/page.tsx  sign in, sign up with confirm code, MFA step
├── lib/
│   ├── config.ts         parses the NEXT_PUBLIC_PLUGGIE_* variables (zod)
│   ├── pluggie.ts        the one client module
│   ├── auth-guard.ts     guard, auth state and sign-in step logic
│   └── *.test.ts         unit tests (vitest, mocked fetch)
├── .env.example          the public configuration to copy to .env.local
├── pluggie.yaml          the `todos` collection, owner-only
└── package.json
```

## API reference

On your Pluggie site (`https://pluggie.app`, or your own origin): [`/docs/api`](https://pluggie.app/docs/api) and `/docs/api/<service id>`; OpenAPI at `/api-reference/openapi/all.json`; Postman at `/api-reference/postman/all.postman_collection.json` with `/api-reference/postman/pluggie.postman_environment.json` (set `baseUrl` and `token` to your own).

## License

MIT
