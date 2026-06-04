# CrossBorder Scout API — production image (api only)
FROM node:20-alpine AS builder

WORKDIR /app

COPY package.json package-lock.json ./
COPY packages/shared/package.json packages/shared/
COPY backend/package.json backend/

RUN npm ci --workspace=packages/shared --workspace=backend --include-workspace-root

COPY packages/shared ./packages/shared
COPY backend ./backend

RUN npm run build -w @crossborder-scout/shared && npm run build -w backend

FROM node:20-alpine AS runner

WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000

COPY package.json package-lock.json ./
COPY packages/shared/package.json packages/shared/
COPY backend/package.json backend/

RUN npm ci --workspace=packages/shared --workspace=backend --include-workspace-root --omit=dev

COPY --from=builder /app/packages/shared/dist ./packages/shared/dist
COPY --from=builder /app/backend/dist ./backend/dist
COPY backend/.env.example ./backend/.env.example

RUN mkdir -p data/feedback data/events

EXPOSE 3000

WORKDIR /app/backend
CMD ["node", "dist/index.js"]
