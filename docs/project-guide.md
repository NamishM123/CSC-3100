# Price Pantry — CSC-3100 Team Project

[Back to README](../README.md)

Price Pantry helps budget-conscious shoppers compare grocery
lists across nearby stores and weigh savings against travel.
This monorepo contains the web app and its supporting APIs.

## What this app is for

Grocery shoppers often have to check several stores to work out
where their whole shopping list will cost the least. Price
Pantry brings nearby stores, product searches, and shopping-list
comparisons into one place so shoppers can weigh grocery cost
against distance and extra stops.

For example, someone buying milk, eggs, and bread can save that
list, compare the available store baskets, see which items are
missing, and decide whether a cheaper basket is worth a longer
trip. Dietary filters, unit prices, member-price preferences,
and optional sale alerts support that decision. Price sources
and unknown availability are shown so shoppers can judge the
information before leaving home.

The app helps plan a shopping trip; it does not sell groceries,
process payments, or guarantee current stock. Coverage depends
on the available sources. Built-in sample prices,
advertisements, community observations, and live retailer
results remain labeled. See the
[product vision and scope](./Price_Pantry_SRD.md#1-product-vision)
for the full requirements baseline.

## User stories

The [SRD](./Price_Pantry_SRD.md#3-user-stories) already contains
all 12 team-authored user stories with acceptance criteria.
These summaries explain the goals behind the app; they are not a
claim that every story is fully implemented.

| Story / main author                                                            | Shopper goal                                                                             |
| ------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------- |
| [US-NO-1 — Noah](./Price_Pantry_SRD.md#us-no-1--nearby-stores)                 | See nearby grocery stores so I know where I can shop.                                    |
| [US-NO-2 — Noah](./Price_Pantry_SRD.md#us-no-2--store-grocery-inventory)       | Browse a store's groceries so I can check whether it has what I need.                    |
| [US-NO-3 — Noah](./Price_Pantry_SRD.md#us-no-3--cheapest-complete-list-store)  | Find the lowest-priced store with my whole list so I can make one stop.                  |
| [US-AN-1 — Andrew](./Price_Pantry_SRD.md#us-an-1--search-history)              | Reuse previous searches so I can quickly find items again.                               |
| [US-AN-2 — Andrew](./Price_Pantry_SRD.md#us-an-2--saved-grocery-lists)         | Save grocery lists so I do not have to enter the same items every trip.                  |
| [US-AN-3 — Andrew](./Price_Pantry_SRD.md#us-an-3--sale-notifications)          | Receive nearby sale alerts for saved items so I can shop when prices are lower.          |
| [US-AD-1 — Adarsh](./Price_Pantry_SRD.md#us-ad-1--lower-cost-alternatives)     | Review cheaper comparable products so I can reduce my grocery bill.                      |
| [US-AD-2 — Adarsh](./Price_Pantry_SRD.md#us-ad-2--loyalty-pricing)             | Include eligible discounts and member prices so totals reflect my savings.               |
| [US-AD-3 — Adarsh](./Price_Pantry_SRD.md#us-ad-3--savings-versus-travel-time)  | Compare savings with extra travel so I can decide whether multiple stops are worthwhile. |
| [US-NA-1 — Namish](./Price_Pantry_SRD.md#us-na-1--dietary-and-allergy-filters) | Filter by dietary needs and allergies, with unknown information clearly identified.      |
| [US-NA-2 — Namish](./Price_Pantry_SRD.md#us-na-2--unit-price-comparison)       | Compare unit prices so I can judge value across package sizes.                           |
| [US-NA-3 — Namish](./Price_Pantry_SRD.md#us-na-3--shared-household-lists)      | Share an updatable household list so we avoid missing items or buying duplicates.        |

Current limits: household sharing/realtime merging is not
implemented, member-price selection does not link loyalty
accounts or redeem coupons, and route plans do not use a live
road-routing service. Background alerts require the local
notification server. See
[implementation scope](./architecture.md#current-implementation-and-requirements).

## Project documentation

Quick links: [app purpose](#what-this-app-is-for),
[user stories](#user-stories), and
[security overview and setup](#security-overview-and-setup).

| Deliverable                   | Documentation                                                                                                     |
| ----------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| Project Vision                | [Product vision and scope](./Price_Pantry_SRD.md#1-product-vision)                                                |
| UI Prototype                  | [Runnable prototype, wireframes, and screen flow](./ui-prototype.md)                                              |
| Architecture Docs             | [System overview and FE/BE/DB diagram](./architecture.md)                                                         |
| FE Framework and libraries    | [Frontend stack](./architecture.md#technology-stack)                                                              |
| Code structure (packages)     | [Package and source layout](./architecture.md#code-structure)                                                     |
| 3rd Party APIs                | [Integrations and data sources](./architecture.md#third-party-apis-and-services)                                  |
| Final SRD Document            | [Final Software Requirements Document](./Price_Pantry_SRD.md)                                                     |
| Development Environment Setup | [Local setup and verification](./development-setup.md)                                                            |
| Coding standards/styles       | [Coding standards](./CONTRIBUTING.md#coding-standards) and [formatter settings](./CONTRIBUTING.md#agreed-options) |
| CONTRIBUTING                  | [Contribution workflow](./CONTRIBUTING.md)                                                                        |
| Class (Data Model) Diagrams   | [Application classes and database relationships](./data-model.md)                                                 |

The SRD defines the requirements baseline. The architecture and
prototype guides describe the current implementation and call
out remaining gaps; requirements are not a claim that every
feature or quality target has been verified.

## Packages

- `packages/react-frontend` — React (Vite) frontend
- `packages/express-backend` — Express backend

See [CONTRIBUTING.md](./CONTRIBUTING.md) for Prettier/ESLint
setup and collaboration workflow.

## Price Pantry frontend

The grocery comparison UI lives in `packages/react-frontend`. It
is a mobile-first React app with a phone-width mobile layout and
wider desktop layouts with top navigation. Prices come from
`packages/react-frontend/src/data/mock.js` unless Supabase env
vars are set. Kroger list recommendations use a separate live
API connection configured on the server.

### Run it locally

From the repository root:

```bash
npm install
npm run dev
```

Open http://localhost:5173

### Dietary filters and free community data

Profile dietary filters apply to catalog browsing, store items,
product search, product details, catalog totals, and Kroger SKU
recommendations. A product must have supporting information for
every selected filter. Known conflicts and unknowns are
excluded; unknown does not mean allergen-free. Evidence includes
supplied dietary tags, explicit product-name claims, and
barcode-matched Open Food Facts labels, ingredient analysis,
allergens, and traces. A short allowlist recognizes plain
produce, not prepared foods. Allergen and trace conflicts
override positive claims. Check the package label, especially
for allergies. Saved items and pinned SKUs remain saved when
excluded, and do not become free items or silently switch to
another SKU. Member-price selection also updates catalog price
cards, not only totals; it does not link a loyalty account or
change Kroger's returned prices.

The app additionally uses these free, read-only sources without
new API keys:

- [OpenStreetMap / Overpass](https://dev.overpass-api.de/overpass-doc/en/preface/commons.html)
  supplies grocery locations beyond Kroger, including
  independent grocers when mapped. Search is capped at 25 miles
  and the nearest 60 locations to keep requests small. Locations
  cache for 30 minutes. If Overpass is unavailable, Open Prices'
  nearby locations provide a fallback, with a notice about the
  narrower coverage.
- [Open Prices](https://prices.openfoodfacts.org/api/docs)
  supplies store-specific community price reports. Mapped store
  pages load up to the latest 50 USD reports with no age cutoff,
  keeping the newest report for each item, with observation
  dates, source links, units, and discount notices. These
  reports never confirm current stock or enter confirmed basket
  totals. Many stores have no reports. Responses cache for 10
  minutes.
- [Open Food Facts](https://openfoodfacts.github.io/documentation/docs/Product-Opener/api/)
  supplies dietary facts by exact barcode when filters are
  active. Facts are requested only for returned products, with
  caching, shared in-flight requests, a per-process budget of 12
  new lookups per minute, and a cooldown after upstream rate
  limiting. Missing or failed facts stay unknown, with a visible
  partial-lookup notice. Facts cache in server memory for 24
  hours and are not saved with shopping lists or written into
  the retailer catalog.

Community datasets retain source attribution and ODbL notices.
See
[Open Food Facts reuse conditions](https://support.openfoodfacts.org/help/en-gb/12-api-data-reuse/94-are-there-conditions-to-use-the-api)
and
[OpenStreetMap copyright](https://www.openstreetmap.org/copyright)
for attribution and share-alike requirements when redistributing
data. They remain distinct from the retailer feed. Set the
optional server-only `OPEN_DATA_USER_AGENT` to an app identifier
with your contact URL/email, such as
`PricePantry/1.0 (your contact URL)`, before public deployment.
Defaults identify the app as PricePantry. Public volunteer
services have rate limits and no uptime guarantee; errors have
retry controls and never substitute illustrative prices.

The authenticated `/api/open-data` endpoint is provided for
local Express and both Vercel root-directory layouts. Requests
use fixed upstream hosts and validated coordinates or OSM
identities. Deploy the new endpoint alongside the frontend. No
database migration is needed. Run `npm run dev:local` for both
APIs locally. Kroger map discovery now returns up to 200
locations; list comparisons check the nearest group first and
then query the other discovered retailer branches incrementally.

### Free weekly-ad collectors

**Stores** and **Home → Nearby stores** include seven verified
physical branches: California Fresh Market in San Luis Obispo
and Pismo Beach, El Rancho Marketplace in Solvang, Spencer's in
Morro Bay, Santa Maria, and Lompoc, and SLO Food Co-op. Their
real coordinates participate in the same map, distance sorting,
and radius filter as other stores. Open a branch to see its
address, hours where supplied, advertised items, and original
flyers. The directory retains publisher location links and
OpenStreetMap coordinate attribution (ODbL); it does not need a
geocoding API at runtime.

The shared directory combines these branches with Kroger, mapped
stores, and the connected catalog. Duplicate physical locations
become one marker. A shared brand and city alone do not remove a
built-in store: its sample prices remain available alongside
other branches, with illustrative locations/prices labeled on
the map, store cards, and detail pages. Only a matching physical
address or known store ID replaces a sample entry and removes
its sample prices, history, and swaps. Old store IDs resolve to
the replacement entry. Saved shopping requests remain available.
Confirm branch participation and purchase conditions on the
original ad; an advertised price does not confirm stock or enter
confirmed shopping-basket totals. Adding an advertised product
to a list saves its name and size as a shopping request, not its
price.

- California Fresh's HTML collector extracts named prices,
  descriptions, package details, sale dates, multi-buy
  quantities, and additional CRV deposits. Responsive duplicates
  are removed. Headings without a product name or unambiguous
  sale dates are omitted.
- The Co-op collector follows the newest specials post to its
  PDF. A narrow parser reads the current two-column Fresh Deals
  produce layout using positioned text. Other layouts remain
  available through the original flyer link.
- Spencer's collector discovers and reads up to four public
  flyer PDFs. Its current flyers are image-only, so the app
  provides the original PDFs rather than guessing product
  prices. The optional local OCR command below produces text for
  review; OCR digits never become product-price records
  automatically.

No retailer key or paid scraping/OCR service is required. The
existing authenticated `/api/open-data` endpoint accepts
`{ "action": "weeklyAds", "storeId": "weekly-california-fresh-slo" }`
and resolves the publisher from the trusted branch directory.
Branches share their publisher's cache; stock remains unknown.
Provider-level requests remain supported with
`{ "action": "weeklyAds", "provider": "california-fresh" }`; the
other provider IDs are `spencers` and `slo-food-coop`. Clients
cannot supply arbitrary upstream URLs. Fixed publisher hosts and
document paths, checked redirects, response-size limits, request
pacing, and worker timeouts bound collection. Non-OCR collection
has a 45-second budget. Successful responses cache in memory for
an hour per server instance; failures and partial downloads have
a five-minute cooldown. Cached sale dates are rechecked at
Pacific midnight. Expired and upcoming prices are excluded, and
missing dates are never inferred from the download time. Refresh
uses this same cache. There is no scheduled crawler or durable
production price database.

To save JSON snapshots locally, run from the repository root:

```bash
npm run scrape:weekly-ads -w express-backend
npm run scrape:weekly-ads -w express-backend -- --provider=california-fresh
npm run scrape:weekly-ads -w express-backend -- --provider=spencers --ocr
```

Snapshots go to the Git-ignored
`packages/express-backend/.local/weekly-ads/` directory. Use
`--output=directory` to choose another destination and `--help`
for options. A failed source leaves its previous file untouched
and the command exits nonzero; check `fetched_at` before reusing
an old snapshot. The app fetches its own current source data and
does not read these local files. The local OCR option renders
PDFs with PDF.js/canvas and uses Tesseract.js; it downloads the
English language model and can take several minutes. Its
`review_text` and confidence values are deliberately separate
from `offers`. OCR does not run in the web endpoint.

Use Node.js 24 LTS (the backend minimum is 22.19). Set
`OPEN_DATA_USER_AGENT` to your app's name and real contact
URL/email before public deployment. The source sites' layouts,
access policies, and reuse terms can change; review them before
redistributing data publicly. Original links and publisher
attribution are retained. Both Vercel configurations include the
PDF worker files; deploy the backend and frontend together. No
database migration is needed. The unit tests exercise parser
ambiguity, dates, caching, URL restrictions, partial failures,
and real PDF text extraction without contacting retailers.

### Shopping-list comparisons across stores

In **Lists**, create a list and use **Add an item to compare
across stores**. General requests such as `2% milk` compare
matching brands; include a size or brand to narrow the request.
Existing catalog list items also participate, with their
requested size. Under **Compare all nearby stores**, each store
has a proposed list, including partial baskets. Expand it to see
a product selector for every list item. Choose the brand and
package size you want, or leave the cheapest comparable match.
Edit the list to remove items or change quantities; check off
purchased items to exclude them. These changes and product
selections recalculate prices and scores immediately. Lists,
per-store SKU choices, comparison units, quantities, checked
items, and price priority save automatically to the signed-in
account in Supabase. New accounts start with no lists. Search
shows built-in catalog products and live Kroger products; either
can be added to an existing or new list. The built-in catalog
includes 21 pictured products assigned to sample stores.
Built-in catalog offers remain illustrative and do not become
live prices merely by being saved.

Comparisons combine current catalog offers, Kroger retailer
searches, the three weekly-ad collectors, and recent community
price reports for all nearby stores available in the app.
Retailer requests start with the nearest group, then check the
other discovered Kroger branches individually. Lists longer than
20 distinct searches are split into bounded requests. Community
reports load in batches of up to four stores through the
authenticated `comparisonReports` action, with at most two
upstream price requests at once. Each source publishes results
progressively; one failed store does not erase other baskets.
Sources without structured prices, including image-only
Spencer's flyers, remain visible with unpriced items and a link
to the store's source details.

Store cards show matched/total items, missing item names and
reasons, stock confirmations, and a full or partial subtotal.
Missing reports mean unknown availability, while explicit
retailer stock failures say **Out of stock**. Advertisements
within their sale dates and community reports less than seven
days old can contribute clearly labeled estimates; they never
become confirmed stock or populate the confirmed catalog route
planner. All stores, including built-in stores, appear in one
comparison list and share the same coverage, price, distance,
and automatic-unit calculations. Sample prices remain labeled as
illustrative rather than verified live prices. Stores with no
comparable prices remain visible below priced baskets. These
proposed store lists are derived from your saved shopping list,
not duplicate saved lists.

Per-pound and per-item prices are compared separately. When
sources offer different pricing units, **Comparison units** lets
you choose a shared basis for each item; the automatic choice
uses the unit priced by the most stores. Unit preferences save
to the existing list document without a new migration. Product
names retain explicit type, percentage, brand, and package-size
constraints. Multi-buy totals include the full bundle needed to
cover the requested quantity, with extra purchased units shown;
unknown CRV deposits are labeled as additional. An unpriced or
incompatible line lowers coverage and never contributes a
zero-cost item to a subtotal.

Apply
[`202611120001_account_saved_lists.sql`](../supabase/migrations/202611120001_account_saved_lists.sql)
after the existing MFA migration before running this version.
The new `account_list_state` table uses Auth UUID ownership,
row-level security, and the enrolled-MFA check. The app waits
for saved lists to load before allowing edits, reports save
failures with retry, and checks revisions so a second device
cannot silently overwrite a newer save. A conflict offers
**Reload saved lists**, which replaces this tab's unsaved edits.
An optional rollback-only
[RLS smoke test](../supabase/tests/account_saved_lists.sql)
checks actual authenticated roles and cross-account isolation in
the SQL Editor after migration. This SQL test requires your
Supabase database; `npm test` exercises persistence, conflicts,
and refreshed-price behavior with mocked data APIs. Wait for
**Lists saved to your account** before closing. Sign-out flushes
pending saves before clearing this tab's account cache.

Saved lists contain shopping intent and product identifiers,
never price snapshots. Opening a list, returning to the app, and
each four-minute interval trigger fresh source requests.
Automatic refresh does not interrupt a source check already in
progress. The existing two-minute server cache still applies. A
saved SKU whose price changes contributes its new price and
quantity to the current basket; an unavailable saved SKU stays
unavailable rather than switching products. Catalog offers
reload on sign-in, on list selection, on focus, and every minute
while open; connected catalog updates also recalculate baskets.
Built-in stores without a live retailer feed retain illustrative
prices. Confirmed retailer price updates come from Kroger or the
connected catalog. Community price reports on mapped store pages
are dated observations, not live Safeway/Vons/etc. inventory
feeds.

The default score uses 70% price and 30% distance. Adjust the
slider to change those priorities. A store that covers the full
list ranks ahead of partial baskets. The score is
`100 × coverage × (priceWeight × priceScore + distanceWeight × distanceScore)`,
rounded to an integer. Coverage counts list lines, price score
is the cheapest comparable basket divided by this store's
comparable basket, and distance score is `1 / (1 + miles)`. For
score comparisons only, missing lines use the highest comparable
price for that line among returned stores; if no store has it,
coverage still penalizes the missing line. The displayed total
contains only the priced lines and is labeled estimated or
partial when needed. Coverage counts priced lines, with
confirmed stock reported separately. Quantities multiply
selected units; different package sizes aren't silently
converted to equivalent quantities.

The existing fuzzy matcher handles spelling differences and
aliases while retaining explicit percentage, type, and size
constraints. Ambiguous typos require a product selection.
Unknown retailer stock, unavailable prices, and retailer results
at least five minutes old do not count toward priced coverage.
Valid advertisements and recent community reports count only as
estimates. An unavailable selected product stays unavailable
until you choose another product or clear the selection. Use
**Refresh prices** to check again immediately; automatic refresh
also runs when you return and every four minutes. Search
failures are shown separately from empty product results; sample
catalog prices never fill gaps in Kroger results.

The server uses
[Kroger's public APIs](https://www.postman.com/kroger/the-kroger-co-s-public-workspace/collection/ki6utqb/kroger-public-apis)
with store-specific product searches. Credentials belong in the
Vercel project's environment variables:

- `KROGER_CLIENT_ID`
- `KROGER_CLIENT_SECRET`

Use your team's existing credentials with `product.compact`
access; don't put them in `VITE_*` variables or commit them. The
API also verifies the signed-in Supabase session, using the
existing `VITE_SUPABASE_URL` and public key settings (or their
server-side `SUPABASE_*` equivalents). Redeploy after setting
environment variables. Both repository-root and
`packages/react-frontend` Vercel entry points are provided; when
using the frontend as Root Directory, enable including source
files outside that directory in Vercel's monorepo settings.
`/api/kroger` is routed before the SPA fallback.

No local credentials are required to build or run tests. To make
live Kroger requests locally, set the two `KROGER_*` variables
in `packages/express-backend/.env.local` and run
`npm run dev:local`. Running only Vite cannot serve this API.
Mocked integration tests cover the full API-to-ranking path;
live verification requires the deployment's real credentials.

Each retailer search checks the nearest five returned Kroger
family stores within 1–100 straight-line miles of the selected
coordinates (the ZIP center when using ZIP entry), for up to 20
distinct item requests. The list comparison then checks
additional discovered branches individually and batches longer
lists. Each search retrieves up to 100 products per search
phrase; limits and partial failures are visible. A two-minute
server cache and bounded concurrency reduce API requests.
Retailer prices and stock can change before checkout.

For the app plus the local background notification server, use
`npm run dev:local` instead. This starts both servers; leave
that terminal open. Use Node.js 24 LTS (minimum 22.19 for the
backend's scraper dependencies and built-in SQLite support).

Create an account with your email and password. Signup signs you
in immediately and offers optional authenticator setup; you can
skip it. Authentication uses Supabase; there are no preset demo
credentials. Then allow location, or enter ZIP `93405`.

Other scripts:

```bash
npm run build
npm run lint
npm test
npm run dev -w express-backend
```

`npm run build` builds the React app. `npm run lint` lints the
frontend and the Express package. Express runs locally; Vercel
serves the production Kroger endpoint as a function.
`GET /health` on port 8000 returns `{ "status": "ok" }`. The
local server also serves the authenticated session and
notification APIs; Vite proxies `/api` to it on port 8000.

### Local sale and price notifications — no Vercel required

During local development, notifications support two delivery
modes in **Profile → Sale notifications**. Both require browser
permission and a signed-in account. An account with 2FA must
finish verification first. Production builds, including Vercel,
offer only **While the app is open**. A saved local background
setting is reset to disabled browser delivery in production;
turn notifications on again to opt in.

**While the app is open** works with `npm run dev` alone. Choose
that mode, turn notifications on, and allow permission. The tab
checks your outstanding list items and saved price targets on
enable, catalog/watch changes, focus, and every minute. Leaving
the tab open is required; browsers can suspend background tabs.
**Send test notification** checks display without waiting for a
matching sale. **Check saved items now** runs a check
immediately.

**Background via local server** keeps checking after the tab
closes. To use it:

1. Keep your existing public Supabase frontend configuration in
   `packages/react-frontend/.env.local`. During local
   development, the backend automatically reads that file's
   public project URL and publishable/anon key. No service-role
   key or notification database migration is needed for this
   local implementation.
2. Run `npm install` once after updating the code, then run
   `npm run dev:local` from the repository root. Open
   **http://localhost:5173** consistently; `127.0.0.1` is a
   different browser origin with separate
   permissions/subscriptions.
3. Sign in and choose your location. In Profile, turn
   notifications off if already enabled, select **Background via
   local server**, then turn them on and grant permission.
4. Select **Send test notification**. This sends a real Web Push
   request from Express through your browser's push provider.
   Check the operating system's notification center; browser/OS
   notification settings and Focus/Do Not Disturb still apply.
5. Select **Check saved items now** to evaluate current watches,
   then close the app tab. Leave the terminal, local backend,
   network, and computer running. Express checks up to 100 saved
   devices per pass, every 60 seconds by default. Alerts can be
   delivered without an open app tab. A fully stopped browser or
   sleeping computer can defer delivery. Keep Vite running too
   so clicking an alert can open its product page.
6. To run a one-off server check manually, use another terminal:

   ```bash
   npm run notifications:check -w express-backend
   ```

This command reads saved watches even with no open app page. It
reports counts of processed devices, sent alerts, and failed
devices. It does not require a cron service or Vercel. You can
also run the two servers separately with `npm run dev` and
`npm run dev -w express-backend`. Restart the backend after
editing backend code when using the combined command.

Background watches contain product IDs for unchecked,
positive-quantity items in existing lists, price targets for the
selected ZIP, selected coordinates, radius, membership
preference, and whether the catalog is demo data. The app syncs
them while open; changes made while the app/server cannot
communicate reach the backend on the next successful sync. The
server does not receive passwords or store access/refresh tokens
with the watch.

The backend generates its VAPID key pair automatically and
stores keys, SQLite watches, claims, and delivery history in
`packages/express-backend/.local/notifications/`. This directory
is ignored by Git. Keep it private and preserve it across
restarts; deleting it loses server subscriptions/history and
rotates keys. If keys change, turn background notifications off
and on again. `npm run notifications:setup -w express-backend`
can create/check the keys in advance without printing them.

Optional settings belong in
`packages/express-backend/.env.local` (see `.env.example`).
Explicit `SUPABASE_URL` and
`SUPABASE_PUBLISHABLE_KEY`/`SUPABASE_ANON_KEY` override the
local frontend fallback; keep them on the same project. Other
settings are `PUSH_DATA_DIR`, `PUSH_CHECK_INTERVAL_SECONDS`
(15–86400), `VAPID_SUBJECT` (a real contact URI before
sharing/deployment), and an optional existing
`VAPID_PUBLIC_KEY`/`VAPID_PRIVATE_KEY` pair. Supply both keys or
neither. The default contact URI is a development placeholder.
Keep the default backend `PORT=8000` unless also updating Vite's
proxy. It binds to `127.0.0.1` by default; do not expose a
development server publicly.

Notification matching requires a confirmed in-stock, positive
price within the selected radius. Member prices respect the
membership setting. Prices seven days old or older, future
observations, and expired/future/invalid sale periods are
excluded. Date-only sale end dates include the entire UTC day.
Price targets notify strictly below the saved amount. Matching
sales and targets for the same offer produce one alert. Backend
live catalog reads are bounded to 5,000 rows per table per
check.

The built-in sample catalog uses its fixed demo clock. Alerts
from those rows say **Demo**. On-demand Kroger recommendations
do not populate this notification feed. Real alerts require an
updating prototype `prices` catalog containing sale/stock
metadata. The newer `price_results` schema does not supply that
metadata and is not treated as a sale feed. New real offers are
detected when your existing data source updates the catalog.

Recent delivered offers appear in Profile. Clearing history does
not resend them. Browser mode deduplicates per account on this
browser; background mode uses durable SQLite delivery records
and atomic claims, including across process restarts. Transient
failures retry; expired push endpoints are deleted. As with most
push systems, a crash between sending and recording success can
cause a retry; stable notification tags reduce duplicate
displays. Newly matching alerts are limited to 20 per device per
pass; later passes continue with unsent matches.

Every click on **Send test notification** has a fresh ID, so it
can produce a new alert instead of silently replacing an older
test in the notification center. If the app reports a test was
submitted but no popup appears, check the notification center,
the browser's notification permission for the exact current
origin, and your operating system's notification/banner and Do
Not Disturb settings. The browser/provider accepting a request
does not confirm that the operating system displayed a banner.

Turning notifications off removes this device's background watch
and unsubscribes it. Signing out also attempts that cleanup;
local unsubscribe is attempted even if the backend is down, and
an unavailable notification service does not prevent Auth
sign-out. Global sign-out also requests deletion of all server
watches for the account when the backend is reachable. If
browser/provider cleanup fails while offline, block that site's
notification permission to stop device delivery immediately.
Other devices' already displayed notifications are not recalled.

Notification permission and delivery are browser/platform
features. Use a supported desktop browser on **localhost** or
HTTPS. On iPhone/iPad, use an installed Home Screen app on an
HTTPS origin; a phone's `localhost` refers to the phone, and a
computer's plain HTTP LAN address is not a secure origin. A
manifest is supplied, but the app does not cache pages for
offline use. See
[Web Push](https://developer.mozilla.org/en-US/docs/Web/API/Push_API)
and
[notification display](https://developer.mozilla.org/en-US/docs/Web/API/ServiceWorkerRegistration/showNotification).

For future hosting, use a persistent Node server or adapt the
store/scheduler to a hosted database and job runner. SQLite in
an ephemeral function filesystem is not a durable production
store. Vercel is not involved in the local notification flow.

### Security overview and setup

Price Pantry protects account access, private lists, API calls,
browser sessions, and server credentials through several layers.
The table below describes controls present in the repository and
the configuration needed to activate them. Hosted Auth settings
and database migrations must be applied separately; deploying
the frontend does not configure Supabase.

| Security area                    | Existing control                                                                                                       | Setup / verification                                                                                                                                                             |
| -------------------------------- | ---------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Account authentication           | Supabase email/password Auth and optional Google OAuth                                                                 | Enable providers, confirmation email/SMTP, and exact callback URLs in [account authentication](#account-authentication)                                                          |
| Password protection              | Supabase-managed password hashes; app signup validation requires 15 characters and at most 72 UTF-8 bytes              | Configure the hosted password policy in [step 1](#1-configure-the-correct-supabase-project); see [password and session details](#password-hashing-browser-security-and-recovery) |
| Email ownership                  | Signup requires email confirmation before a password session                                                           | Enable Confirm email and test signup, resend, and confirmation                                                                                                                   |
| Two-factor authentication        | Optional TOTP enrollment; enrolled accounts require an `aal2` session in the UI, APIs, and protected database policies | Enable TOTP in [step 1](#1-configure-the-correct-supabase-project), then enroll and verify an account in [step 4](#4-deploy-and-enable-2fa-for-an-account)                       |
| API authentication               | Exact Bearer token verified with Supabase before reading identity/MFA claims; failures deny access                     | Set matching public Auth configuration on FE/BE; run [API verification](#5-verify-api-and-database-enforcement)                                                                  |
| Private-data authorization       | Saved-list RLS uses the Auth UUID and enrolled-MFA policy; notification queries use the verified caller ID             | Apply both security/list migrations in [step 3](#3-apply-the-database-enforcement-migration) and test two accounts                                                               |
| Sessions and sign-out            | SDK refreshes sessions; account/tab caches clear on sign-out; protected responses use `no-store`                       | Review token lifetime and the [session/recovery limits](#password-hashing-browser-security-and-recovery)                                                                         |
| Transport and browser protection | Production CSP, HTTPS/HSTS, anti-framing, MIME and referrer controls, restricted browser permissions                   | Deploy both Vercel configs consistently and verify headers; see [browser security](#password-hashing-browser-security-and-recovery)                                              |
| Secrets and external requests    | Server-only retailer/VAPID secrets; validated inputs, trusted upstream hosts, timeouts and bounded requests            | Follow [server and API setup](#server-credentials-and-api-request-protection)                                                                                                    |
| Notification privacy and storage | Browser permission, account-scoped subscriptions, validated HTTPS push endpoints, local persistent store               | Review [local notification security](#local-notification-security-and-storage)                                                                                                   |
| Abuse and dependency controls    | Hosted Auth rate limits; source-specific request budgets and caches                                                    | Keep Auth limits enabled; review [security limits and maintenance](#security-limits-and-maintenance)                                                                             |

#### Account authentication

Set `VITE_SUPABASE_URL` and either
`VITE_SUPABASE_PUBLISHABLE_KEY` or `VITE_SUPABASE_ANON_KEY` in
`packages/react-frontend/.env.local`. Restart Vite after
changing these values. Email/password sign-in and signup use
Supabase Auth. Signup stores the name as user metadata and sends
an email confirmation link without signing the user in. The app
shows **Check your email** and offers to resend the link.
Unconfirmed accounts cannot sign in. Sign-in also offers a
resend control for missing or expired links; enter the account
email before requesting one. Confirmation returns to `/sign-in`,
where the SDK exchanges the callback code for a session. New
accounts then open `/account-security`, where users can enable
optional authenticator-app codes or choose **Skip for now**. If
the link is opened in another browser without the original PKCE
verifier, confirm the email and sign in with the password.
Authenticator codes protect sign-in separately from email
verification. Google signup continues through its existing OAuth
flow. Sessions persist across reloads; sign-out clears the
current browser session.

In Supabase **Authentication > Sign In / Providers > Email**,
keep email/password login enabled and turn **Confirm email**
**on**, then save. This hosted setting is required; deploying
the code does not change it. The app checks Auth settings before
password signup and stops if confirmation is disabled or the
setting cannot be verified. Configure custom SMTP for public
signups: Supabase's default email sender only permits addresses
on the project's team. Existing accounts that were previously
auto-confirmed remain confirmed; enabling this setting does not
retroactively verify their ownership. See
[Supabase signup configuration](https://supabase.com/docs/reference/javascript/auth-signup)
and
[SMTP setup](https://supabase.com/docs/guides/auth/auth-smtp).

For Google login, enable Google in Supabase Authentication's
provider settings and enter a Google OAuth web client ID and
secret. In Google Cloud, authorize the callback URL shown by
Supabase: `https://<project-ref>.supabase.co/auth/v1/callback`.
Under Supabase Authentication URL Configuration, allow
`http://localhost:5173/sign-in` for development and the deployed
`/sign-in` callback URL for production. Google returns to
`/sign-in`, which restores the requested app page. See
[Google provider setup](https://supabase.com/docs/guides/auth/social-login/auth-google)
and
[redirect configuration](https://supabase.com/docs/guides/auth/redirect-urls).

Catalog data still uses the prototype data layer. Account-owned
saved lists use the separate `account_list_state` table; neither
feature migrates the public catalog to the live-lookup model.

#### Authentication and authorization flows

React sends account credentials directly to Supabase Auth.
Supabase issues the access and refresh tokens used by its SDK
and the app's authenticated API clients. Express `requireAuth()`
verifies the caller and enrolled-MFA status; database RLS and
resource-specific ownership checks decide which data the caller
may access. The React route gate keeps private screens locked
until session checks and saved-list loading complete.

The diagrams below describe the current implementation. React
file paths are relative to `packages/react-frontend/src`, and
Express paths to `packages/express-backend`. GitHub renders
these editable Mermaid diagrams directly in this guide. Update
them when authentication or storage changes.

##### Sign-up: create persistent credentials

```mermaid
sequenceDiagram
    actor Shopper
    participant FE as React SignUp / useAuthSession
    participant SDK as Supabase browser SDK
    participant Auth as Supabase Auth backend
    participant DB as Supabase Auth database

    Shopper->>FE: Submit name, email, password
    FE->>FE: Validate name, email, password length / byte limit
    FE->>Auth: Read public Auth settings
    Auth-->>FE: mailer_autoconfirm must be false
    Note over FE,Auth: If confirmation is disabled or settings cannot be read, stop before signup
    FE->>SDK: auth.signUp(email, password, name metadata, emailRedirectTo)
    SDK->>Auth: POST /auth/v1/signup (credentials in HTTPS JSON body)
    Auth->>Auth: Enforce configured password policy and signup limits
    Auth->>DB: Check whether account already exists
    DB-->>Auth: Account lookup result
    alt Signup rejected (invalid input, account conflict, or rate limit)
        Auth-->>SDK: Auth error (existing-account details may be concealed)
        SDK-->>FE: error
        FE-->>Shopper: Show error; remain on signup
    else New account accepted
        Auth->>Auth: Hash password with bcrypt and a random salt
        Auth->>DB: Store account with password hash and name metadata
        DB-->>Auth: Account persisted (hash stays server-side)
        Auth->>Shopper: Send signup confirmation link
        Auth-->>SDK: User with no session
        SDK-->>FE: Show Check your email and resend control
        Shopper->>Auth: Open confirmation link
        Auth->>DB: Confirm email ownership
        Auth-->>SDK: Redirect to /sign-in with callback code
        SDK->>Auth: Exchange code with original PKCE verifier
        Auth-->>SDK: Signed access JWT and refresh token
        SDK->>SDK: Persist session and emit Auth event
        SDK-->>FE: Validate session before opening protected views
        FE-->>Shopper: Offer optional authenticator setup or skip
        Shopper->>FE: Complete setup or skip; continue to requested page / location
    end
    Note over FE,DB: Password input is cleared after the attempt; app storage never contains passwords or hashes
```

Supabase owns credential persistence and hashing; `public.users`
is a separate application table and has no password column. See
[password storage](https://supabase.com/docs/guides/auth/password-security)
and
[signup behavior](https://supabase.com/docs/reference/javascript/auth-signup).

##### Sign-in: verify password and finish enrolled 2FA

```mermaid
sequenceDiagram
    actor Shopper
    participant FE as React SignIn / useAuthSession
    participant SDK as Supabase browser SDK
    participant Auth as Supabase Auth backend
    participant DB as Supabase Auth database

    Shopper->>FE: Submit email and password
    FE->>SDK: auth.signInWithPassword(email, password)
    SDK->>Auth: POST /auth/v1/token?grant_type=password (HTTPS JSON body)
    Auth->>DB: Look up account and stored bcrypt hash
    DB-->>Auth: Account, hash, confirmation status
    Auth->>Auth: Compare password against hash
    alt Incorrect credentials or unconfirmed email
        Auth-->>SDK: Authentication error
        SDK-->>FE: error
        FE-->>Shopper: Display sign-in error
    else Credentials accepted
        Auth-->>SDK: User, signed access JWT, refresh token
        SDK->>SDK: Persist session; schedule automatic refresh
        SDK-->>FE: Auth state change
        FE->>Auth: getUser(exact access token)
        Auth->>DB: Read current user and enrolled factors
        DB-->>Auth: User and factor status
        Auth-->>FE: Verified identity and current factors
        FE->>SDK: Read token assurance level
        alt Verified factor exists and token is not aal2
            FE-->>Shopper: Keep app locked; request authenticator code
            Shopper->>FE: Enter six-digit TOTP code
            FE->>Auth: mfa.challengeAndVerify(factorId, code)
            Auth->>DB: Read factor and verify challenge
            DB-->>Auth: Verification result
            alt Code accepted
                Auth-->>SDK: Updated session with aal2 access JWT
                SDK->>SDK: Persist updated session
                FE->>FE: Recheck identity and assurance; unlock app
            else Code incorrect or expired
                Auth-->>FE: Verification error
                FE-->>Shopper: Show error; remain locked
            end
        else No verified factor or session already at aal2
            FE->>FE: Set verified app user; open destination / location setup
        end
    end
    Note over FE,DB: Reloads and Google sign-in use the same identity / MFA gate; failed checks keep private views locked
```

##### Protected request: authenticate and enforce row ownership

This example is the existing background-notification history
request. It requires `npm run dev:local` and an enrolled browser
push subscription. `/api/session` uses the same Auth guard and
returns only the caller's ID, email, and assurance level.

```mermaid
sequenceDiagram
    actor Shopper
    participant FE as React / pushNotifications.js
    participant SDK as Supabase browser SDK
    participant API as Express requireAuth / notificationService
    participant Auth as Supabase Auth backend
    participant AuthDB as Supabase Auth database
    participant DB as Local SQLite notification database

    Shopper->>FE: Open background notification history
    FE->>SDK: auth.getSession()
    SDK-->>FE: Current access token (refresh when needed)
    FE->>API: POST /api/notifications, Bearer token, endpoint and action=status
    alt Missing or malformed Bearer header
        API-->>FE: 401 Sign in to continue
    else Bearer token supplied
        API->>Auth: GET /auth/v1/user with exact Bearer token and public API key
        Auth->>Auth: Validate token signature and expiry
        opt Valid token
            Auth->>AuthDB: Read user and current MFA factors
            AuthDB-->>Auth: User and factors
        end
        Auth-->>API: Verified user, invalid-token error, or service failure
        alt Invalid / expired / forged token or subject mismatch
            API-->>FE: 401 Invalid or expired session
        else Auth service unavailable
            API-->>FE: 503 Authentication unavailable
        else Enrolled factor exists but JWT is not aal2
            API-->>FE: 403 Complete two-factor authentication
        else Authentication and MFA checks pass
            API->>API: Set req.user from verified identity
            API->>DB: SELECT subscription WHERE user_id=req.user.id AND endpoint=?
            DB-->>API: Caller's subscription or no matching row
            alt Subscription belongs to caller
                API->>DB: Read delivery history for that subscription
                DB-->>API: History rows
                API-->>FE: 200 JSON history and checkedAt
                FE-->>Shopper: Show history
            else Subscription absent or belongs to another account
                API-->>FE: 404 No accessible subscription
            end
        end
    end
    Note over FE,API: Non-success responses become visible errors; protected data is not replaced by demo data
    Note over API,DB: Caller-supplied user IDs never authorize queries; responses use Cache-Control: no-store
```

For notification creation/update, Express also derives ownership
from `req.user.id`; claiming another account's existing endpoint
returns **409**. Deleting one endpoint or all subscriptions is
likewise scoped to the verified account.

Direct Supabase Data API calls are separately enforced by
database row-level security (RLS), even if someone bypasses the
React views. The existing
[security migration](../supabase/migrations/202610290002_mfa_access.sql)
must be applied to the connected Supabase project using the
[setup steps below](#3-apply-the-database-enforcement-migration).
It restricts enrolled accounts to MFA-verified sessions and
denies browser access to legacy list tables until real
owner/member policies exist. Removing frontend list reads does
not replace this database protection. See
[Supabase RLS](https://supabase.com/docs/guides/database/postgres/row-level-security).

Shopping lists use the account-owned `account_list_state` table;
the public catalog loader never queries private lists. Lists,
location, and searches load only after authentication passes.
Per-account tab caches clear on sign-out; saved Supabase lists
remain available for the next session. Public catalog failures
can retain sample rows; private list failures show errors and
offer retry.

Validate security behavior with `npm test`, `npm run lint`, and
`npm run build`, then use test accounts to check email-confirmed
signup, incorrect passwords, sign-in/reload, optional 2FA, and
sign-out. The
[API and database verification checklist](#5-verify-api-and-database-enforcement)
covers unauthorized requests and isolation between accounts.
Automated tests use stubbed Auth responses and local storage /
SQLite; they do not confirm settings or policies in a hosted
Supabase project.

#### Security setup

Configure the Auth providers and password/email policies, public
environment settings, and database ownership policies in the
following steps. Then complete the server-credential, browser,
and notification setup described below and verify the result
with separate test accounts.

The application supports optional authenticator-app (TOTP) 2FA.
Once an account enables it, both password and Google sign-in
must pass the authenticator step before the app exposes that
account's data. No SMS subscription or additional 2FA service is
needed. The code in this repository does not change your hosted
Supabase settings automatically.

##### 1. Configure the correct Supabase project

1. Open the Supabase project used by this application's existing
   email/password accounts. Do not create a second project just
   for 2FA.
2. In **Authentication → Multi-Factor Authentication**, enable
   both **TOTP enrollment** and **TOTP verification**. Keep both
   enabled after rollout; disabling verification locks enrolled
   users out. The dashboard labels can change; look for the
   authenticator/TOTP enrollment and verification switches. See
   [Supabase MFA setup](https://supabase.com/docs/guides/auth/auth-mfa).
3. In **Authentication → Sign In / Providers → Email**, keep
   email/password login enabled and **Confirm email on**. Set
   the minimum password length to **15**, matching this app's
   signup rule. Enable leaked-password protection if your plan
   offers it. Password policy must be configured in Supabase as
   well: browser validation can be bypassed. Existing passwords
   can still be used to sign in; this app does not force a
   password reset. Configure SMTP for public signup confirmation
   emails as described in the authentication section above.
4. Under **Authentication → URL Configuration**, set the Site
   URL to your HTTPS production origin. Add the exact production
   callback `https://YOUR-SITE/sign-in` and development callback
   `http://localhost:5173/sign-in`. Allow preview callbacks only
   for previews you control. Avoid a broad wildcard covering
   other people's sites.
5. If using Google, keep its provider enabled and configure its
   client ID/secret in Supabase, with the Supabase OAuth
   callback registered in Google Cloud as described above.
   Google login returns to the same app-level 2FA screen.
6. Review **Authentication → Rate Limits** for password/token,
   signup/email, and verification requests. Keep Supabase's
   abuse limits enabled. These checks run at the Auth service; a
   disabled button in the browser is not a rate limiter. See
   [Supabase rate limits](https://supabase.com/docs/guides/auth/rate-limits).

##### 2. Set public frontend credentials

Copy `packages/react-frontend/.env.example` to
`packages/react-frontend/.env.local` and replace its values:

```dotenv
VITE_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_YOUR_PUBLIC_KEY
```

A legacy anon JWT can instead be supplied as
`VITE_SUPABASE_ANON_KEY`. Use the same public credentials in
your deployment environment, then rebuild/redeploy: Vite embeds
them at build time. Restart Vite after local changes. The build
rejects secret/service-role keys in either supported key
variable and rejects insecure remote HTTP Auth URLs. Local
Supabase HTTP on localhost is allowed during development. Serve
the deployed app over HTTPS; login is unavailable in an insecure
browser context.

Every `VITE_` value is public frontend configuration. Never put
service-role keys, database credentials, OAuth secrets,
passwords, password hashes, or TOTP setup secrets there. If a
private key has already been deployed or committed, rotate it in
Supabase and replace/rebuild affected deployments; removing it
from the current file does not revoke an exposed key.

##### 3. Apply the database enforcement migration

1. Back up your database or test on a development project first.
2. Open **SQL Editor → New query** in the same Supabase project.
3. Paste and run the entire contents of
   [202610290002_mfa_access.sql](../supabase/migrations/202610290002_mfa_access.sql).
   If using Supabase CLI migrations, apply this migration
   through your normal migration workflow instead. Then apply
   [202611120001_account_saved_lists.sql](../supabase/migrations/202611120001_account_saved_lists.sql)
   to create the account-owned list table with its ownership and
   restrictive MFA policies. The first migration alone does not
   create the current saved-list table.
4. This migration is independent of the catalog and push
   features. It works with the current lookup schema, an older
   prototype schema, or an Auth-only project. Missing
   application tables are skipped. It can be run again safely,
   including after adding a protected table listed in the
   migration.
5. Confirm installation in SQL Editor:

   ```sql
   select to_regprocedure('public.mfa_access_allowed()');

   select tablename, policyname, permissive, roles
   from pg_policies
   where schemaname = 'public'
     and policyname in (
       'Require enrolled MFA',
       'Require list ownership implementation'
     )
   order by tablename, policyname;
   ```

   The function must exist. Existing protected tables must show
   `Require enrolled MFA` as **RESTRICTIVE**. This restriction
   blocks anonymous callers and password-only sessions when the
   account has a verified factor; an unfinished setup does not
   lock the user out. It grants no new data access. Stores,
   products, and public price catalog reads remain available.

The prototype `shopping_lists` and `shopping_list_items` tables
lack enforceable ownership. The migration closes both tables to
browser clients even after 2FA; existing prototype rows are
preserved. Account list sync instead uses the new
`account_list_state` table, owned by an `auth.users` UUID with
an independent ownership policy and the same restrictive MFA
check. The legacy deny policy stays in place. A person's display
name or a `shared_with` label is not proof of ownership.

The live-lookup users/searches/jobs/results tables stay closed
unless a separate permission policy grants access. Service-role
workers bypass RLS; every user-facing worker/API must validate
the caller, require enrolled MFA, and check row ownership.

##### 4. Deploy and enable 2FA for an account

1. Run `npm test`, `npm run lint`, and `npm run build`.
2. Deploy the frontend with this repository's `vercel.json` (or
   the frontend folder's config if deploying that folder). Both
   contain the security response headers. The current Vercel
   deployment serves the static frontend plus the `/api/kroger`
   and `/api/open-data` functions. It does not deploy the local
   Express notification worker or its SQLite database.
3. Sign in, choose a location if prompted, then open **Profile →
   Two-factor authentication → Set up two-factor
   authentication**.
4. Scan the QR code in an authenticator app. If scanning is not
   possible, expand **Can't scan the code?** and enter its setup
   key in the authenticator. Treat the QR/setup key like a
   password: anyone with it can generate the same codes.
5. Securely back up your authenticator, enter its current
   six-digit code, and select **Enable two-factor
   authentication**. The setting reports **On** only after
   successful verification. The app keeps setup secrets in
   memory only while setting up; it does not persist them in app
   storage or logs.
6. Optionally choose **Add another authenticator** for a
   separate backup device. Cancel removes the unfinished factor.
   Reloaded or abandoned unfinished factors are cleaned up the
   next time setup starts; verified authenticators are
   preserved.
7. Sign out and sign back in. Enter the authenticator code to
   finish signing in. A reload or direct URL to a protected app
   page must still require verification. Returning from the
   authenticator app must preserve an unfinished QR setup.
8. To remove an authenticator, choose **Remove** and confirm its
   current code. Removing the last authenticator disables 2FA.

The login code screen includes a help QR above the code field,
plus an **Open authenticator help** link for users on the same
phone. Both open Google's public authenticator guide. Scan this
help QR with the phone's camera. It contains only the public
guide URL; the account's private setup QR is shown only during
enrollment. Login codes still come from the authenticator that
was already enrolled for the account.

##### 5. Verify API and database enforcement

For the optional local Express server, copy
`packages/express-backend/.env.example` to `.env.local` in that
same folder. Fill `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY`
(or `SUPABASE_ANON_KEY`) using the same project. Run
`npm run dev -w express-backend`.

`GET http://localhost:8000/health` stays public.
`GET http://localhost:8000/api/session` requires
`Authorization: Bearer YOUR_ACCESS_TOKEN`. It validates that
exact token with Supabase Auth before interpreting its MFA
claim. Missing/expired/forged tokens receive **401**;
password-only tokens for enrolled accounts receive **403**;
verified sessions receive **200**; unavailable Auth fails closed
with **503**. Responses are not cached. The endpoint returns
only the caller's ID, email, and assurance level. Do not paste
real tokens into source files, screenshots, issue trackers, or
logs. Future Express private routes should use `requireAuth()`
from `src/auth.js` and add their own resource ownership checks.

Before production rollout, use a test account and verify:

| Check                                          | Expected result                                                                                            |
| ---------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| Password sign-in without enrolled 2FA          | Normal access                                                                                              |
| Incorrect/expired setup or login code          | Rejected; app stays locked during login                                                                    |
| Password sign-in with enrolled 2FA             | Code required; correct code restores destination                                                           |
| Google sign-in with enrolled 2FA               | Same app-level code requirement                                                                            |
| Reload/direct protected URL before code        | Still locked                                                                                               |
| Auth/factor lookup unavailable                 | No protected app access; retry/sign-out shown                                                              |
| API called with enrolled user's `aal1` token   | HTTP 403                                                                                                   |
| API called with verified `aal2` token          | HTTP 200                                                                                                   |
| Public catalog as signed-out user              | Catalog remains readable                                                                                   |
| Prototype list tables through browser Data API | No rows accessible, including after 2FA                                                                    |
| Account list state through browser Data API    | Only the verified owner can read/write; another account and unenrolled assurance for enrolled users cannot |
| Account A signs out, Account B signs in        | A's local lists/location/searches do not appear                                                            |

To check the policy helper itself, replace `TEST_USER_UUID` with
the Auth ID of your enrolled test account and run this SQL. Do
not use a user's email as the ID:

```sql
begin;
select set_config('request.jwt.claims',
  '{"sub":"TEST_USER_UUID","role":"authenticated","aal":"aal1"}', true);
select public.mfa_access_allowed(); -- false with a verified factor
select set_config('request.jwt.claims',
  '{"sub":"TEST_USER_UUID","role":"authenticated","aal":"aal2"}', true);
select public.mfa_access_allowed(); -- true (ownership policies still apply)
rollback;
```

The SQL Editor normally runs as an administrator and bypasses
table RLS, so helper results are not proof of table access
control. Also test the Data API with the public key and a real
test user's token. Never test enforcement with a service-role
key.

#### Server credentials and API request protection

1. Copy `packages/express-backend/.env.example` to `.env.local`
   in that package. Configure `SUPABASE_URL` and a public
   `SUPABASE_PUBLISHABLE_KEY` (or `SUPABASE_ANON_KEY`) for the
   same project as the frontend. Local development may instead
   read the frontend's public Auth settings when server values
   are omitted. Keep `HOST=127.0.0.1` for local use.
2. Add `KROGER_CLIENT_ID` and `KROGER_CLIENT_SECRET` only to the
   backend environment or Vercel project environment. Neither
   belongs in `VITE_*`. Configure `OPEN_DATA_USER_AGENT` with
   the app identifier and contact information for data sources.
3. Keep `.env.local`, local databases, and private VAPID keys
   out of Git. If a secret is exposed, rotate it at its provider
   and update/redeploy the affected service. The public Supabase
   key identifies the project; RLS and verified user sessions
   authorize private data access.
4. Preserve the existing adapter validation when adding API
   actions. Express accepts JSON bodies up to 16 KiB and returns
   generic parse/server errors. Source adapters validate action
   parameters, coordinates, query counts, IDs, and radii rather
   than treating a request as a trusted upstream URL.
5. Keep upstream URL restrictions, redirect checks, timeouts,
   response-size limits where implemented, concurrency bounds,
   and source-specific request budgets. Weekly-ad collection
   checks publisher hosts and document paths on redirects;
   notification subscriptions allow only supported HTTPS push
   hosts and validate subscription keys. These checks reduce
   server-side request forgery and resource-exhaustion risks.

See [`auth.js`](../packages/express-backend/src/auth.js),
[`app.js`](../packages/express-backend/src/app.js),
[`kroger.js`](../packages/express-backend/src/kroger.js),
[`openData.js`](../packages/express-backend/src/openData.js),
[`weeklyAds.js`](../packages/express-backend/src/weeklyAds.js),
and
[push validation](../packages/express-backend/src/notifications/validation.js)
for the implemented checks. Bearer tokens must be verified
before their decoded claims can authorize a request. All new
private routes also need resource-specific ownership checks.

#### Local notification security and storage

Background notifications require an authenticated account and
explicit browser permission. Subscription creation, status,
history, and deletion use the verified account ID; a caller
cannot authorize access by submitting another user's ID. SQLite
queries use bound parameters. Push endpoint validation restricts
outgoing delivery to supported browser push services.

Run `npm run dev:local` to start the worker. It generates a
VAPID pair and stores it with SQLite under the Git-ignored
`packages/express-backend/.local/notifications/` directory.
Alternatively set both `VAPID_PUBLIC_KEY` and
`VAPID_PRIVATE_KEY` on the server; setting only one fails. Set
`VAPID_SUBJECT` to your contact address. The public VAPID key is
sent to the browser; the private key stays on the server.

Use `PUSH_DATA_DIR` to choose a private persistent directory
when needed, restrict its access to the server account, and
protect backups. The app does not encrypt its local SQLite or
VAPID files; a Git ignore rule is not filesystem access control.
Browser session/tab storage is also not encrypted by the app.
Any required storage encryption must be configured at the host
or managed-service level and verified separately. Deployment to
Vercel alone does not create the local worker or its store.

See
[notification setup](#local-sale-and-price-notifications--no-vercel-required)
for permission, opt-out, and delivery testing.

#### Password hashing, browser security, and recovery

Manual email/password login uses Supabase Auth, which stores
salted **bcrypt password hashes**, not plaintext passwords. This
already protects existing accounts; there is no password column
to add to `public.users`. Passwords travel directly to Supabase
over HTTPS. The app does not store or log passwords, and clears
password inputs after an authentication attempt. It does not
create an extra client-side hash, which would become a reusable
login credential. See
[Supabase password storage](https://supabase.com/docs/guides/auth/password-security).

New signup passwords require at least 15 characters and at most
72 UTF-8 bytes to respect bcrypt's input limit. Multibyte
characters may take more than one byte. The stricter signup rule
does not reject existing shorter passwords at sign-in. See
[bcrypt's byte limit](https://github.com/kelektiv/node.bcrypt.js#security-issues-and-concerns).

Vercel responses enforce a Content Security Policy, HTTPS/HSTS,
anti-framing, MIME sniffing prevention, the
`strict-origin-when-cross-origin` referrer policy, and disabled
camera/microphone permissions. Cross-origin HTTPS requests send
only the site origin, keeping page paths and query strings
private while allowing OpenStreetMap to identify map requests as
required by its
[tile usage policy](https://operations.osmfoundation.org/policies/tiles/).
The map tile layer also sets this referrer policy explicitly.
Inline styles remain allowed for React/Leaflet positioning;
inline scripts and eval are blocked. The policy allows the
standard Supabase project domains, ZIP lookup, and OpenStreetMap
tiles. If using a custom Supabase domain, add its exact
HTTPS/WSS origins to `connect-src` and its storage image origin
to `img-src` in **both** Vercel configs before deploying. Add
only required origins, then check the browser console for CSP
violations. The development Vite server does not apply this
production CSP.

Supabase session tokens persist through its SDK storage. App
location/search caches are separate per account and per tab.
Lists also have a durable account-owned Supabase copy. These
data are not loaded until authentication including 2FA passes.
Sign-out clears the current tab cache while preserving saved
account lists. Old unscoped demo caches are no longer read.
Browser storage is not encrypted and this SPA does not claim
HttpOnly-cookie protection; avoid shared browser profiles for
sensitive data. **Sign out all devices** revokes refresh
sessions. Previously issued access JWTs may remain valid until
expiry; it is not instant revocation of every token. Review the
project's token lifetime and session settings in
[Supabase sessions](https://supabase.com/docs/guides/auth/sessions).

This app does not issue recovery codes. If all authenticators
are lost, a trusted project administrator must verify the
person's identity independently, find their Auth user ID, list
their MFA factors with the admin API, and delete only the
confirmed lost factors. Use Supabase's server-side
`auth.admin.mfa.listFactors({ userId })` and
`auth.admin.mfa.deleteFactor({ userId, id })` from a trusted
admin environment; never add a public reset endpoint or ship an
admin key to the browser. Deleting a verified factor signs out
active sessions. Then have the person sign in and enroll a new
authenticator. See
[admin factor removal](https://supabase.com/docs/reference/javascript/auth-admin-deletefactor).
Password reset or Google login does not skip an existing factor.

#### Security limits and maintenance

The controls above describe the current implementation. The
SRD's encryption, privacy, and other quality requirements still
need deployment-specific acceptance evidence. In particular:

- Auth rate limits are configured in Supabase. API caches,
  source budgets, and concurrency bounds do not provide a
  general per-user or per-IP abuse limiter for every route.
  Review hosting request limits before exposing the local
  backend publicly.
- Local browser storage does not provide HttpOnly-cookie
  isolation. CSP reduces script-injection opportunities but does
  not make a compromised browser session safe.
- MFA recovery is administrator-assisted; the app does not issue
  backup recovery codes. Household list-sharing permissions are
  not implemented, so private lists stay account-owned.
- Review dependency/security updates, the lockfile, and
  `npm audit` results as part of maintenance. After changes,
  rerun the tests/build and the account-isolation checks above.
  Automated tests do not verify hosted Auth settings, deployed
  response headers, database policies, or storage encryption.

### Store map and location

The Stores screen uses Leaflet with OpenStreetMap street tiles.
Drag or use the directional buttons/arrow keys to pan; use the
zoom buttons, mouse wheel, or pinch gesture to zoom. The center
button returns to the selected location, and Show stores fits
the nearby markers. No map API key is required.

Allow location saves the browser's actual GPS coordinates. ZIP
entry uses [Zippopotam.us](https://www.zippopotam.us/) to
resolve a US ZIP code to an approximate area center. Failed
lookups and denied GPS requests do not substitute a demo
location.

The store map and list automatically request nearby Kroger
family stores through the authenticated `/api/kroger` endpoint
using the selected coordinates and radius. This location-only
request uses `queries: []`, so no shopping list or product
search is required. It shows up to the nearest 200 Kroger family
stores and requires `KROGER_CLIENT_ID` and
`KROGER_CLIENT_SECRET` on the server. Loading, API failures with
retry, and no nearby Kroger locations are shown explicitly.
Selecting any store name locates its marker on the map; the card
and popup offer a separate link to store items. Kroger store
pages support live item search.

The map also filters catalog stores by the selected radius and
calculates straight-line distances. Built-in store pins remain
illustrative data in San Luis Obispo. Radius checks throughout
the catalog now calculate distances from the selected location,
instead of using the illustrative saved distance values.
OpenStreetMap also supplies additional grocery locations through
Overpass, with Open Prices location fallback during outages.
Those stores show community price reports when available. Source
attribution remains visible. Tiles require an internet
connection and follow the
[OpenStreetMap tile usage policy](https://operations.osmfoundation.org/policies/tiles/).

### Mock data and Supabase

`packages/react-frontend/src/data/mock.js` holds the demo rows.
The collections match the tables we expect later:
`store_chains`, `stores`, `products`, `prices`,
`shopping_lists`, and `shopping_list_items`. `price_history`
feeds the 30 day chart.

`src/data/api.js` reads only public catalog tables when both of
these are set. Shopping lists use a separate authenticated
account repository and are never fetched by the catalog loader:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY` (or `VITE_SUPABASE_ANON_KEY`)

If they are missing, or a query fails, the screen keeps the mock
rows. To connect a Supabase project locally:

1. Use the Supabase project configured for this app's Auth
   accounts and open its SQL Editor.
2. For a fresh database, run
   [`supabase/schema.sql`](../supabase/schema.sql). It creates
   the newer live-lookup schema, which is different from the
   prototype catalog. For an existing prototype, use
   [`202610280001_live_lookup_schema.sql`](../supabase/migrations/202610280001_live_lookup_schema.sql)
   instead; do not rerun the fresh schema over existing tables.
   Apply the
   [security migration](../supabase/migrations/202610290002_mfa_access.sql)
   afterward to enforce MFA and close legacy list access. Then
   apply
   [`202611120001_account_saved_lists.sql`](../supabase/migrations/202611120001_account_saved_lists.sql)
   to enable account-owned list saving. Both schema variants use
   this separate table; the legacy list tables remain closed.
3. Copy `packages/react-frontend/.env.example` to
   `packages/react-frontend/.env.local` and replace both
   placeholders with the Project URL and publishable (or legacy
   anon) key from the Supabase **Connect** dialog.
4. Existing prototype catalog tables can supply rows compatible
   with `packages/react-frontend/src/data/mock.js`. The current
   frontend has not migrated to the live-lookup data model;
   missing prototype collections retain their demo rows.
5. Restart `npm run dev` after changing environment variables.

Do not commit `.env.local`, and never put a Supabase
`service_role` key in a Vite frontend. The supplied policies are
read-only for public catalog data. The saved-list migration
supplies separate ownership and MFA policies for private
shopping lists, following
[Supabase row-level security](https://supabase.com/docs/guides/database/postgres/row-level-security).

Public catalog reads supplement the built-in products and store
offers by ID. Empty successful reads remove obsolete remote rows
and retain the built-ins. Account list reads have no demo
fallback: new accounts are empty.

### Deploy on Vercel

Import this GitHub repository in the Vercel dashboard. Use these
settings if the form does not already match the root
`vercel.json`:

| Setting          | Value                             |
| ---------------- | --------------------------------- |
| Root Directory   | `.` (repository root)             |
| Framework Preset | Vite                              |
| Install Command  | `npm ci`                          |
| Build Command    | `npm run build -w react-frontend` |
| Output Directory | `packages/react-frontend/dist`    |
| Node.js Version  | `24.x`                            |

Before deploying, add these environment variables in **Vercel →
Project Settings → Environment Variables**, using the same
Supabase project as local development:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY` (or `VITE_SUPABASE_ANON_KEY`)

Set them for Production and Preview (and Development if using
Vercel's development tools). The ignored local `.env.local` file
is not uploaded by Git. Supabase is required for sign-in even
when using sample catalog data; Vercel builds fail with an
actionable error if these settings are missing. Use only the
public publishable/anon key. Redeploy after changing environment
variables because Vite embeds them at build time.

In **Supabase → Authentication → URL Configuration**, set the
Site URL to your production HTTPS URL and add
`https://<your-domain>/sign-in` to Redirect URLs. Add the
specific preview `/sign-in` URLs you intend to use as well. Keep
`http://localhost:5173/sign-in` allowed for local development.
Google login also requires the provider configuration described
in [account authentication](#account-authentication).

The root `vercel.json` rewrites deep links such as `/list` and
`/product/prod-bananas` to `index.html`, so the React router can
open them.

You can instead set the Root Directory to
`packages/react-frontend`, Framework Preset to Vite, Build
Command to `npm run build`, and Output Directory to `dist`. That
folder has its own `vercel.json` rewrite. If install fails
because the project cannot access the workspace root, enable
**Include source files outside of the Root Directory in the
Build Step** in Vercel's project settings. The frontend config
already installs from the repository root using
`cd ../.. && npm ci`.

Vercel hosts the website and browser alerts while the app is
open. The local background delivery option is hidden in
production. Express, SQLite watches, and its interval scheduler
remain local; no server environment variables, VAPID keys, or
cron jobs are needed for this deployment. Browser alerts stop
being checked when the app closes, and browser suspension can
delay checks. Hosting that SQLite implementation in a Vercel
function would not provide persistent storage; see the
[Vercel runtime documentation](https://vercel.com/docs/functions/runtimes).

After deployment, sign in, refresh a direct URL such as `/list`,
check ZIP lookup and the store map, then enable notifications in
Profile and select **Send test notification**. Confirm the
browser's notification permission and OS settings if no banner
appears.

### Express on Vercel later

This deploy builds the React app only. The Express package keeps
running locally with `app.listen` and should stay that way for
class development.

When we want the API on Vercel, add route files under
`packages/react-frontend/api/` (or a root `api/` folder if the
Vercel root stays the repository root). Each file should export
a function instead of calling `app.listen`. Vercel serves those
as serverless functions at `/api/...`. Move one Express route at
a time, starting with `/health`, and keep the Express package
working locally until the move is done.
