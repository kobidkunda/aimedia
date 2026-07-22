FROM mcr.microsoft.com/playwright:v1.58.2-noble

WORKDIR /app

RUN corepack enable \
  && apt-get update \
  && apt-get install -y --no-install-recommends \
    ffmpeg \
    fonts-noto-core \
    fonts-noto-color-emoji \
    ca-certificates \
  && rm -rf /var/lib/apt/lists/*

COPY package.json pnpm-workspace.yaml tsconfig.base.json pnpm-lock.yaml ./
COPY applications/worker-media/package.json applications/worker-media/package.json
COPY packages packages
COPY applications/worker-media applications/worker-media

RUN pnpm install --frozen-lockfile \
  && pnpm --filter @iss/worker-media build

CMD ["pnpm", "--filter", "@iss/worker-media", "start"]
