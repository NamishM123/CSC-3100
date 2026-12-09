# Development environment setup

[Back to README](../README.md)

## Prerequisites

- Git and Node.js **24.x** with npm. The root and frontend
  manifests target Node 24; the backend minimum is 22.19.
- A development Supabase project and its project URL plus
  publishable (or legacy anon) key for sign-in and saved lists.
- Optional Kroger credentials for live retailer results.

No local PostgreSQL, Docker, or global Vite installation is
required. VS Code with ESLint and Prettier extensions is useful.

## Install

```bash
git clone https://github.com/NamishM123/CSC-3100.git
cd CSC-3100
npm ci
```

Run commands from the repository root unless stated otherwise.
`npm ci` installs both workspace packages using the committed
root lockfile. Use `npm install` when intentionally updating
dependencies and commit the resulting lockfile changes.

## Configure authentication and database

1. Use a development Supabase project. Configure Auth and
   callbacks using the
   [security setup](./project-guide.md#security-setup). Include
   `http://localhost:5173/sign-in` in allowed callbacks.
2. On a **fresh** application database, run
   [schema.sql](../supabase/schema.sql) in the SQL Editor. If
   upgrading an existing original prototype database, use
   [the lookup upgrade](../supabase/migrations/202610280001_live_lookup_schema.sql)
   instead. These are alternative paths; do not run both.
3. Apply
   [the MFA migration](../supabase/migrations/202610290002_mfa_access.sql),
   then
   [account saved lists](../supabase/migrations/202611120001_account_saved_lists.sql).
   These support both schema paths. List loading requires the
   latter migration even when using sample catalog products.
4. Copy `packages/react-frontend/.env.example` to
   `packages/react-frontend/.env.local`. Set:

   ```dotenv
   VITE_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_YOUR_PUBLIC_KEY
   ```

   `VITE_SUPABASE_ANON_KEY` is supported as an alternative key
   variable. All `VITE_*` values are visible in the browser.

5. For local APIs, copy `packages/express-backend/.env.example`
   to `packages/express-backend/.env.local`. Set `SUPABASE_URL`
   and `SUPABASE_PUBLISHABLE_KEY` to the same project's public
   settings. Local Express can also read the frontend file if
   backend Auth values are omitted; explicit backend values win.
   Set `VAPID_SUBJECT` to your contact address for
   notifications.
6. Optionally set server-only `KROGER_CLIENT_ID` and
   `KROGER_CLIENT_SECRET` in the backend file for retailer
   access. `OPEN_DATA_USER_AGENT` identifies the app and contact
   for community data and weekly-ad requests.

The env files are Git-ignored. Never use a Supabase service-role
key in the frontend. Restart the development servers after
changing environment variables.

The fresh SQL schema creates the newer lookup model. The
frontend's public catalog reader still expects prototype
collections, so missing collections retain labeled sample
products. This does not block authenticated account lists or the
separate live API adapters. See [data models](./data-model.md).

## Start the app

```bash
npm run dev:local
```

This starts Vite at <http://localhost:5173> and Express at
<http://127.0.0.1:8000>. Vite proxies `/api` to Express. Leave
the terminal open; Ctrl+C stops both processes. The backend
defaults to port 8000; if you change it, update the proxy in
`packages/react-frontend/vite.config.js` as well.

For frontend work alone, use `npm run dev`. To start Express
separately, use `npm run dev -w express-backend` in another
terminal. Vite by itself does not provide `/api` endpoints.

Create an account or sign in using Supabase. Follow any email
confirmation and enrolled-authenticator prompts. Then allow
location or enter ZIP `93405`. There are no preset demo login
credentials. Without Auth configuration you can build and run
unit tests, but cannot use the authenticated shopping screens.

## Verify the environment

| Command / check                                    | Expected result                                               |
| -------------------------------------------------- | ------------------------------------------------------------- |
| `npm run build`                                    | Production frontend emitted to `packages/react-frontend/dist` |
| `npm test`                                         | Frontend and backend Node test suites run                     |
| `npm run lint`                                     | Both packages checked with ESLint                             |
| Open `http://127.0.0.1:8000/health`                | `{"status":"ok"}` while Express runs                          |
| Create a list and reload after the saved indicator | List restored for the same signed-in account                  |

Tests use mocked external services; no retailer credentials are
required. The optional
[RLS smoke test](../supabase/tests/account_saved_lists.sql) runs
against your configured Supabase database in the SQL Editor and
rolls its test transaction back. Unit tests do not prove that
your hosted database policies are installed.

## Optional tools and troubleshooting

- Local notifications create SQLite and VAPID files under
  `packages/express-backend/.local/notifications/`. Background
  delivery requires Express to remain running and browser
  permission. See
  [notification setup](./project-guide.md#local-sale-and-price-notifications--no-vercel-required).
- `npm run scrape:weekly-ads -w express-backend` saves optional
  local JSON snapshots. The `--ocr` option downloads an English
  model and produces text for review. See
  [collectors](./project-guide.md#free-weekly-ad-collectors).
- Sign-in unavailable: check both public Auth variables and
  restart Vite. The frontend and backend must use one project.
- Saved lists fail to load: check that the account-list and MFA
  migrations were applied and the session completed enrolled
  MFA.
- API calls fail: confirm Express is running and the Vite proxy
  matches its port. Kroger additionally needs its two secrets.
- Sample catalog rows on a fresh database are expected; they do
  not demonstrate live retailer connectivity.

For deployment, follow the existing
[Vercel guide](./project-guide.md#deploy-on-vercel). For style
and contribution workflow, see
[CONTRIBUTING](./CONTRIBUTING.md).
