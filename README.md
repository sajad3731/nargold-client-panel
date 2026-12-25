# Nargold

> Cryptocurrency and fiat trading platform — a TypeScript / Turborepo monorepo containing the marketing site, end-user panel, mobile shell, and shared libraries.

The user-facing apps are bilingual (English + Persian) with first-class RTL support. The default locale is `fa` (Persian).

## Table of Contents

- [Overview](#overview)
- [Tech Stack](#tech-stack)
- [Architecture & Project Structure](#architecture--project-structure)
- [Prerequisites](#prerequisites)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Development Workflow](#development-workflow)
- [Scripts Reference](#scripts-reference)
- [Testing](#testing)
- [Code Style & Conventions](#code-style--conventions)
- [Team Roles & Responsibilities](#team-roles--responsibilities)
- [Deployment](#deployment)
- [Troubleshooting / FAQ](#troubleshooting--faq)
- [Contributing](#contributing)
- [License & Contact](#license--contact)
- [Open Questions](#open-questions)

## Overview

Nargold is a multi-surface client codebase for a cryptocurrency / fiat exchange. It ships:

- **Public landing site** — marketing pages, blog, pricing, support, and the entry funnel.
- **Authenticated trading panel** — sign-in / OTP, dashboard, wallet, trade, deposit/withdraw (crypto and fiat), history, KYC verifications, profile, referrals.
- **Mobile shell** — Expo / React Native app that wraps the panel via WebView, plus a native bridge for secure token storage.
- **Shared libraries** — generated API client, UI kit (shadcn/Radix), i18n (en/fa, RTL), utilities, and app-core (init, auth, version checks).

All clients consume a single OpenAPI backend ("Nargold Backend (Beta)", see [`libs/data/api.yaml`](./libs/data/api.yaml)).

## Tech Stack

| Area               | Tooling                                                                                                                                        |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Language           | TypeScript `^5.3.3`                                                                                                                            |
| Monorepo           | pnpm workspaces (`pnpm@8.15.0`) + Turborepo `^1.11.0`                                                                                          |
| Web framework      | Next.js `^14.1.0` (App Router, standalone output)                                                                                              |
| Mobile             | Expo `~52.0.0` / React Native `0.76.3`, `react-native-webview`, `expo-secure-store`                                                            |
| UI                 | React `^18.2.0`, Tailwind CSS `^4.1.17`, shadcn-style components on Radix UI primitives                                                        |
| Data fetching      | TanStack Query `^5.59.0`                                                                                                                       |
| API client codegen | Orval `^7.3.0` (OpenAPI → React Query hooks + fetch)                                                                                           |
| Forms / validation | `react-hook-form` `^7.68`, `zod` `^4.1`, `@hookform/resolvers` `^5.2`                                                                          |
| State              | Zustand `^5.0.2`                                                                                                                               |
| Charts / dates     | Recharts `2.15.4`, `date-fns` `^4.1`, `date-fns-jalali`, `jalali-moment`                                                                       |
| i18n               | Custom `@nargold/i18n` middleware (Negotiator + `@formatjs/intl-localematcher`)                                                                |
| Observability      | Sentry (`@sentry/nextjs` `^10.49`) — off by default (`NEXT_PUBLIC_ENABLE_SENTRY=1` to send to Bugsink)                                         |
| Toolchain          | Prettier `^3.2.5`, ESLint `^8.56`, `next lint`, Vitest `^1.2` / `^4.0`, Storybook `^10.1.4`, Playwright `^1.57` (browser-mode Vitest in uikit) |
| Container / deploy | Docker (Alpine Node 18 / Nginx Alpine), GitLab CI → Arvan Cloud Kubernetes (`ir-thr-ba1` zone, namespace `dev`)                                |

## Architecture & Project Structure

```
.
├── apps/
│   ├── landing/    # Next.js 14 marketing site (port 3000)
│   ├── mobile/     # Expo / React Native shell + WebView around panel
│   └── panel/      # Next.js 14 authenticated trading panel (port 3001)
├── libs/
│   ├── app-core/   # Shared init, version-check, auth, token manager
│   ├── data/       # Orval-generated OpenAPI client + custom fetch
│   ├── i18n/       # Next.js i18n middleware, en/fa locales, fonts
│   ├── uikit/      # shadcn/Radix UI components + Storybook
│   └── utils/      # Pure TS utilities (format, convert, calculate, ...)
├── .gitlab-ci.yml  # GitLab pipeline: build + deploy on tags
├── docker-compose.yml
├── pnpm-workspace.yaml
├── turbo.json
└── package.json
```

### Apps & libraries

| Workspace                        | Package name        | Role                                                                                      | Entry                                                               |
| -------------------------------- | ------------------- | ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| [apps/landing](./apps/landing)   | `landing`           | Public marketing site (bilingual, SEO)                                                    | [`app/[lang]/layout.tsx`](./apps/landing/app/%5Blang%5D/layout.tsx) |
| [apps/panel](./apps/panel)       | `panel`             | Authenticated user trading panel (wallet, trade, deposit/withdraw, history, profile, KYC) | [`app/layout.tsx`](./apps/panel/app/layout.tsx)                     |
| [apps/mobile](./apps/mobile)     | `@nargold/mobile`   | Expo app wrapping the panel in a WebView, bridge for native token storage                 | [`App.tsx`](./apps/mobile/App.tsx)                                  |
| [libs/uikit](./libs/uikit)       | `@nargold/uikit`    | Component library (shadcn on Radix), `UIKitProvider`, theming, RTL, Storybook             | [`src/index.ts`](./libs/uikit/src/index.ts)                         |
| [libs/data](./libs/data)         | `@nargold/data`     | OpenAPI-generated client + TanStack Query hooks + auth-aware `customFetch`                | [`src/index.ts`](./libs/data/src/index.ts)                          |
| [libs/i18n](./libs/i18n)         | `@nargold/i18n`     | Locale config, Next.js middleware, en/fa dictionaries, fonts                              | [`src/index.ts`](./libs/i18n/src/index.ts)                          |
| [libs/utils](./libs/utils)       | `@nargold/utils`    | Format / convert / calculate / validate helpers (with Vitest)                             | [`src/index.ts`](./libs/utils/src/index.ts)                         |
| [libs/app-core](./libs/app-core) | `@nargold/app-core` | App init flow, version gating, token manager, auth/OTP types                              | [`src/index.ts`](./libs/app-core/src/index.ts)                      |

Libraries are consumed via the `workspace:*` protocol; TS path aliases in the root [`tsconfig.json`](./tsconfig.json) (`@nargold/uikit`, `@nargold/data`, `@nargold/utils`, `@nargold/i18n`, `@nargold/app-core`) point straight at each lib's `src/`, so changes don't require a rebuild during development.

### Data flow

1. **UI** (panel / landing / mobile) renders React components from `@nargold/uikit`.
2. **Hooks** (TanStack Query, generated by Orval into [`libs/data/src/generated/api.ts`](./libs/data/src/generated/api.ts)) call into…
3. **`customFetch`** ([`libs/data/src/custom-fetch.ts`](./libs/data/src/custom-fetch.ts)), which:
   - Prefixes `NEXT_PUBLIC_API_URL` (or `window.__API_BASE_URL__` at runtime).
   - Attaches `Authorization: Bearer <token>` via a getter registered by the app at boot.
   - On `401`, invokes the app-registered `onUnauthorized` callback (panel calls `logout()` + `router.replace('/signin')`).
4. **Backend** (Nargold Backend Beta) returns JSON; errors are thrown as the parsed body so React Query surfaces them in `error`.
5. **State** that doesn't live in React Query (auth, OTP flow, etc.) is held in Zustand stores (see [`apps/panel/lib/auth/auth-store.ts`](./apps/panel/lib/auth/auth-store.ts)).
6. **Locale** is resolved by the `@nargold/i18n` middleware ([`libs/i18n/src/middleware.ts`](./libs/i18n/src/middleware.ts)) — default `fa` is rewritten in-place, `en` redirects to `/en/...`, and the cookie `NEXT_LOCALE` is persisted.

## Prerequisites

- **Node.js** `>= 18` (Dockerfiles pin `node:18-alpine`).
- **pnpm** `8.15.0` (declared via `packageManager` in [`package.json`](./package.json)).
- **macOS / Linux / WSL** for development. Windows native is untested.
- For **mobile**: Xcode (iOS) and/or Android Studio + JDK, and the [Expo / EAS CLI](https://docs.expo.dev/build/setup/) if you build via EAS.
- For **Docker / CI parity**: Docker `>= 20` and access to the Arvan Cloud container registry (configured via GitLab CI variables — not required for local dev).
- An accessible **Nargold Backend** instance (set `NEXT_PUBLIC_API_URL`).

## Getting Started

### 1. Clone

```bash
git clone git@github.com:example/repo.git Nargold
cd Nargold
```

### 2. Install

```bash
pnpm install
```

### 3. Configure environment

`.env` files are **gitignored**. Copy the per-app examples for local development:

```bash
cp apps/landing/.env.example apps/landing/.env
cp apps/panel/.env.example apps/panel/.env
```

At minimum, set `NEXT_PUBLIC_API_URL` to a reachable backend (no trailing slash).
Docker/CI builds do **not** use these files — they receive env via build-args from the tag target (see [Deployment](#deployment)).

### 4. (Optional) Regenerate the API client

Only needed if [`libs/data/api.yaml`](./libs/data/api.yaml) has changed:

```bash
pnpm generate:api
```

### 5. Run

Run everything in parallel via Turbo:

```bash
pnpm dev
```

Or run a single app:

```bash
pnpm --filter landing dev   # http://localhost:3000
pnpm --filter panel dev     # http://localhost:3001
```

Storybook for the UI kit:

```bash
pnpm storybook              # http://localhost:6006
```

Mobile:

```bash
pnpm mobile                 # expo start --dev-client
pnpm mobile:ios             # expo run:ios
pnpm mobile:android         # expo run:android
pnpm mobile:prebuild        # regenerate native projects
```

### 6. Build for production

```bash
pnpm build                  # builds every app + lib via Turbo
pnpm --filter panel build   # build a single app
```

Run a built Next.js app locally:

```bash
pnpm --filter panel start   # http://localhost:3001
pnpm --filter landing start # http://localhost:3000
```

### Ports

| Service           | URL                   |
| ----------------- | --------------------- |
| Landing (Next.js) | http://localhost:3000 |
| Panel (Next.js)   | http://localhost:3001 |
| Storybook (uikit) | http://localhost:6006 |

## Environment Variables

Variables are read at build/runtime by Next.js / Vite / Expo. Place each in the file noted below.

| Name                        | Required?            | Where                                    | Description                                                                                                                     | Example                                  |
| --------------------------- | -------------------- | ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------- |
| `NEXT_PUBLIC_API_URL`       | Yes (panel, landing) | `apps/<app>/.env` (local) / CI build-arg | Base URL for the Nargold backend used by `@nargold/data`. No trailing slash.                                                    | `https://example.com` |
| `API_URL`                   | No (panel)           | Docker/K8s runtime env                   | Runtime API override (not baked into the client bundle). Preferred over `NEXT_PUBLIC_API_URL` when set.                         | `https://example.com`            |
| `NEXT_PUBLIC_PANEL_URL`     | Yes (landing)        | `apps/landing/.env` / CI build-arg       | Panel URL for login/signup/trade CTAs.                                                                                          | `https://example.com`    |
| `NEXT_PUBLIC_LANDING_URL`   | Yes (panel)          | `apps/panel/.env` / CI build-arg         | Landing URL for terms links / redirects.                                                                                        | `https://example.com`          |
| `NEXT_PUBLIC_BASE_URL`      | No                   | `apps/<app>/.env` / CI build-arg         | Public canonical URL used in metadata, sitemaps, OG tags.                                                                       | `https://example.com`                     |
| `NEXT_PUBLIC_BLOG_URL`      | No (landing)         | `apps/landing/.env` / CI build-arg       | Blog link target.                                                                                                               | `https://example.com`        |
| `NEXT_PUBLIC_ENABLE_SENTRY` | No                   | `apps/panel/.env` / CI build-arg         | Sentry/Bugsink kill switch. `"1"` enables init; anything else (the default, including production) skips it.                     | `0`                                      |
| `SENTRY_DSN`                | No                   | `apps/panel/.env` (server)               | Sentry DSN for the panel server runtime. Used only when `NEXT_PUBLIC_ENABLE_SENTRY=1`. Falls back to a Bugsink DSN.             | `https://...@sentry.example.com/1`       |
| `NEXT_PUBLIC_SENTRY_DSN`    | No                   | `apps/panel/.env` / CI build-arg         | Sentry DSN for the panel browser runtime. Used only when `NEXT_PUBLIC_ENABLE_SENTRY=1`.                                         | `https://...@sentry.example.com/1`       |
| `APP_RELEASE`               | No                   | panel build env                          | Sentry release tag (server).                                                                                                    | `panel@1.2.3`                            |
| `NEXT_PUBLIC_APP_RELEASE`   | No                   | panel build env                          | Sentry release tag (client).                                                                                                    | `panel@1.2.3`                            |
| `EXPO_PUBLIC_API_URL`       | No                   | `apps/mobile/.env`                       | Backend base URL for the mobile bridge.                                                                                         | `https://api.nargold.com`                |
| `EXPO_PUBLIC_PANEL_URL`     | No                   | `apps/mobile/.env`                       | Panel URL the mobile WebView loads. Defaults to `http://10.0.2.2:3001` (Android emulator) or `http://localhost:3001` (iOS sim). | `http://192.168.1.100:3001`              |
| `NODE_ENV`                  | Auto                 | —                                        | Set by Next.js / Vite / Docker; influences cookies, console stripping, Sentry.                                                  | `production`                             |

CI/CD additionally requires (configured in GitLab project settings, **not** committed):

| Name                                                                           | Used by                      | Purpose                                                                                           |
| ------------------------------------------------------------------------------ | ---------------------------- | ------------------------------------------------------------------------------------------------- |
| `CI_REGISTRY`, `CI_REGISTRY_USER`, `CI_REGISTRY_PASSWORD`, `CI_REGISTRY_IMAGE` | `.gitlab-ci.yml` build jobs  | Docker registry login + image tag.                                                                |
| `ARVAN_API_TOKEN`                                                              | `.gitlab-ci.yml` deploy jobs | Bearer token to PATCH Arvan Cloud Kubernetes deployments.                                         |
| `NEXT_PUBLIC_SENTRY_DSN`                                                       | panel Docker build-arg       | Optional override for client Sentry DSN in images (ignored unless `NEXT_PUBLIC_ENABLE_SENTRY=1`). |
| `NEXT_PUBLIC_ENABLE_SENTRY`                                                    | panel Docker build-arg       | Sentry/Bugsink kill switch. Defaults to `0` in CI and Docker.                                     |
| `DEV_*` / `PROD_*` URL vars                                                    | `.gitlab-ci.yml`             | Optional overrides of the defaults in the CI file (API/landing/panel/base/blog URLs).             |

> Real secrets and env-specific URLs must **never** be committed — `apps/*/.env`, `.env`, `.env*.local` are in [`.gitignore`](./.gitignore). Only `*.env.example` files stay in git.

## Development Workflow

### Branching

The remote shows a trunk-style flow:

- `main` — production; tag `*-prod` to ship (manual deploy approval).
- `dev` — development server; tag `*-dev` to ship.
- Topic branches (e.g. `dev-feat-landing-markets`) — feature work, merge via MR into `dev`, then promote to `main`.

If your team has a different convention, codify it here and link the MR template.

### Commit messages

Recent history follows **Conventional Commits**:

```
feat(panel): implement fiat withdrawal flow with enhanced UI
fix(panel): improve password requirements and reset flow
refactor(panel): clean up unused code in deposit components
feat(api): add user restriction status endpoint and related models
```

Scope is usually the workspace (`panel`, `landing`, `api`, `uikit`). No commit lint hook is configured today, so this is a convention rather than an enforcement.

### Merge request process

1. Branch from `main`.
2. Push to GitLab (`origin`); CI does not run on branches today — the pipeline only triggers on **tags** (see [Deployment](#deployment)).
3. Open a Merge Request in GitLab; request review.
4. Before pushing, run locally:
   ```bash
   pnpm lint
   pnpm type-check
   pnpm --filter @nargold/utils test:run
   pnpm format
   ```
5. After merge, tag `main` to ship (see [Deployment](#deployment)).

### Adding a new feature end-to-end (example: a new panel route)

1. **API**: if the backend exposes new endpoints, update [`libs/data/api.yaml`](./libs/data/api.yaml) and run:
   ```bash
   pnpm generate:api
   ```
   This regenerates [`libs/data/src/generated/api.ts`](./libs/data/src/generated/api.ts) (hooks, fetchers, query keys) and `libs/data/src/generated/model/`.
2. **Route**: create `apps/panel/app/[lang]/(dashboard)/<feature>/page.tsx` (use the `(dashboard)` route group for auth-guarded pages — its layout wraps children in `<AuthGuard>`).
3. **Components**: colocate route-only UI under `_components/` (e.g. [`apps/panel/app/[lang]/(dashboard)/withdraw/fiat/_components/`](./apps/panel/app/%5Blang%5D/%28dashboard%29/withdraw/fiat/_components)). Reuse primitives from `@nargold/uikit`.
4. **Data hooks**: import the generated hook (e.g. `useGetWalletBalance(...)`) from `@nargold/data`. The hook automatically goes through `customFetch` with the bearer token.
5. **State**: prefer React Query for server state; use a Zustand store under `apps/panel/lib/<feature>/` for client-only state.
6. **i18n**: add new strings to [`libs/i18n/locales/{en,fa}/panel.json`](./libs/i18n/locales) and read them via `getDictionary(...)`.
7. **Test** any non-trivial pure logic in `libs/utils/src/tests` (Vitest).

### Regenerating API clients / types

Whenever the backend OpenAPI spec changes:

```bash
# 1. Replace libs/data/api.yaml with the latest OpenAPI document
# 2. Regenerate
pnpm generate:api
# 3. Commit the regenerated libs/data/src/generated/* files
```

Configuration lives in [`libs/data/orval.config.ts`](./libs/data/orval.config.ts).

## Scripts Reference

### Root

| Script                 | Command                                        | Purpose                                            |
| ---------------------- | ---------------------------------------------- | -------------------------------------------------- |
| `pnpm dev`             | `turbo run dev`                                | Run dev servers for every workspace in parallel.   |
| `pnpm build`           | `turbo run build`                              | Build every app + lib (respects dependency graph). |
| `pnpm lint`            | `turbo run lint`                               | Run lint across workspaces.                        |
| `pnpm type-check`      | `turbo run type-check`                         | Run `tsc --noEmit` across workspaces.              |
| `pnpm format`          | `prettier --write "**/*.{ts,tsx,md}"`          | Format the whole repo.                             |
| `pnpm storybook`       | `pnpm --filter @nargold/uikit storybook`       | Storybook for the UI kit.                          |
| `pnpm storybook:build` | `pnpm --filter @nargold/uikit build-storybook` | Static Storybook build.                            |
| `pnpm mobile`          | `pnpm --filter @nargold/mobile start`          | Start Expo dev client.                             |
| `pnpm mobile:ios`      | `pnpm --filter @nargold/mobile ios`            | Build + run iOS via `expo run:ios`.                |
| `pnpm mobile:android`  | `pnpm --filter @nargold/mobile android`        | Build + run Android via `expo run:android`.        |
| `pnpm mobile:prebuild` | `pnpm --filter @nargold/mobile prebuild`       | Regenerate native projects.                        |
| `pnpm generate:api`    | `pnpm --filter @nargold/data generate`         | Regenerate Orval API client from `api.yaml`.       |

### Per-app

| App               | dev                       | build                                | start / preview      | lint        | type-check     |
| ----------------- | ------------------------- | ------------------------------------ | -------------------- | ----------- | -------------- |
| `panel`           | `next dev -p 3001`        | `next build`                         | `next start -p 3001` | `next lint` | `tsc --noEmit` |
| `landing`         | `next dev`                | `next build`                         | `next start`         | `next lint` | `tsc --noEmit` |
| `@nargold/mobile` | `expo start --dev-client` | `eas build --platform {ios,android}` | n/a                  | n/a         | `tsc --noEmit` |

### Per-lib

| Lib                 | build | dev           | test                                       |
| ------------------- | ----- | ------------- | ------------------------------------------ |
| `@nargold/uikit`    | `tsc` | `tsc --watch` | `vitest` (Storybook + Playwright Chromium) |
| `@nargold/data`     | `tsc` | `tsc --watch` | — (codegen via `orval`)                    |
| `@nargold/utils`    | `tsc` | `tsc --watch` | `vitest` / `vitest run`                    |
| `@nargold/i18n`     | `tsc` | `tsc --watch` | —                                          |
| `@nargold/app-core` | `tsc` | `tsc --watch` | —                                          |

## Testing

- **Unit tests** live in [`libs/utils/src/tests/`](./libs/utils/src/tests) and run with **Vitest**:

  ```bash
  pnpm --filter @nargold/utils test       # watch mode
  pnpm --filter @nargold/utils test:run   # single run
  ```

  Config: [`libs/utils/vitest.config.ts`](./libs/utils/vitest.config.ts). Coverage reporters: `text`, `json`, `html` (v8 provider).

- **UI kit tests** are Storybook stories driven by Vitest in **browser mode** via Playwright (Chromium):

  ```bash
  pnpm --filter @nargold/uikit exec vitest run
  ```

  Config: [`libs/uikit/vitest.config.ts`](./libs/uikit/vitest.config.ts).

- **No end-to-end test suite** (Playwright/Cypress) is wired up at the app level today. If you add one, place specs under `apps/<app>/e2e/` and document the runner here.

- **CI coverage**: the GitLab pipeline does not currently run tests — it only builds Docker images on tags. Treat local `pnpm lint && pnpm type-check && pnpm --filter @nargold/utils test:run` as the pre-merge gate.

## Code Style & Conventions

- **Prettier** ([`.prettierrc`](./.prettierrc)): 2-space tabs, double quotes, semicolons, `trailingComma: es5`, `printWidth: 80`.
- **ESLint** is wired per-app:
  - Next apps (`panel`, `landing`) use `next lint` with `eslint-config-next`.
- **TypeScript** is `strict: true` everywhere. Path aliases are centralized in the root [`tsconfig.json`](./tsconfig.json).
- **Imports**: keep them at the top of the file (no dynamic `import()` for plain module access). See [`no-inline-imports`](./.cursor) cursor rule.
- **Switch statements** on TS unions/enums should be exhaustive (`never` default branch).
- **Folder patterns** (Next App Router):
  - Route groups `(dashboard)`, `(auth)`, `(verification)` for layout segmentation without affecting URLs.
  - `_components/` for route-private React components.
  - `[lang]/` dynamic segment owned by `@nargold/i18n`.
- **Naming**: kebab-case files for components (`amount-card.tsx`), camelCase for stores/helpers (`auth-store.ts` is the exception, see existing code), PascalCase for React component names.
- **Styling**: Tailwind v4 with `@theme`-based config. Each Next app imports `@nargold/uikit/styles/globals.css` for the design tokens.
- **i18n**: never hardcode user-facing strings; add them to [`libs/i18n/locales/{en,fa}/<namespace>.json`](./libs/i18n/locales) and load via `getDictionary`.
- **Locale / RTL**: persisted via the `NEXT_LOCALE` cookie; `fa` is default and rewrites in-place, `en` redirects under `/en`. The IRANYekanXFaNum font is loaded for Persian.
- **AI guidance**: shared Cursor workspace rules live under `.cursor/`. See [`no-inline-imports`](./.cursor) and [`typescript-exhaustive-switch`](./.cursor).

## Team Roles & Responsibilities

Adapt to your team — these are the natural seams in this codebase.

| Role                        | Owns                                                                                                                                                 | Typical tasks                                                                                                                          | Key files                                                                                                                                                                                                                                                                  |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Frontend (Web)**          | [`apps/panel`](./apps/panel), [`apps/landing`](./apps/landing), [`libs/uikit`](./libs/uikit)                                                         | Routes, components, forms, theming, RTL, i18n strings.                                                                                 | [`apps/panel/app/[lang]`](./apps/panel/app/%5Blang%5D), [`libs/uikit/src/components/ui`](./libs/uikit/src/components/ui), [`libs/uikit/stories`](./libs/uikit/stories)                                                                                                     |
| **Mobile**                  | [`apps/mobile`](./apps/mobile)                                                                                                                       | Expo config, native WebView bridge, secure storage, native builds via EAS.                                                             | [`apps/mobile/App.tsx`](./apps/mobile/App.tsx), [`apps/mobile/src/screens/WebViewScreen.tsx`](./apps/mobile/src/screens/WebViewScreen.tsx), [`apps/mobile/eas.json`](./apps/mobile/eas.json)                                                                               |
| **Platform / Data**         | [`libs/data`](./libs/data), [`libs/app-core`](./libs/app-core), [`libs/i18n`](./libs/i18n), [`libs/utils`](./libs/utils)                             | Orval codegen, auth & token manager, version gating, i18n middleware, shared helpers.                                                  | [`libs/data/orval.config.ts`](./libs/data/orval.config.ts), [`libs/data/src/custom-fetch.ts`](./libs/data/src/custom-fetch.ts), [`libs/app-core/src/init/initApp.ts`](./libs/app-core/src/init/initApp.ts), [`libs/i18n/src/middleware.ts`](./libs/i18n/src/middleware.ts) |
| **DevOps / Release**        | [`.gitlab-ci.yml`](./.gitlab-ci.yml), [`Dockerfile`](./Dockerfile), [`.dockerignore`](./.dockerignore), [`docker-compose.yml`](./docker-compose.yml) | CI pipelines, unified BuildKit Docker image (`--build-arg APP=`), Arvan Cloud Kubernetes deploys, registry secrets.                    | [`.gitlab-ci.yml`](./.gitlab-ci.yml), [`Dockerfile`](./Dockerfile), [`docker-compose.yml`](./docker-compose.yml)                                                                                                                                                           |
| **QA**                      | All apps                                                                                                                                             | Manual regression of OTP / signin, wallet, trade, deposit/withdraw flows; bilingual & RTL checks. Owns Vitest suites where they exist. | [`libs/utils/src/tests`](./libs/utils/src/tests), [`libs/uikit/stories`](./libs/uikit/stories)                                                                                                                                                                             |
| **Design / Design Systems** | [`libs/uikit`](./libs/uikit) tokens + stories, fonts in [`libs/i18n/fonts`](./libs/i18n/fonts)                                                       | Tokens, dark/light theming via `next-themes`, Storybook documentation.                                                                 | [`libs/uikit/src/styles`](./libs/uikit/src/styles), [`libs/uikit/scripts/generate-theme.js`](./libs/uikit/scripts)                                                                                                                                                         |
| **Product / PM**            | Roadmap & locale copy                                                                                                                                | Coordinate with backend on the OpenAPI contract; own en/fa copy.                                                                       | [`libs/i18n/locales`](./libs/i18n/locales), [`libs/data/api.yaml`](./libs/data/api.yaml)                                                                                                                                                                                   |
| **Tech Lead**               | Cross-cutting concerns                                                                                                                               | Turbo pipeline, dependency hygiene, monorepo-wide refactors, security review.                                                          | [`turbo.json`](./turbo.json), [`pnpm-workspace.yaml`](./pnpm-workspace.yaml), [`tsconfig.json`](./tsconfig.json)                                                                                                                                                           |

> The backend itself lives outside this repo; backend engineers interact with these clients only through [`libs/data/api.yaml`](./libs/data/api.yaml).

## Deployment

### Environments

| Environment | Branch | Tag suffix | Arvan namespace | API URL (default)                        |
| ----------- | ------ | ---------- | --------------- | ---------------------------------------- |
| Local       | any    | —          | —               | from `apps/*/.env`                       |
| Dev         | `dev`  | `*-dev`    | `dev`           | `https://example.com` |
| Production  | `main` | `*-prod`   | `prod`          | `https://example.com`            |

`NEXT_PUBLIC_*` values are **selected by tag suffix at Docker build time** and baked into the client bundle. Merging `dev` → `main` does **not** change which URLs production gets — only the tag you push does.

### How deploys are triggered

The GitLab pipeline ([`.gitlab-ci.yml`](./.gitlab-ci.yml)) runs only on tags matching `*-dev` or `*-prod`:

1. **build** — resolves URLs for that environment, `docker build` with `--build-arg NEXT_PUBLIC_*`, pushes `${CI_REGISTRY_IMAGE}/<app>:${CI_COMMIT_TAG}`.
2. **deploy** — `PATCH`es Arvan Cloud Kubernetes deployments in the matching namespace (`dev` / `prod`). Uses `ARVAN_API_TOKEN`.
3. **prod deploy is manual** — after a successful `*-prod` build, click play on `deploy:prod` in GitLab.

Ship to **dev**:

```bash
git checkout dev && git pull
git tag v1.2.3-dev
git push origin v1.2.3-dev
```

Ship to **production** (after merging to `main`):

```bash
git checkout main && git pull
git tag v1.2.3-prod
git push origin v1.2.3-prod
# then manually approve deploy:prod in GitLab CI
```

### Local Docker

```bash
docker compose up --build           # uses DEV_* defaults via build-args
# landing -> http://localhost:3000
# panel   -> http://localhost:3001
```

Override build-args with a root `.env` or shell exports (`NEXT_PUBLIC_API_URL`, etc.). The `panel` and `landing` images use Next.js `output: "standalone"`.

### Rollback

Re-deploy a previous tag's image:

```bash
# Manually PATCH the K8s deployment back to the prior tag
curl -X PATCH \
  "${ARVAN_API_URL}/namespaces/${ARVAN_NAMESPACE}/deployments/<project>-<app>" \
  -H "Authorization: Bearer ${ARVAN_API_TOKEN}" \
  -H "Content-Type: application/strategic-merge-patch+json" \
  -d '{"spec":{"template":{"spec":{"containers":[{"name":"<project>-<app>","image":"<registry>/<app>:<previous-tag>"}]}}}}'
```

Or re-run the `deploy:*` job for the previous tag from the GitLab UI.

### Secrets / env management

- Local: `apps/landing/.env`, `apps/panel/.env` (gitignored; copy from `*.env.example`).
- CI: URL defaults live in [`.gitlab-ci.yml`](./.gitlab-ci.yml); override with GitLab CI/CD variables (`DEV_API_URL`, `PROD_API_URL`, …). Secrets: `ARVAN_API_TOKEN`, `CI_REGISTRY_*`, optional `NEXT_PUBLIC_SENTRY_DSN` / `NEXT_PUBLIC_ENABLE_SENTRY`.
- Do **not** commit environment-specific `.env` files — that was the merge hazard (dev URLs overwriting prod).

### Mobile releases

Mobile builds use **EAS** ([`apps/mobile/eas.json`](./apps/mobile/eas.json)):

```bash
pnpm --filter @nargold/mobile exec eas build --platform ios --profile production
pnpm --filter @nargold/mobile exec eas build --platform android --profile production
```

`extra.eas.projectId` in [`apps/mobile/app.json`](./apps/mobile/app.json) is currently a placeholder (`your-project-id`) — set it before your first EAS build.

## Troubleshooting / FAQ

1. **`pnpm install` fails or peer-dep warnings explode.**
   The repo uses `shamefully-hoist=true` and `strict-peer-dependencies=false` (see [`.npmrc`](./.npmrc)). Make sure you're on pnpm `8.15.0` (`corepack enable && corepack prepare pnpm@8.15.0 --activate`).

2. **Port already in use (3000 / 3001).**

   ```bash
   lsof -ti:3001 | xargs kill -9
   ```

   Or run a single app with a different port: `pnpm --filter panel exec next dev -p 4001`.

3. **API calls 401 immediately / instant redirect to `/signin`.**
   `customFetch` calls the registered `onUnauthorized` handler on any 401. Check that `NEXT_PUBLIC_API_URL` is correct, your access token is fresh, and the panel `Providers` component has called `setAccessTokenGetter` (it does on mount).

4. **API hooks are missing / out of date after backend changes.**
   Regenerate: `pnpm generate:api`. Commit the regenerated `libs/data/src/generated/*`.

5. **Lockfile mismatch in Docker / CI.**
   The Dockerfiles run `pnpm install --frozen-lockfile`. After changing `package.json`, run `pnpm install` locally and commit the updated `pnpm-lock.yaml`.

6. **Tailwind classes don't apply inside `@nargold/uikit` components.**
   Each app's [`tailwind.config.ts`](./apps/panel/tailwind.config.ts) includes `libs/uikit/src/**/*` in `content`. If you add a new lib that emits classes, add it to every consumer's content globs.

7. **Persian/RTL doesn't render correctly in Storybook or a new app.**
   Wrap your tree in `<UIKitProvider direction="rtl" locale="fa">` and import `@nargold/uikit/styles/globals.css`. The `html[dir]` attribute is set by the provider.

8. **Mobile WebView shows a connection error on a physical device.**
   The default Android emulator address (`10.0.2.2`) won't work on real hardware. Set `EXPO_PUBLIC_PANEL_URL=http://<your-LAN-ip>:3001` and restart Expo. Same for `EXPO_PUBLIC_API_URL`.

9. **Sentry spam from the Bugsink fallback DSN.**
   Bugsink is off by default (`NEXT_PUBLIC_ENABLE_SENTRY` is not `"1"`). To turn it on, set `NEXT_PUBLIC_ENABLE_SENTRY=1` and optionally `SENTRY_DSN` / `NEXT_PUBLIC_SENTRY_DSN`.

10. **`pnpm build` fails inside a single lib due to stale `dist/`.**
    Clean and rebuild: `pnpm -w exec rm -rf "libs/*/dist" "libs/*/.turbo" && pnpm build`.

## Contributing

1. Read [Development Workflow](#development-workflow) and [Code Style & Conventions](#code-style--conventions).
2. Create a branch off `main`.
3. Make changes, add/extend tests in `libs/utils` where applicable.
4. Run `pnpm format && pnpm lint && pnpm type-check` locally — these are the de-facto required checks.
5. Open a Merge Request in GitLab with a Conventional Commit-style title (`feat(panel): ...`).

## License & Contact

No `LICENSE` file is committed at the repository root; treat the code as **proprietary / all rights reserved** until explicitly licensed. Source of truth:

- Repository: `git@github.com:example/repo.git`
- Issue tracker & MRs: GitLab (same host).

For access, credentials, or release coordination, contact the project maintainers via the GitLab project.

---

## Open Questions

The following could not be confirmed from the repo alone — please verify and replace these notes with concrete answers:

- **License**: no `LICENSE` file exists. Confirm intended license (proprietary vs. open source) and add it.
- **Production domain(s)**: landing falls back to `https://example.com`. Confirm the real prod hostnames.
- **Branching model**: only `main` and one feature branch are visible on `origin`. Confirm whether the team uses trunk-based, GitFlow, or another convention, and whether `main` is protected.
- **Required CI checks**: the GitLab pipeline currently runs **only on tags** and does not lint/type-check/test on MR. Confirm whether MR-time CI exists elsewhere (e.g. local hooks, GitHub mirror) or should be added.
- **Production Sentry**: Bugsink is gated by `NEXT_PUBLIC_ENABLE_SENTRY` (default `0` in Docker/CI). Confirm the canonical DSN for staging/prod before flipping the flag to `1`.
- **EAS project ID**: `apps/mobile/app.json` still has `"projectId": "your-project-id"`. Replace with the real EAS project ID before the first build.
- **Deployment environments**: `.gitlab-ci.yml` always deploys to `namespace: dev`. Confirm how staging and production deployments are gated (separate pipelines, branch-based, manual approval).
- **`apps/panel/app/[lang]/(app)/`** is an empty route group — confirm whether it's reserved for future routes or can be removed.
- **Test coverage targets**: no thresholds are configured in Vitest. Confirm whether to enforce a coverage gate.
