# Contributing

[Back to README](../README.md)

This is a monorepo shared by the CSC-3100 team. Follow these
tools and workflows so we avoid style fights and merge
conflicts.

## Repo layout

- `packages/react-frontend` — React (Vite) frontend
- `packages/express-backend` — Express backend

## Git rhythm (shared `main`)

1. Pull before you start: `git pull origin main`
2. Make your changes on a branch when possible:
   `git checkout -b your-feature`
3. Push your branch and open a PR, or coordinate in lab if
   working directly on `main` for early setup.
4. After someone pushes, **everyone else should pull** and
   confirm they see the new files.

One person pushes; others pull. Get used to that loop early.

## Coding standards

- Use JavaScript ES modules (`import`/`export`), matching the
  existing packages. React components use JSX and PascalCase
  filenames; hooks use `use` plus a descriptive camelCase name.
- Use camelCase for functions and local variables. Preserve
  existing database/API field names such as `user_id` at data
  boundaries rather than silently changing their contracts.
- Put route screens in `pages/`, reusable UI in `components/`,
  asynchronous React behavior in `hooks/`, and pure matching,
  scoring, formatting, and persistence helpers in `lib/`.
  Backend adapters and notification code belong in their
  existing backend modules; see
  [architecture](./architecture.md#code-structure).
- Follow React Hooks rules and provide stable keys for lists.
  Use semantic controls, accessible labels, and visible
  loading/error states for asynchronous work.
- Validate API inputs and enforce authentication on the server.
  Keep source attribution, sample-data labels, missing-price
  states, and unknown-stock states explicit. Save shopping
  intent separately from price observations.
- Keep secrets out of source and all `VITE_*` variables. Use the
  ignored `.env.local` files and committed `.env.example`
  templates described in
  [development setup](./development-setup.md).
- Add focused `*.test.js` coverage for behavior changes to
  matching, scoring, persistence, authorization, or parsing. Use
  fixtures/mocks for external sources so tests do not require
  live credentials. Documentation-only edits need formatting and
  link checks rather than new unit tests.
- Keep documentation links and diagrams accurate when changing
  routes, APIs, data models, or setup commands.

The shared Prettier configuration below defines formatting; the
per-package ESLint configurations define enforced code rules.
Follow nearby code for conventions not covered here.

## Before opening a pull request

1. Review the diff and exclude credentials, generated output,
   and unrelated formatting changes.
2. For application changes, run `npm test`, `npm run lint`, and
   `npm run build` from the root. Report failures and any checks
   requiring a configured service.
3. Format the files you changed with the root Prettier config.
   For example: `npx prettier --write docs/architecture.md`.
4. Describe the behavior changed, validation performed, and any
   required environment or SQL migration steps in the PR.

## Prettier (repo root)

Prettier is installed at the **root** as a dev dependency.
Config lives in `.prettierrc`.

### Agreed options

| Feature                | Prettier option             | Our value |
| ---------------------- | --------------------------- | --------- |
| Indentation size       | `tabWidth`                  | `2`       |
| Tabs vs spaces         | `useTabs`                   | `false`   |
| Semicolons             | `semi`                      | `true`    |
| Line length            | `printWidth`                | `64`      |
| Single quotes          | `singleQuote`               | `false`   |
| Trailing commas        | `trailingComma`             | `none`    |
| Space in object braces | `bracketSpacing`            | `true`    |
| Arrow parens           | `arrowParens`               | `always`  |
| Bracket same line      | `bracketSameLine`           | `true`    |
| HTML whitespace        | `htmlWhitespaceSensitivity` | `ignore`  |
| Prose wrap             | `proseWrap`                 | `always`  |

### Format command

From the repo root:

```bash
npm run format
```

Once everyone uses Prettier (editor + this config), you should
rarely need to run this. Running format late on a busy branch
can create merge conflicts — that is why we set it up early.

Tip: enable the Prettier extension in your editor and set it as
the default formatter for JS/JSX/JSON/CSS/Markdown.

## ESLint

ESLint is configured **per package** (frontend and backend
differ).

### Frontend (`packages/react-frontend`)

- Config: `packages/react-frontend/eslint.config.js`
- Plugins: React, React Hooks, React Refresh
- Run:

```bash
cd packages/react-frontend
npm run lint
```

### Backend (`packages/express-backend`)

- Config: `packages/express-backend/eslint.config.js`
- Run:

```bash
cd packages/express-backend
npm run lint
```

ESLint reports problems; it does not rewrite files like
Prettier. We can turn rules on/off later without mass
reformatting.

## First-time setup

See [development environment setup](./development-setup.md) for
Node requirements, reproducible installation, Supabase
migrations, environment files, and running both packages.

```bash
git clone https://github.com/NamishM123/CSC-3100.git
cd CSC-3100
npm install
```

Then pull often, format with the shared Prettier config, and
lint in the package you are editing.
