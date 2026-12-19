# Multi-stage Docker build for deterministic render-diff CLI
# Build context: packages/cli (or root with -f packages/cli/Dockerfile packages/cli)
FROM node:20-slim AS base
RUN apt-get update && apt-get install -y \
    libgl1-mesa-glx libglib2.0-0 libnss3 libatk1.0-0 \
    libatk-bridge2.0-0 libcups2 libdrm2 libxkbcommon0 \
    libxcomposite1 libxdamage1 libxfixes3 libxrandr2 \
    libgbm1 libasound2 \
    && rm -rf /var/lib/apt/lists/*

# Install pnpm
RUN npm install -g pnpm@9

FROM base AS builder
WORKDIR /app
COPY package*.json ./
COPY pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile --omit=dev
COPY src ./src
COPY tsconfig.json ./
RUN pnpm run build

FROM base AS runtime
WORKDIR /app
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./
ENV PLAYWRIGHT_BROWSERS_PATH=/ms-playwright
RUN npx playwright install chromium --with-deps
ENTRYPOINT ["node", "dist/index.js"]