FROM node:22-alpine
WORKDIR /app
COPY package.json pnpm-workspace.yaml tsconfig.base.json ./
COPY applications/mock-openai/package.json applications/mock-openai/package.json
COPY applications/mock-openai/tsconfig.json applications/mock-openai/tsconfig.json
COPY applications/mock-openai/src applications/mock-openai/src
COPY applications/mock-openai/static applications/mock-openai/static
RUN corepack enable && pnpm install --frozen-lockfile=false && pnpm --filter @iss/mock-openai build
USER node
EXPOSE 4000
HEALTHCHECK --interval=10s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://127.0.0.1:4000/health || exit 1
CMD ["node", "applications/mock-openai/dist/index.js"]
