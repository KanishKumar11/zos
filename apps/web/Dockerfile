# Web Dockerfile
FROM node:24-alpine AS base
RUN corepack enable && corepack prepare pnpm@9.7.0 --activate
WORKDIR /repo
# Every workspace manifest is needed for --frozen-lockfile to accept the lockfile.
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY packages/shared/package.json ./packages/shared/package.json
COPY apps/api/package.json ./apps/api/package.json
COPY apps/web/package.json ./apps/web/package.json

FROM base AS builder
# Override any NODE_ENV build-arg so devDependencies (tsc, etc.) are installed
ENV NODE_ENV=development

# Promote NEXT_PUBLIC_* build-args to ENV so Next.js bakes them in at compile time
ARG NEXT_PUBLIC_API_BASE_URL
ARG NEXT_PUBLIC_APP_NAME
ENV NEXT_PUBLIC_API_BASE_URL=$NEXT_PUBLIC_API_BASE_URL \
    NEXT_PUBLIC_APP_NAME=$NEXT_PUBLIC_APP_NAME

RUN pnpm install --frozen-lockfile --ignore-scripts --filter "@agency/web..."
COPY tsconfig.base.json ./
COPY packages/shared ./packages/shared
COPY apps/web ./apps/web
# Switch to production NODE_ENV for the actual Next.js build (devDeps already installed)
ENV NODE_ENV=production
RUN pnpm --filter @agency/shared build
RUN pnpm --filter @agency/web build
# Build cache is not needed at runtime
RUN rm -rf apps/web/.next/cache

FROM base AS prod-deps
RUN pnpm install --prod --frozen-lockfile --ignore-scripts --filter "@agency/web..."

# --- Runtime stage ---
FROM node:24-alpine AS runner
# Patch OS packages and drop the package managers: the app runs with plain `node`, and their
# bundled copies of tar, cross-spawn, etc. fail the image scan.
RUN apk upgrade --no-cache \
    && rm -rf /usr/local/lib/node_modules /usr/local/bin/npm /usr/local/bin/npx \
       /usr/local/bin/corepack /usr/local/bin/yarn /usr/local/bin/yarnpkg /opt/yarn-*
ENV NODE_ENV=production

WORKDIR /app
COPY --from=prod-deps /repo/node_modules ./node_modules
COPY --from=prod-deps /repo/packages/shared ./packages/shared
COPY --from=prod-deps /repo/apps/web ./apps/web
COPY --from=builder /repo/packages/shared/dist ./packages/shared/dist
COPY --from=builder /repo/apps/web/next.config.js ./apps/web/next.config.js
COPY --from=builder /repo/apps/web/.next ./apps/web/.next
COPY --from=builder /repo/apps/web/public ./apps/web/public

WORKDIR /app/apps/web
EXPOSE 3000
CMD ["node", "node_modules/next/dist/bin/next", "start", "-p", "3000"]
