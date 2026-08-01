# ──────────────────────────────────────────────────────────────
# Stage 1: Builder
# ──────────────────────────────────────────────────────────────
FROM node:20-alpine AS builder

# openssl is required by Prisma on Alpine Linux
RUN apk add --no-cache openssl

WORKDIR /app

# Install dependencies first (better layer caching)
COPY package*.json ./
COPY prisma ./prisma/
RUN npm ci

# Generate Prisma Client at BUILD TIME
# This bakes the generated client into the image so the runtime
# does not need to run prisma generate
RUN npx prisma generate

# Copy source and compile TypeScript
COPY . .
RUN npm run build

# ──────────────────────────────────────────────────────────────
# Stage 2: Runner
# ──────────────────────────────────────────────────────────────
FROM node:20-alpine AS runner

# openssl required by the Prisma query engine binary at runtime
RUN apk add --no-cache openssl

WORKDIR /app
ENV NODE_ENV=production

# Copy only what is needed to run the server
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/package.json ./package.json

# Render dynamically assigns a PORT, we expose 4000 just as documentation
EXPOSE 4000

# Run the start script which includes database migrations and starting the server
CMD ["npm", "start"]
