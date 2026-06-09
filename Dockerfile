# Multi-stage Dockerfile for Next.js application
# Builder stage: install deps and build
# FROM node:20-alpine AS builder
FROM public.ecr.aws/docker/library/node:20-alpine AS runner

WORKDIR /app

# Install dependencies (including dev for build)
COPY package.json package-lock.json* ./
RUN npm install --legacy-peer-deps || npm install

# Copy source and build
COPY . .
RUN npm run build

# Prune devDependencies to keep only production deps
RUN npm prune --production || true

# Runner stage: smaller runtime image
# FROM node:20-alpine AS runner
FROM public.ecr.aws/docker/library/node:20-alpine AS runner

WORKDIR /app
ENV NODE_ENV=production

# Copy built app, production deps and public files
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/public ./public

EXPOSE 3000

# Default to using the start script defined in package.json
CMD ["npm", "run", "start"]
