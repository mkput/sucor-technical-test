# Sucor Technical Test — REST API

Voucher management REST API built as part of a technical assessment.

---

## Tech Stack

| Layer              | Technology                  |
| ------------------ | --------------------------- |
| Language           | TypeScript                  |
| Runtime            | Bun                         |
| HTTP Framework     | Express v5                  |
| ORM                | Prisma                      |
| Database           | PostgreSQL 16               |
| Cache / Rate Limit | Redis 7 (ioredis)           |
| Auth               | JWT (jsonwebtoken)          |
| Logging            | Winston + Daily Rotate File |
| Validation         | Zod                         |
| Containerization   | Docker + Docker Compose     |

---

## Prerequisites

### Manual (local)

-   [Bun](https://bun.sh) >= 1.0
-   PostgreSQL >= 14
-   Redis >= 6

### Via Docker

-   [Docker](https://docs.docker.com/get-docker/) >= 24
-   Docker Compose plugin (`docker compose` — not `docker-compose`)

---

## Environment Variables

Copy `example.env` to `.env` and fill in the values:

```bash
cp example.env .env
```

| Variable              | Description                       | Example                                                      |
| --------------------- | --------------------------------- | ------------------------------------------------------------ |
| `DATABASE_URL`        | PostgreSQL connection string      | `postgres://user:pass@localhost:5432/dbname?sslmode=disable` |
| `SHADOW_DATABASE_URL` | Shadow DB for Prisma migrate dev  | same host, different DB name                                 |
| `PORT`                | Port the server listens on        | `3000`                                                       |
| `JWT_SECRET`          | Secret key for signing JWT tokens | any long random string                                       |
| `ENVIRONMENT`         | Runtime environment               | `dev` / `production`                                         |
| `ALLOWED_ORIGINS`     | CORS allowed origins              | `*` or `https://yourdomain.com`                              |
| `SERVICE_NAME`        | Service identifier for logs       | `base_project`                                               |
| `SERVICE_VERSION`     | Service version for logs          | `v0.0.1`                                                     |
| `REDIS_HOST`          | Redis hostname                    | `localhost`                                                  |
| `REDIS_PORT`          | Redis port                        | `6379`                                                       |
| `REDIS_USERNAME`      | Redis username                    | `default`                                                    |
| `REDIS_PASSWORD`      | Redis password                    | `secret`                                                     |
| `REDIS_DB`            | Redis database index              | `0`                                                          |

---

## Running Manually (Local)

### 1. Install dependencies

```bash
bun install
```

### 2. Set up environment

```bash
cp example.env .env
# Edit .env — set DATABASE_URL, REDIS_HOST, JWT_SECRET, etc.
```

### 3. Generate Prisma client

```bash
bun run migrate:generate
```

### 4. Run database migrations

```bash
bun run migrate:dev
```

### 5. (Optional) Seed initial data

```bash
bun run seed
```

### 6. Start the server

Development mode (hot-reload):

```bash
bun run dev -- --service=rest
```

Production mode:

```bash
bun run start -- --service=rest
```

The API will be available at `http://localhost:<PORT>`.

---

## Running via Docker

No local Bun, PostgreSQL, or Redis installation needed. Everything runs inside containers.

### 1. Clone the repository

```bash
git clone <repo-url>
cd sucor_techincal_test
```

### 2. (Optional) Override default values

The compose file ships with working defaults. To override sensitive values, create a `.env` file:

```bash
JWT_SECRET=your_secret_here
REDIS_PASSWORD=your_redis_password
```

> If no `.env` is present, the compose defaults are used and the service will still start correctly.

### 3. Build and start all services

```bash
docker compose up --build
```

This single command will:

1. Build the app image
2. Start PostgreSQL and Redis
3. Wait for both to be healthy
4. Run `prisma migrate deploy` automatically
5. Start the REST API server

### 4. Access the API

```
http://localhost:3001
```

### Useful Docker commands

```bash
# Run in background
docker compose up --build -d

# View app logs only
docker compose logs -f app

# Stop all services
docker compose down

# Stop and remove volumes (full reset)
docker compose down -v
```

### Port mapping

| Service    | Container port | Host port |
| ---------- | -------------- | --------- |
| App        | 3000           | **3001**  |
| PostgreSQL | 5432           | **5433**  |
| Redis      | 6379           | **6380**  |

> Host ports are shifted to avoid conflicts with locally running services.

---

## Running Tests via Docker

### If the containers are already running (`docker compose up`)

```bash
# Run all tests
docker compose exec app bun run test

# Unit tests only
docker compose exec app bun run test:unit

# Integration / concurrent tests only
docker compose exec app bun run test:integration
```

### If the containers are not running

```bash
docker compose run --rm app bun run test
```

`--rm` removes the temporary container automatically after the test run finishes.

| Scenario | Command |
|---|---|
| Containers already up | `docker compose exec app bun run test` |
| Containers not running | `docker compose run --rm app bun run test` |
