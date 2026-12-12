
FROM node:22-bookworm-slim AS base

RUN apt-get update -y \
    && apt-get install -y openssl ca-certificates \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Dependencies
FROM base AS deps

COPY package.json package-lock.json ./
RUN npm ci


# Build
FROM base AS builder

COPY --from=deps /app/node_modules ./node_modules

COPY package.json package-lock.json ./
COPY prisma ./prisma
COPY prisma.config.ts ./
COPY tsconfig.json ./
COPY src ./src

ENV DATABASE_URL="postgresql://build:build@localhost:5432/build"

RUN npx prisma generate
RUN npm run build


# Production runtime
FROM base AS runner

ENV NODE_ENV=production
ENV PORT=8000
ENV UPLOAD_DIR=uploads

COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/prisma.config.ts ./
COPY --from=builder /app/package.json ./

RUN mkdir -p /app/uploads

EXPOSE 8000

CMD ["sh", "-c", "npx prisma migrate deploy && node dist/server.js"]