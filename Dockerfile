
# Multi-stage Dockerfile for Next.js application

# Builder stage: install deps and build
FROM public.ecr.aws/docker/library/node:22.20.0-alpine3.22 AS builder

WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y \
    python3 \
    make \
    g++ \
    && rm -rf /var/lib/apt/lists/*

# Install dependencies (including dev for build)
RUN rm -rf node_modules package-lock.json
COPY package.json ./

# Clear npm cache and install with rebuild
RUN npm cache clean --force
RUN npm install --loglevel verbose --legacy-peer-deps || npm install

# Force rebuild of native modules
RUN npm rebuild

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
FROM public.ecr.aws/docker/library/node:22.20.0-alpine3.22 AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

# Create non-root user for security
RUN groupadd --system --gid 1001 nodejs
RUN useradd --system --uid 1001 nextjs

# Copy built app, production deps and public files from builder stage
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/public ./public

# Change ownership to non-root user
RUN chown -R nextjs:nodejs /app
USER nextjs

ENV PORT=3000
EXPOSE 3000

# Default to using the start script defined in package.json
CMD ["npm","--loglevel" ,"verbose", "run", "start"]