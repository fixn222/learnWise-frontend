# Builds the app, then serves the static files with `serve` on port 3000.
#
#   docker build --build-arg VITE_API_URL=https://api.example.com -t learnwise-frontend .
#   docker run -p 3000:3000 learnwise-frontend

# The same Node version as CI.
FROM node:26-alpine AS builder
WORKDIR /app

COPY package.json package-lock.json .npmrc ./
RUN npm ci

COPY . .

# Address of the backend, without /api. Vite writes it into the files while building,
# so setting it when the container starts has no effect.
ARG VITE_API_URL
RUN test -n "$VITE_API_URL" || { echo "Missing --build-arg VITE_API_URL=<backend address>"; exit 1; }
RUN VITE_API_URL="$VITE_API_URL" npm run build

FROM node:26-alpine AS runner
ENV NODE_ENV=production
WORKDIR /app

RUN npm install -g serve@14.2.8

COPY --from=builder /app/dist ./dist

USER node
EXPOSE 3000

# --single answers every unknown path with index.html, so links like /verify-email work.
CMD ["serve", "--single", "--listen", "3000", "dist"]
