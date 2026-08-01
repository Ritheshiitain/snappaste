# ──────────────────────────────────────────────────────────────
# Stage 1: Builder — install deps and build the Vite app
# ──────────────────────────────────────────────────────────────
FROM node:20-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

# ──────────────────────────────────────────────────────────────
# Stage 2: Runner — serve dist/ via Nginx
# ──────────────────────────────────────────────────────────────
FROM nginx:stable-alpine AS runner

# Replace the default Nginx config with ours
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Remove the default nginx config to avoid conflicts
RUN rm -f /etc/nginx/conf.d/default.conf.orig

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
