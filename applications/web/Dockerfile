FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json pnpm-workspace.yaml tsconfig.base.json ./
COPY applications/web/package.json applications/web/package.json
COPY packages packages
RUN corepack enable && pnpm install --frozen-lockfile=false

FROM deps AS build
COPY applications/web applications/web
RUN pnpm --filter @iss/web build

FROM node:22-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/applications/web/.next/standalone ./
COPY --from=build /app/applications/web/.next/static applications/web/.next/static
EXPOSE 3000
CMD ["node", "applications/web/server.js"]
