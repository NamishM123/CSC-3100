# Price Pantry architecture

[Back to README](../README.md)

## System overview

Price Pantry is an npm-workspaces monorepo. The React browser
app handles navigation, shopping intent, product matching, and
comparison scores. It talks directly to Supabase for Auth,
public catalog reads, and account-owned list persistence. An
Express backend provides authenticated retailer/community API
adapters and a local notification worker. Vercel deployments use
serverless wrappers for the retailer and open-data APIs.

```mermaid
flowchart LR
  subgraph FE[Frontend - browser]
    UI[React SPA / Vite / React Router]
    Map[Leaflet map]
    SW[Notification service worker]
    State[Context / hooks / comparison logic]
    UI --> State
    UI --> Map
  end
  subgraph BE[Backend - Node.js]
    API[Express locally / Vercel API wrappers]
    Worker[Local notification worker]
    Cache[In-memory source caches]
    API --> Cache
    Worker --> SQLite[(Local notification SQLite)]
  end
  subgraph DB[Supabase]
    Auth[Auth / optional TOTP MFA]
    PG[(PostgreSQL / row-level security)]
  end
  State -->|Auth and sessions| Auth
  State -->|Public catalog / private saved lists| PG
  State -->|Bearer token / same-origin API| API
  API -->|Validate session and enrolled MFA| Auth
  API --> Retail[Kroger / community data / weekly ads]
  API -->|Local notification subscriptions| Worker
  Worker -->|Read available catalog| PG
  Worker --> Push[Browser push service]
  Push --> SW
  Map --> Tiles[OpenStreetMap tiles]
  State --> ZIP[Zippopotam.us ZIP lookup]
```

The worker and SQLite store run with local Express. They are not
provisioned by the Vercel wrappers. Retailer and community
results are cached in process memory, not in a durable price
database. Local scraper snapshots are optional review artifacts.

## Technology stack

Versions below describe dependency ranges in the package
manifests; the root lockfile pins the installed dependency tree.

| Layer   | Framework / libraries                        | Purpose                                               |
| ------- | -------------------------------------------- | ----------------------------------------------------- |
| FE      | React and React DOM 19, JavaScript/JSX       | Components and rendering                              |
| FE      | Vite 8 and the React plugin                  | Development server and production bundle              |
| FE      | React Router DOM 7                           | Browser routes and authentication/location gates      |
| FE      | React Context and hooks                      | Shared state, asynchronous data loading, comparisons  |
| FE      | `@supabase/supabase-js` 2                    | Auth, MFA, catalog queries, saved-list persistence    |
| FE      | Leaflet 1.9, custom CSS, `@fontsource/inter` | Map, responsive presentation, bundled typeface        |
| BE      | Node.js 24, Express 5                        | Local API, request validation, background work        |
| BE      | Cheerio, PDF.js                              | HTML and text-based PDF weekly-ad extraction          |
| BE      | Tesseract.js, `@napi-rs/canvas`              | Optional local OCR for manual review                  |
| BE      | `web-push`                                   | Local worker's Web Push delivery                      |
| DB      | Supabase PostgreSQL                          | Catalog/lookup schema and account list documents      |
| DB      | Node's built-in `node:sqlite`                | Local notification subscriptions and delivery history |
| Tooling | ESLint, Prettier, Node test runner           | Linting, consistent formatting, automated tests       |
| Hosting | Vercel static output and API functions       | SPA and the Kroger/open-data endpoints                |

## Code structure

```text
CSC-3100/
  api/                         Vercel wrappers (repository-root layout)
  docs/                        All project documentation and diagram assets
    project-guide.md           App purpose, stories, operations, security
    Price_Pantry_SRD.md        Final requirements baseline
    CONTRIBUTING.md            Workflow and coding conventions
    frontend.md                Frontend scripts and search behavior
    architecture.md            Stack, packages, integrations
    development-setup.md       Local environment setup
    ui-prototype.md            Wireframes and screen flow
    data-model.md              Rendered class and database diagrams
    schema.dbml                Live-lookup database design source
    *.png / *.pdf              Sequence-diagram images and course document
  packages/
    react-frontend/
      api/                     Vercel wrappers (frontend-root layout)
      public/                  Images, icons, notification service worker
      src/
        components/            Reusable UI, maps, authentication, sheets
        pages/                 Route-level screens
        state/                 Auth, account state, notifications
        hooks/                 Catalog, retailer, comparison, list loading
        data/                  Sample catalog and API clients
        lib/                   Matching, scoring, persistence, utilities/tests
      vite.config.js           React plugin and local /api proxy
    express-backend/
      scripts/                 Notification tools and weekly-ad collector CLI
      src/
        app.js                 Express routes and error handling
        auth.js                Session and enrolled-MFA enforcement
        kroger.js              Retailer API adapter
        openData.js            Community data and weekly-ad actions
        weeklyAd*.js           Collectors, parsers, bounded PDF processing
        notifications/         Worker, subscription service, SQLite store
  scripts/dev-local.mjs        Starts Vite and Express together
  supabase/
    schema.sql                 Fresh live-lookup database schema
    migrations/                Prototype upgrade, MFA, account-list migration
    tests/                     Optional database RLS smoke test
  README.md                    Entry point and documentation links
```

## Third-party APIs and services

This inventory describes integrations present in the source. The
[project guide's operational notes](./project-guide.md#dietary-filters-and-free-community-data)
describe caching, source attribution, and failure behavior.

| Integration                                 | Caller / purpose                                               | Configuration                                                   |
| ------------------------------------------- | -------------------------------------------------------------- | --------------------------------------------------------------- |
| Supabase Auth and database API              | Browser Auth/catalog/list queries; backend session checks      | Project URL and publishable/anon key; same project on FE and BE |
| Kroger public APIs                          | Backend OAuth, branch discovery, store-specific product prices | Server-only `KROGER_CLIENT_ID` and `KROGER_CLIENT_SECRET`       |
| OpenStreetMap Overpass                      | Backend grocery-location discovery                             | No API key; optional server `OPEN_DATA_USER_AGENT`              |
| Open Prices                                 | Backend community price reports and fallback locations         | No API key; reports remain dated observations                   |
| Open Food Facts                             | Backend exact-barcode dietary evidence                         | No API key; unknown facts remain unknown                        |
| OpenStreetMap tiles                         | Leaflet in the browser                                         | No API key; visible attribution                                 |
| Zippopotam.us                               | Browser US ZIP-to-coordinate lookup                            | No API key                                                      |
| California Fresh, Spencer's, SLO Food Co-op | Backend fetches fixed public HTML/PDF weekly-ad sources        | No retailer key; source links and sale dates retained           |
| Web Push services                           | Local worker delivers opted-in browser notifications           | VAPID pair generated locally or supplied on server              |
| Google sign-in (optional through Supabase)  | Browser starts Supabase OAuth                                  | Provider configured in Supabase; Google secret stays there      |

Instacart appears in the SRD as a competitive reference and in
older schema comments. There is no active Instacart API adapter
in this repository.

## Data flow and boundaries

1. Sign-in creates a Supabase session. Accounts with an enrolled
   authenticator must complete TOTP before account access.
2. The browser loads account lists from `account_list_state`.
   PostgreSQL RLS checks the Auth UUID and enrolled-MFA policy.
   Revision checks detect conflicting writes from another tab or
   device.
3. Location permission or ZIP entry supplies the search origin.
   The browser combines built-in, connected, retailer, mapped,
   and weekly-ad store directories.
4. Authenticated `/api/kroger` and `/api/open-data` requests
   gather bounded results from trusted upstream hosts. The
   frontend matches products and ranks baskets using coverage,
   price, distance, dietary preferences, and requested units.
5. Saved lists retain shopping intent and selected product IDs.
   They do not store price snapshots. Fresh source requests
   supply comparisons; sample prices and source estimates remain
   labeled.

Only public Supabase credentials belong in `VITE_*` variables.
Retailer secrets and VAPID private keys stay on the server.
Express also provides `/health`, `/api/session`, and local
`/api/notifications`; the Vercel setup exposes only Kroger and
open-data adapters. See [setup](./development-setup.md).

## Current implementation and requirements

The [SRD](./Price_Pantry_SRD.md) defines intended behavior. Its
performance, availability, accessibility, and browser
compatibility targets require separate acceptance evidence.

The frontend still reads the prototype catalog shape and falls
back to labeled built-in data where collections are missing. The
newer lookup tables exist in SQL/DBML, but the active API
adapters do not persist their results to those tables. See the
[data-model diagrams](./data-model.md) for both models.

Account-owned list saving is implemented; authorized household
sharing and realtime multi-user list merging from FR-17/FR-18
are not implemented. Member-price selection does not link a
retailer loyalty account, and the route UI is not a live
road-routing service. Notifications require the running local
worker; deploying the SPA to Vercel alone does not enable them.
