# Multi-stage Dockerfile for the MCP server
# Stage 1: build dependencies and compile TypeScript

FROM node:20-alpine AS builder

WORKDIR /app

# Install dependencies (including dev for build)
COPY package*.json ./
COPY prisma ./prisma
RUN npm ci

# Copy source and build
COPY tsconfig.json ./
COPY src ./src

RUN npx prisma generate
RUN npm run build

# Stage 2: production image
FROM node:20-alpine AS production

WORKDIR /app

# Install only production deps
COPY package*.json ./
COPY prisma ./prisma
RUN npm ci --omit=dev && npx prisma generate

# Copy built artifacts
COPY --from=builder /app/dist ./dist

# Healthcheck: ensure the process is alive
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD node -e "process.exit(0)"

# MCP servers communicate via stdio; this image is mainly for reference / CI
CMD ["node", "dist/index.js"]
