# Stage 1: Install dependencies and build the application
FROM node:20-alpine AS builder
WORKDIR /app

# Install dependencies
COPY web/package*.json ./
RUN npm install --legacy-peer-deps

# Copy web source files and build
COPY web/ ./
RUN npm run build

# Stage 2: Production runner
FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production

# Copy necessary build artifacts from builder stage
COPY --from=builder /app/package*.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public

EXPOSE 5000 10000 3000

# Start Next.js using the PORT provided by Render (defaults to 5000)
CMD ["sh", "-c", "npx next start -p ${PORT:-5000}"]
