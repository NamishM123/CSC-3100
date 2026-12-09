# Price Pantry frontend

[Back to README](../README.md)

Mobile-first React app for the Price Pantry prototype, with
wider desktop layouts and top navigation. Source paths in this
guide are relative to `packages/react-frontend/`.

Screens follow the Team ANNA storyboard: Supabase sign-in and
signup, location or ZIP, home search, results, product detail,
shopping list, cheapest total, nearby stores, and store detail.

## Scripts

From the repository root:

```bash
npm run dev -w react-frontend
npm run build -w react-frontend
npm run lint -w react-frontend
```

The root `npm run dev` and `npm run build` scripts call this
package. See the [project guide](./project-guide.md) for
Supabase Auth setup, Google provider configuration, env vars,
and Vercel settings.

## Item search

Search results and store search share the matcher in
`src/lib/search.js`. It works with the sample catalog now and
with loaded product rows later; it does not need a scraper or an
external AI service.

- Word order, punctuation, accents, and plurals are normalized.
- `2% mil`, `milk of 2%`, and `two percent milk` find
  `Milk, 2%`.
- Short prefixes and one-letter typos, including swapped
  letters, can match directly. Equally ranked uncertain matches
  use the existing **Did you mean** confirmation.
- Common aliases include chickpeas/garbanzo beans,
  scallions/green onions, and skim/nonfat milk.
- Every meaningful query term must match. Percentages,
  quantities, and explicit variant terms stay exact so `2%` does
  not match `1%` or `12%`.

Products need only a `name` and `id`. Optional `short_name`,
`keywords`, and `size_label` improve matching. For example, add
a retailer-specific alternate name to that product's `keywords`.
Shared phrase aliases live in `src/lib/searchTerms.js`. Store
search also matches `category`.

This is a conservative text matcher, so an unknown synonym or an
unavailable item can still return no match. It does not invent
products or prices, or merge distinct retailer product IDs. Run
the search examples without a database using:

```bash
node --test packages/react-frontend/src/lib/search.test.js
```
