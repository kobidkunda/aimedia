FROM node:22-alpine
WORKDIR /app
COPY package.json pnpm-workspace.yaml tsconfig.base.json ./
COPY applications/worker-system/package.json applications/worker-system/package.json
COPY packages packages
COPY applications/worker-system applications/worker-system
RUN corepack enable && pnpm install --frozen-lockfile=false && pnpm --filter @iss/worker-system build
CMD ["pnpm", "--filter", "@iss/worker-system", "start"]
