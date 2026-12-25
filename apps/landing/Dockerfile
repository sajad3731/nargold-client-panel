# syntax=docker/dockerfile:1

FROM node:20-alpine AS builder
ARG NODE_OPTIONS=--max-old-space-size=2048
ENV NODE_OPTIONS=$NODE_OPTIONS

# NEXT_PUBLIC_* are baked into the Next.js client bundle at build time.
# Always pass these via --build-arg from CI (never rely on committed .env).
ARG NEXT_PUBLIC_API_URL
ARG NEXT_PUBLIC_PANEL_URL
ARG NEXT_PUBLIC_BASE_URL
ARG NEXT_PUBLIC_BLOG_URL
# Optional: parent domain for the referral cookie. Empty behaves like unset.
ARG NEXT_PUBLIC_COOKIE_DOMAIN
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL \
    NEXT_PUBLIC_PANEL_URL=$NEXT_PUBLIC_PANEL_URL \
    NEXT_PUBLIC_BASE_URL=$NEXT_PUBLIC_BASE_URL \
    NEXT_PUBLIC_BLOG_URL=$NEXT_PUBLIC_BLOG_URL \
    NEXT_PUBLIC_COOKIE_DOMAIN=$NEXT_PUBLIC_COOKIE_DOMAIN

RUN test -n "$NEXT_PUBLIC_API_URL" || (echo "NEXT_PUBLIC_API_URL build-arg is required" && exit 1)
RUN test -n "$NEXT_PUBLIC_PANEL_URL" || (echo "NEXT_PUBLIC_PANEL_URL build-arg is required" && exit 1)

RUN npm install -g pnpm@8.15.0

WORKDIR /app

# Lockfile-only: fully cacheable, re-runs only when pnpm-lock.yaml changes
COPY pnpm-lock.yaml ./
RUN --mount=type=cache,id=pnpm-store,target=/pnpm/store \
    pnpm fetch --store-dir=/pnpm/store

# Full source, then link offline from the fetched store (no network)
COPY package.json pnpm-workspace.yaml turbo.json tsconfig.json ./
COPY apps/landing ./apps/landing
COPY libs ./libs

# Drop any env files from the build context so they cannot override build-args
RUN rm -f apps/landing/.env apps/landing/.env.* \
 && printf '%s\n' \
      "NEXT_PUBLIC_API_URL=${NEXT_PUBLIC_API_URL}" \
      "NEXT_PUBLIC_PANEL_URL=${NEXT_PUBLIC_PANEL_URL}" \
      "NEXT_PUBLIC_BASE_URL=${NEXT_PUBLIC_BASE_URL}" \
      "NEXT_PUBLIC_BLOG_URL=${NEXT_PUBLIC_BLOG_URL}" \
      "NEXT_PUBLIC_COOKIE_DOMAIN=${NEXT_PUBLIC_COOKIE_DOMAIN}" \
      > apps/landing/.env.production

RUN --mount=type=cache,id=pnpm-store,target=/pnpm/store \
    pnpm install --frozen-lockfile --offline --store-dir=/pnpm/store

# Pre-create Turbo log dirs: parallel mkdir under Docker Desktop often fails with
# EINTR ("Interrupted system call") and aborts the whole build.
ENV TURBO_TELEMETRY_DISABLED=1
# Turbopack writes its build filesystem cache to .next/cache (on by default
# since Next 16.3). Docker layers start clean, so mount it to carry the cache
# between builds. Cache mounts are not baked into the image layer.
RUN --mount=type=cache,id=next-cache-landing,target=/app/apps/landing/.next/cache \
    mkdir -p \
      .turbo \
      apps/landing/.turbo \
      libs/uikit/.turbo \
      libs/i18n/.turbo \
      libs/utils/.turbo \
      libs/data/.turbo \
 && pnpm turbo run build --filter=landing --no-daemon

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
RUN addgroup --system --gid 1001 nodejs \
 && adduser --system --uid 1001 nextjs
COPY --from=builder --chown=nextjs:nodejs /app/apps/landing/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/apps/landing/.next/static ./apps/landing/.next/static
COPY --from=builder --chown=nextjs:nodejs /app/apps/landing/public ./apps/landing/public
USER nextjs
EXPOSE 3000
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"
CMD ["node", "apps/landing/server.js"]
