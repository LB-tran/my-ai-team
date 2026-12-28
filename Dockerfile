# syntax=docker/dockerfile:1

# ============================================================================
# Tầng 1 — build: cài đủ devDependencies, sinh Prisma client, build client và server.
# ============================================================================
FROM node:22-bookworm-slim AS build
WORKDIR /app
# openssl: Prisma CLI (migrate) cần thư viện OpenSSL trên image slim.
RUN apt-get update \
 && apt-get install -y --no-install-recommends openssl ca-certificates \
 && rm -rf /var/lib/apt/lists/*
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# Script build gồm: prisma generate -> vite build (dist/client) -> esbuild (dist/server/index.js).
RUN npm run build

# ============================================================================
# Tầng 2 — migrate: image chạy một lần để áp dụng migration CSDL.
# Dựa trên tầng build nên có đủ devDependencies, prisma/, prisma.config.ts và mocks/.
# Biến DATABASE_URL được truyền từ docker-compose.yml.
# ============================================================================
FROM build AS migrate
WORKDIR /app
# Chạy bằng user "node" (không phải root). Mã nguồn do root sở hữu nhưng user node chỉ cần đọc.
# Đã chạy thử trong môi trường phát triển (Docker 29, Compose v5, 17/12/2026), chưa chạy trên máy chủ thật. Nếu migrate lỗi quyền ghi, xem docs/TRIEN_KHAI.md, mục 9.
USER node
CMD ["npx", "prisma", "migrate", "deploy"]

# ============================================================================
# Tầng 3 — runtime (image cuối, mặc định khi build không chỉ định target).
# Chỉ chứa dependencies sản xuất và thư mục dist/.
# ============================================================================
FROM node:22-bookworm-slim AS runtime
ENV NODE_ENV=production
WORKDIR /app
RUN apt-get update \
 && apt-get install -y --no-install-recommends openssl ca-certificates \
 && rm -rf /var/lib/apt/lists/*
COPY package.json package-lock.json ./
RUN npm ci --omit=dev \
 && npm cache clean --force
COPY --from=build /app/dist ./dist
# Thư mục gốc root sở hữu mã; user "node" (không phải root) chỉ đọc và chạy.
USER node
ENV PORT=3000
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:' + (process.env.PORT || 3000) + '/api/healthz').then((r) => process.exit(r.ok ? 0 : 1), () => process.exit(1))"
CMD ["node", "dist/server/index.js"]
