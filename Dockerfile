# Multi-stage Dockerfile for Next.js application

# Builder stage: install deps and build
FROM public.ecr.aws/docker/library/node:20-alpine AS builder

WORKDIR /app

# Install system dependencies needed for native modules
RUN apk add --no-cache \
    python3 \
    make \
    g++ \
    libc6-compat

# Install dependencies (including dev for build)
COPY package.json package-lock.json* ./
RUN npm install --legacy-peer-deps || npm install

# Copy source and build
COPY . .

# Set environment variables for the build
ENV NEXT_TELEMETRY_DISABLED=1
ENV NODE_ENV=production

# Build the application
RUN npm run build

# Prune devDependencies to keep only production deps
RUN npm prune --production || true

# Runner stage: smaller runtime image
FROM public.ecr.aws/docker/library/node:20-alpine AS runner

WORKDIR /app

# Install runtime dependencies
RUN apk add --no-cache libc6-compat

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=

# Create non-root user for security
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# Copy built app, production deps and public files from builder stage
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/public ./public

# Change ownership to non-root user
RUN chown -R nextjs:nodejs /app
USER nextjs

EXPOSE 3000

# Default to using the start script defined in package.json
CMD ["npm", "run", "start"]
