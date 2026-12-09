# Class and data-model diagrams

[Back to README](../README.md)

These Mermaid diagrams render on GitHub. The app uses plain
JavaScript records for most domain objects; the class diagram
describes their shape and ownership, not an ORM hierarchy.

## Account-owned shopping lists

Source:
[`savedLists.js`](../packages/react-frontend/src/lib/savedLists.js)
and
[account-list SQL](../supabase/migrations/202611120001_account_saved_lists.sql).

```mermaid
classDiagram
  class AuthUser {
    +uuid id
  }
  class AccountListState {
    +uuid user_id
    +jsonb document
    +bigint revision
  }
  class ListDocument {
    +ShoppingList[] lists
    +ShoppingListItem[] items
    +string activeListId
    +number krogerPriceWeight
  }
  class ShoppingList {
    +string id
    +string name
  }
  class ShoppingListItem {
    +string id
    +string list_id
    +string product_id
    +string query
    +string name
    +string image_url
    +string size_label
    +number quantity
    +boolean checked
    +object storeSelections
    +string comparisonUnit
  }
  class SavedListRepository {
    +object client
    +string userId
    +number revision
    +load()
    +save(state)
  }
  AuthUser "1" --> "0..1" AccountListState : owns
  AccountListState "1" *-- "1" ListDocument : document
  ListDocument "1" *-- "0..*" ShoppingList : lists
  ListDocument "1" *-- "0..*" ShoppingListItem : items
  ShoppingList "1" --> "0..*" ShoppingListItem : list_id
  SavedListRepository --> AccountListState : loads and saves
```

`AccountListState` is the physical `public.account_list_state`
table: one row per Auth UUID, with an `ON DELETE CASCADE`
reference to `auth.users`. Lists and items are arrays inside its
JSONB document, not separate relational tables. Item fields such
as `product_id`, `query`, and `storeSelections` depend on
whether the item is a catalog product or a general request.

The database requires list/item arrays, a positive revision, and
a document size of at most 1 MiB. RLS checks the Auth UUID and
enrolled-MFA access. The repository serializes writes and
matches the previous revision on update. A conflicting write
raises `ListConflictError`. Price observations are deliberately
excluded from saved documents.

## Live-lookup relational model

This is the database design in [`schema.dbml`](./schema.dbml)
and the fresh [`schema.sql`](../supabase/schema.sql). It is
separate from the active frontend catalog. Live API results are
currently cached in memory; the adapters do not populate these
lookup tables.

```mermaid
erDiagram
  USERS ||--o{ SEARCH_REQUESTS : submits
  SEARCH_REQUESTS ||--o{ FETCH_JOBS : triggers
  STORES ||--o{ FETCH_JOBS : targets
  FETCH_JOBS ||--o{ PRICE_RESULTS : returns
  PRODUCTS ||--o{ PRICE_RESULTS : identifies
  USERS {
    text id PK
    text name
  }
  SEARCH_REQUESTS {
    text id PK
    text user_id FK
    text query
    text zip
    numeric radius_mi
    timestamptz requested_at
  }
  STORES {
    text id PK
    text retailer
    text name
    text address
    numeric latitude
    numeric longitude
  }
  FETCH_JOBS {
    text id PK
    text search_request_id FK
    text store_id FK
    text status
    timestamptz started_at
    timestamptz completed_at
    text error_message
  }
  PRODUCTS {
    text id PK
    text name
    text size_label
  }
  PRICE_RESULTS {
    text id PK
    text fetch_job_id FK
    text product_id FK
    numeric price
    text currency
    text unit_caption
    boolean in_stock
    text source_url
    timestamptz fetched_at
    timestamptz expires_at
  }
```

`public.users.id` is a text design identifier, not an enforced
foreign key to `auth.users.id`. Private saved-list ownership
uses the separate Auth UUID model above. Fetch-job states are
`pending`, `running`, `completed`, or `failed`. A price result
gets its store through its fetch job; `in_stock = NULL` means
unknown. `expires_at` does not schedule cleanup, and foreign
keys do not cascade deletes in this lookup schema.

## Prototype catalog read model

The frontend's
[`data/api.js`](../packages/react-frontend/src/data/api.js)
still reads the following logical catalog relationships, also
represented by
[`data/mock.js`](../packages/react-frontend/src/data/mock.js).
An upgraded original prototype may have these tables; a fresh
lookup database does not include all of them. This diagram is
the reader's expected shape, not extra migrations to apply.

```mermaid
erDiagram
  STORE_CHAINS ||--o{ STORES : chain_id
  STORES ||--o{ PRICES : store_id
  PRODUCTS ||--o{ PRICES : product_id
  STORES ||--o{ PRICE_HISTORY : store_id
  PRODUCTS ||--o{ PRICE_HISTORY : product_id
  STORES ||--o{ PRODUCT_SWAPS : store_id
  PRODUCTS ||--o{ PRODUCT_SWAPS : product_id
```

Prices carry regular/member-price flags, sale status, units,
stock information, source, and update time. History feeds the
product chart; swaps supply alternatives. Missing or failed
collections retain labeled built-in data. Legacy
`shopping_lists` and `shopping_list_items` are closed to browser
clients by the MFA migration; current list saving uses
`account_list_state` exclusively.

## Local notification database

Source:
[`notifications/store.js`](../packages/express-backend/src/notifications/store.js).
This is SQLite on the Express host, not Supabase.

```mermaid
erDiagram
  SUBSCRIPTIONS ||--o{ DELIVERIES : subscription_id
  SUBSCRIPTIONS {
    text id PK
    text user_id
    text endpoint UK
    text subscription
    text watch
    integer updated_at
    integer last_checked_at
  }
  DELIVERIES {
    text subscription_id PK,FK
    text offer_id PK
    text token
    integer claimed_at
    integer sent_at
    text notification
  }
```

Subscription/watch/notification payloads are JSON encoded as
text. The delivery primary key combines subscription and offer
IDs; claims and send times prevent duplicate delivery. Deleting
a subscription cascades to its delivery history. `user_id` is
checked by the authenticated service and has no cross-database
foreign key to Supabase Auth.
