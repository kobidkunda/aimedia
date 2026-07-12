FROM node:22-alpine
WORKDIR /app
COPY package.json pnpm-workspace.yaml tsconfig.base.json ./
COPY applications/worker-media/package.json applications/worker-media/package.json
COPY packages packages
COPY applications/worker-media applications/worker-media
RUN corepack enable && pnpm install --frozen-lockfile=false && pnpm --filter @iss/worker-media build
CMD ["pnpm", "--filter", "@iss/worker-media", "start"]
