FROM node:22-alpine
WORKDIR /app
COPY package.json pnpm-workspace.yaml tsconfig.base.json ./
COPY applications/worker-generation/package.json applications/worker-generation/package.json
COPY packages packages
COPY applications/worker-generation applications/worker-generation
RUN corepack enable && pnpm install --frozen-lockfile=false && pnpm --filter @iss/worker-generation build
CMD ["pnpm", "--filter", "@iss/worker-generation", "start"]
