FROM node:20-slim AS frontend-build
WORKDIR /app/frontend
COPY frontend/package.json ./
RUN if [ -f package-lock.json ]; then npm ci; else npm install; fi
COPY frontend/ ./
RUN npm run build

FROM node:20-slim AS backend-deps
WORKDIR /app/backend
RUN apt-get update && apt-get install -y --no-install-recommends dumb-init openssl ca-certificates curl && rm -rf /var/lib/apt/lists/*
COPY backend/package.json ./
RUN if [ -f package-lock.json ]; then npm ci --omit=dev; else npm install --omit=dev; fi
COPY backend/ ./
RUN npx prisma generate

FROM node:20-slim AS production
RUN apt-get update && apt-get install -y --no-install-recommends dumb-init openssl ca-certificates curl && rm -rf /var/lib/apt/lists/*
RUN addgroup --system appgroup && adduser --system --ingroup appgroup appuser
WORKDIR /app

COPY --from=backend-deps /app/backend ./backend
COPY --from=frontend-build /app/frontend/dist ./frontend/dist

RUN chown -R appuser:appgroup /app
USER appuser

EXPOSE 3001

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD curl -f http://localhost:3001/api/health || exit 1

CMD ["sh", "-c", "cd backend && npx prisma db push --accept-data-loss 2>/dev/null || (npx prisma migrate dev --name init --create-only && npx prisma db push --accept-data-loss) && dumb-init node server.js"]