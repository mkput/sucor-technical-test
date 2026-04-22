FROM oven/bun:1-alpine
WORKDIR /app

# Install dependencies first (layer cache)
COPY package.json bun.lockb ./
RUN bun install --frozen-lockfile

# Copy source
COPY . .

# Generate Prisma client (generated/ is gitignored, must be built here)
RUN bunx prisma generate

EXPOSE 3000

# Run migrations then start the REST server
CMD ["sh", "-c", "bunx prisma migrate deploy && bun run seed && exec bun run ./src/index.ts --service=rest"]
