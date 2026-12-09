# Stage 1: Build the Vite + React + TypeScript + Tailwind static bundle
FROM node:22-alpine AS builder
WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm install

COPY . .
RUN npm run build

# Stage 2: Serve cleanly with lightweight Caddy on port 80
FROM caddy:2-alpine
WORKDIR /srv

COPY --from=builder /app/dist /srv
COPY Caddyfile /etc/caddy/Caddyfile

EXPOSE 80
