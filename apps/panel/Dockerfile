# syntax=docker/dockerfile:1
FROM node:20-alpine AS builder
ARG NODE_OPTIONS=--max-old-space-size=2048
ENV NODE_OPTIONS=$NODE_OPTIONS
ENV TURBO_TELEMETRY_DISABLED=1
# NEXT_PUBLIC_* are baked into the Next.js client bundle at build time.
# Always pass these via --build-arg from CI (never rely on committed .env).
ARG NEXT_PUBLIC_API_URL
ARG NEXT_PUBLIC_LANDING_URL
ARG NEXT_PUBLIC_BASE_URL
# Optional. Parent domain the `nargold_session` presence-marker cookie is scoped
# to (e.g. `example.com`) so the landing site can see a panel session. Empty keeps
# the cookie host-only.
ARG NEXT_PUBLIC_COOKIE_DOMAIN
ARG NEXT_PUBLIC_SENTRY_DSN
# Sentry/Bugsink kill switch. Off by default — including production. Set to "1"
# to send events. Anything other than "1" skips Sentry.init in all runtimes.
ARG NEXT_PUBLIC_ENABLE_SENTRY=0
# Release identity. CI passes CI_COMMIT_TAG. `scripts/build-sw.mjs` stamps it
# into public/sw.js, and that byte change is the ONLY thing that lets an open
# tab detect a new deploy — if it stops varying per build, update detection
# silently dies.
ARG NEXT_PUBLIC_APP_VERSION=dev
# Service worker kill switch. Off by default; set to "1" for real images.
# Anything other than "1" makes lib/pwa/use-service-worker.ts actively
# unregister every worker and drop every `nargold-*` cache on next load, so a
# bad worker can be pulled with one build-arg instead of a code change.
ARG NEXT_PUBLIC_ENABLE_SW=0
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL \
    NEXT_PUBLIC_LANDING_URL=$NEXT_PUBLIC_LANDING_URL \
    NEXT_PUBLIC_BASE_URL=$NEXT_PUBLIC_BASE_URL \
    NEXT_PUBLIC_COOKIE_DOMAIN=$NEXT_PUBLIC_COOKIE_DOMAIN \
    NEXT_PUBLIC_SENTRY_DSN=$NEXT_PUBLIC_SENTRY_DSN \
    NEXT_PUBLIC_ENABLE_SENTRY=$NEXT_PUBLIC_ENABLE_SENTRY \
    NEXT_PUBLIC_APP_VERSION=$NEXT_PUBLIC_APP_VERSION \
    NEXT_PUBLIC_ENABLE_SW=$NEXT_PUBLIC_ENABLE_SW
RUN test -n "$NEXT_PUBLIC_API_URL" || (echo "NEXT_PUBLIC_API_URL build-arg is required" && exit 1)
RUN test -n "$NEXT_PUBLIC_LANDING_URL" || (echo "NEXT_PUBLIC_LANDING_URL build-arg is required" && exit 1)
RUN npm install -g pnpm@8.15.0
WORKDIR /app
# Lockfile-only: fully cacheable, re-runs only when pnpm-lock.yaml changes
COPY pnpm-lock.yaml ./
RUN --mount=type=cache,id=pnpm-store,target=/pnpm/store \
    pnpm fetch --store-dir=/pnpm/store
# Full source, then link offline from the fetched store (no network)
COPY package.json pnpm-workspace.yaml turbo.json tsconfig.json ./
COPY apps/panel ./apps/panel
COPY libs ./libs
# Drop any env files from the build context so they cannot override build-args
RUN rm -f apps/panel/.env apps/panel/.env.* \
 && printf '%s\n' \
      "NEXT_PUBLIC_API_URL=${NEXT_PUBLIC_API_URL}" \
      "NEXT_PUBLIC_LANDING_URL=${NEXT_PUBLIC_LANDING_URL}" \
      "NEXT_PUBLIC_BASE_URL=${NEXT_PUBLIC_BASE_URL}" \
      "NEXT_PUBLIC_COOKIE_DOMAIN=${NEXT_PUBLIC_COOKIE_DOMAIN}" \
      "NEXT_PUBLIC_SENTRY_DSN=${NEXT_PUBLIC_SENTRY_DSN}" \
      "NEXT_PUBLIC_ENABLE_SENTRY=${NEXT_PUBLIC_ENABLE_SENTRY}" \
      > apps/panel/.env.production
RUN --mount=type=cache,id=pnpm-store,target=/pnpm/store \
    pnpm install --frozen-lockfile --offline --store-dir=/pnpm/store
# Pre-create Turbo log dirs: parallel mkdir under Docker Desktop often fails with
# EINTR ("Interrupted system call") and aborts the whole build.
# Turbopack writes its build filesystem cache to .next/cache (on by default
# since Next 16.3). Docker layers start clean, so mount it to carry the cache
# between builds. Cache mounts are not baked into the image layer.
RUN --mount=type=cache,id=next-cache-panel,target=/app/apps/panel/.next/cache \
    mkdir -p \
      .turbo \
      apps/panel/.turbo \
      libs/uikit/.turbo \
      libs/i18n/.turbo \
      libs/utils/.turbo \
      libs/data/.turbo \
 && pnpm turbo run build --filter=panel --no-daemon
FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
# Runtime API URL (K8s/docker -e). Overrides build-time NEXT_PUBLIC_API_URL via layout script.
# Example: -e API_URL=https://example.com
ARG NEXT_PUBLIC_API_URL
ENV API_URL=${NEXT_PUBLIC_API_URL}
ENV NEXT_PUBLIC_API_URL=${NEXT_PUBLIC_API_URL}
RUN addgroup --system --gid 1001 nodejs \
 && adduser --system --uid 1001 nextjs
COPY --from=builder --chown=nextjs:nodejs /app/apps/panel/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/apps/panel/.next/static ./apps/panel/.next/static
COPY --from=builder --chown=nextjs:nodejs /app/apps/panel/public ./apps/panel/public
USER nextjs
EXPOSE 3001
ENV PORT=3001
ENV HOSTNAME="0.0.0.0"
CMD ["node", "apps/panel/server.js"]
