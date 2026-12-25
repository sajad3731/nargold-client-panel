# Release Notes — Nargold Clients

**Branch:** `dev` (merged with `main`)  
**Date:** 2026-07-12  
**Tag suggestion:** `v1.0.0-dev` (dev) / `v1.0.0-prod` (production)

---

## Summary

This release ships markets content on the landing site, physical-gold redeem flows in the panel, safer trade inputs, environment-safe Docker/CI deploys, and runtime API URL configuration so production no longer depends on hardcoded or merge-sensitive `.env` files.

---

## Highlights

### Landing

- Markets list, market categories, and coin detail pages powered by the markets/content API (PriceBoard, calculator, FAQs, about sections)
- New footer, header link fixes, StartTrade / AboutStartTrade color fixes
- 404 / 500 error pages and feature-toggle / forbidden surfaces
- Sitemap and market category route fixes; `/fa` routes redirect to unprefixed URLs
- Hero performance (webp / lower-res assets), favicon set, breadcrumb home title fix
- Blog page route removed from landing app shell (blog URL via `NEXT_PUBLIC_BLOG_URL`)

### Panel

- **Redeem (physical gold):** redeem page, redeem history, redeem item detail, golds transaction history
- Trade: tick-size precision, order-size limits, OTC input units, balance-based MainBox, proforma/insurance confirmation, trade result / TradeHistory fixes
- Invoice: company seal on invoice
- Auth: redirect after login; terms-of-use link fix
- Dashboard: price chart fixes, QuickActions support link, verification Level-2 type fixes
- Feature-forbidden / error imagery updates
- **Locale middleware (from `main`):** panel keeps clean URLs (`/dashboard`, not `/fa/dashboard`); stale locale prefixes redirect

### Platform / DevOps

- GitLab CI: tag-based env selection only (`*-dev` → Arvan `dev`, `*-prod` → Arvan `prod`; prod deploy is **manual**)
- Docker build-args inject `NEXT_PUBLIC_*` per stage; committed env-specific `.env` files removed from git
- Panel API base URL is **dynamic** again via `getBaseUrl()` (`API_URL` runtime → `NEXT_PUBLIC_API_URL` build fallback → `window.__API_BASE_URL__`)
- CI runner tag: `frontend` (was `buildlib`)
- UI kit: Accordion / Sheet / Switch typings fixed for Docker/Next typecheck

---

## Breaking / ops notes

1. **Do not commit** `apps/*/.env` or root `.env`. Copy from `*.env.example` locally.
2. **Deploy tags must end with `-dev` or `-prod`.** Example:
   ```bash
   git tag v1.0.0-dev && git push origin v1.0.0-dev
   git tag v1.0.0-prod && git push origin v1.0.0-prod   # then approve deploy:prod
   ```
3. **Production API URL:** prefer K8s/runtime `API_URL=https://example.com` on the panel deployment; build-arg `NEXT_PUBLIC_API_URL` remains the fallback.
4. Merging `dev` → `main` no longer overwrites production URLs via tracked `.env` files.

---

## Deploy checklist

- [ ] Dev: tag `*-dev`, confirm landing + panel against `example.com`
- [ ] Smoke: markets pages, trade ticket, redeem history, invoice seal, auth redirect
- [ ] Prod: merge `dev` → `main`, tag `*-prod`, set `API_URL` on prod deployments, manually run `deploy:prod`
- [ ] Confirm panel clean URLs (no `/fa` prefix) and landing `/fa` redirects

---

## Included from `main`

- Landing URL / API URL documentation updates
- Panel locale middleware (hide locale in URL + onboarding image asset)
- App header link updates tied to locale handling
