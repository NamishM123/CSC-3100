# UI prototype

[Back to README](../README.md)

## Runnable prototype

The working React app in
[`packages/react-frontend`](../packages/react-frontend) is the
interactive UI prototype. Follow
[development setup](./development-setup.md), run
`npm run dev:local`, and open <http://localhost:5173>. Supabase
Auth and the saved-list migration are required for authenticated
screens, even when browsing the sample catalog. Live Kroger
results additionally require server credentials.

The wireframes below summarize the main layouts; the running app
is the source for exact styling, copy, and interactions. These
are schematic examples with placeholder values.

## Screen flow

```mermaid
flowchart TD
  SignIn[Sign in / sign up] --> MFA{Enrolled authenticator?}
  MFA -->|Yes| TOTP[Verify code]
  MFA -->|No| Lists[Load account lists]
  TOTP --> Lists
  Lists --> Location[Allow location / enter ZIP]
  Location --> Home[Home]
  Home --> Search[Search products]
  Search --> Product[Product detail]
  Product --> List[Shopping list]
  Home --> Stores[Stores and map]
  Stores --> Store[Store detail / catalog / sources]
  Store --> List
  List --> Compare[Compare nearby store baskets]
  List --> Optimize[Optimization options]
  Optimize --> Route[Route plan]
  Home --> Profile[Profile]
  Profile --> Security[Account security / optional MFA]
```

The shared navigation exposes Home, List, Stores, and Profile.
Authenticated routes wait for account lists to load; shopping
screens also require a location. Existing accounts can reuse
their saved location. Actual route definitions live in
[`App.jsx`](../packages/react-frontend/src/App.jsx).

## Main-screen wireframes

```text
HOME                              SHOPPING LIST
+----------------------------+    +----------------------------+
| Price Pantry     [Location] |    | Lists         [Create list] |
| [Search groceries       ]  |    | [Select list            v] |
|                            |    | [Add an item to compare  ] |
| Featured products          |    | [ ] Item / size   [-] 1 [+]|
| [Image] Product  [Add]      |    | [ ] Item / size   [-] 2 [+]|
| Price / source label       |    | Price vs. distance [----o] |
|                            |    | Compare all nearby stores  |
| Nearby stores              |    | Store A / matched n of n   |
| Store / distance / source  |    | [Expand products] Subtotal |
| [View store]               |    | Store B / partial basket   |
|                            |    | Missing items / explanation|
| Home | List | Stores | Me   |    | Home | List | Stores | Me  |
+----------------------------+    +----------------------------+

STORES                            PRODUCT DETAIL
+----------------------------+    +----------------------------+
| Stores       [Search      ] |    | [Back]                     |
| Radius [-----o]             |    | [Product image]            |
| [Map with branch markers]  |    | Name / package size        |
| Store / miles / address    |    | Store prices / source      |
| [Open branch]              |    | Unit price / member price  |
| Source and sample notices  |    | Price history if available |
| Home | List | Stores | Me   |    | [Add to list]              |
+----------------------------+    +----------------------------+
```

## Screen inventory

| Route                           | Purpose / primary interactions                                                        | Source                                                                                                                                   |
| ------------------------------- | ------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `/sign-in`, `/sign-up`          | Account creation, password or configured Google sign-in, enrolled MFA challenge       | [SignIn](../packages/react-frontend/src/pages/SignIn.jsx), [SignUp](../packages/react-frontend/src/pages/SignUp.jsx)                     |
| `/location`, `/location/zip`    | Consent-based device location or manual ZIP entry                                     | [Location](../packages/react-frontend/src/pages/Location.jsx)                                                                            |
| `/`                             | Product discovery, search entry, nearby stores                                        | [Home](../packages/react-frontend/src/pages/Home.jsx)                                                                                    |
| `/search`                       | Catalog and live product search, add to a list                                        | [SearchResults](../packages/react-frontend/src/pages/SearchResults.jsx)                                                                  |
| `/product/:productId`           | Catalog product, store prices, history and list action                                | [ProductDetail](../packages/react-frontend/src/pages/ProductDetail.jsx)                                                                  |
| `/list`                         | Create/select lists, edit quantity/completion, choose per-store SKUs, compare baskets | [ShoppingList](../packages/react-frontend/src/pages/ShoppingList.jsx)                                                                    |
| `/list/optimize`, `/route`      | Catalog optimization options and shopping-plan presentation                           | [Optimized](../packages/react-frontend/src/pages/Optimized.jsx), [RoutePlan](../packages/react-frontend/src/pages/RoutePlan.jsx)         |
| `/stores`, `/stores/:storeId`   | Map, branch discovery, store-specific products and source details                     | [Stores](../packages/react-frontend/src/pages/Stores.jsx), [StoreDetail](../packages/react-frontend/src/pages/StoreDetail.jsx)           |
| `/profile`, `/account-security` | Dietary/member-price preferences, notifications, sign-out and MFA settings            | [Profile](../packages/react-frontend/src/pages/Profile.jsx), [AccountSecurity](../packages/react-frontend/src/pages/AccountSecurity.jsx) |

## Review walkthrough

1. Sign in, complete any enrolled MFA, and enter ZIP `93405`.
2. Open Stores. Adjust radius and open a branch from the map or
   list. Check that its source and sample-data notices are
   clear.
3. Create a shopping list. Add `2% milk`, then add a catalog
   product from Search or product detail.
4. Compare store baskets. Expand a store, choose a product,
   change a quantity, and check off an item. Check recalculated
   totals, coverage, missing items, and price/distance priority.
5. Wait for **Lists saved to your account**, then reload and
   confirm list contents. New accounts start with no lists.
6. In Profile, change dietary/member-price preferences. Review
   unknown dietary evidence, excluded products, and any source
   errors. Notification delivery additionally needs local
   Express and browser permission.

## Presentation and states

The UI uses Inter, custom CSS, cards, and overlay sheets. The
mobile shell is up to 420px wide; desktop CSS supplies wider
layouts and top navigation. See
[`index.css`](../packages/react-frontend/src/index.css) and
[`PhoneShell.jsx`](../packages/react-frontend/src/components/PhoneShell.jsx).

Review loading, no-results, partial-basket, upstream-failure,
and save-conflict states alongside the happy path. Source labels
distinguish illustrative catalog offers, retailer results,
weekly advertisements, and dated community reports. Unknown
stock is not confirmed availability. A save conflict requires
reloading the newer account document before editing.

This prototype does not implement household invitations or
shared-list realtime merging. Route plans do not establish live
road travel times, and profile member-price preferences do not
link loyalty accounts. See
[architecture scope](./architecture.md#current-implementation-and-requirements)
and the [final SRD](./Price_Pantry_SRD.md).
