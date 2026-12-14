# Stage 1: Build the React + Vite + TypeScript application
FROM node:22-slim AS builder

WORKDIR /app

# Install dependencies cleanly from lockfile for optimal layer caching
COPY package.json package-lock.json ./
RUN npm ci --include=dev

# Copy application source & static public assets, then compile
COPY . .
RUN npm run build

# Stage 2: Serve static production bundle via Nginx
FROM nginx:1.27-alpine

RUN rm -f /etc/nginx/conf.d/default.conf
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://127.0.0.1:80/health || exit 1

CMD ["nginx", "-g", "daemon off;"]
