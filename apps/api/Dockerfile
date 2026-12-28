# API Dockerfile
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
RUN pnpm install --frozen-lockfile --ignore-scripts --filter "@agency/api..."
COPY tsconfig.base.json ./
COPY packages/shared ./packages/shared
COPY apps/api ./apps/api
# Switch to production NODE_ENV for the actual build (devDeps already installed)
ENV NODE_ENV=production
RUN pnpm --filter @agency/shared build
RUN pnpm --filter @agency/api build

FROM base AS prod-deps
RUN pnpm install --prod --frozen-lockfile --ignore-scripts --filter "@agency/api..."

# --- Runtime stage ---
FROM node:24-alpine AS runner
WORKDIR /app

# Patch OS packages, add Chromium for PDFs, and drop the package managers: the app runs with
# plain `node`, and their bundled copies of tar, cross-spawn, etc. fail the image scan.
RUN apk upgrade --no-cache \
    && apk add --no-cache chromium nss freetype harfbuzz ca-certificates ttf-freefont \
    && rm -rf /usr/local/lib/node_modules /usr/local/bin/npm /usr/local/bin/npx \
       /usr/local/bin/corepack /usr/local/bin/yarn /usr/local/bin/yarnpkg /opt/yarn-*
ENV PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium-browser

ENV NODE_ENV=production
COPY --from=prod-deps /repo/node_modules ./node_modules
COPY --from=prod-deps /repo/packages/shared ./packages/shared
COPY --from=prod-deps /repo/apps/api ./apps/api
COPY --from=builder /repo/packages/shared/dist ./packages/shared/dist
COPY --from=builder /repo/apps/api/dist ./apps/api/dist

EXPOSE 4000
CMD ["node", "apps/api/dist/main.js"]
