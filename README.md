# Acme Platform — Microservices Reference Project

A production-style microservices reference implementation built with **Spring Boot 3.3 / Java 17** on the backend and a premium dark **React + Vite + TypeScript** admin console on the frontend.

The project models a generic admin / e-commerce domain (orders, products, customers) and demonstrates:

- A multi-module Maven backend with seven services
- Service discovery via **Netflix Eureka**
- A unified entrypoint via **Spring Cloud Gateway** with JWT propagation
- Stateless authentication with **JWT (HS256)**
- One **PostgreSQL** schema per service
- Asynchronous, event-driven workflows over **RabbitMQ**
- A lightweight **Saga orchestrator** with explicit compensation
- **OpenAPI / Swagger UI** on every service
- **Spring Boot Actuator** health and info endpoints
- A polished SaaS-grade admin frontend (dark theme, Framer Motion, Recharts, TanStack Query)
- Full container orchestration via **docker-compose**
- A **GitHub Actions** matrix pipeline that builds every service in parallel

> ⚠️ This project is intentionally **stack-faithful** rather than minimal. Every service is a real Spring Boot app and the frontend is a real Vite SPA — no mock layers.

---

## Repository layout

```
project/
├── backend/                       Maven multi-module reactor
│   ├── pom.xml                    Parent POM (Spring Boot + Spring Cloud BOM)
│   ├── discovery-server/          Eureka registry (8761)
│   ├── api-gateway/               Spring Cloud Gateway + JWT filter (8080)
│   ├── auth-service/              JWT issuer, BCrypt users (8081)
│   ├── user-service/              Customer directory (8082)
│   ├── product-service/           Catalog (8083)
│   ├── order-service/             Order saga + RabbitMQ publisher (8084)
│   └── notification-service/      RabbitMQ consumer + notification feed (8085)
├── frontend/                      React + Vite + TS admin SPA
│   ├── src/
│   │   ├── api/                   TanStack Query hooks per resource
│   │   ├── components/            UI primitives, layout, widgets
│   │   ├── lib/                   Axios client, auth context, utilities
│   │   └── pages/                 Login, Dashboard, Orders, Products, …
│   ├── Dockerfile                 Multi-stage build → nginx
│   └── nginx.conf                 SPA fallback + /api proxy to gateway
├── infra/
│   └── postgres/init.sql          Creates one DB per service
├── docker-compose.yml             Brings up the whole platform
├── .github/workflows/ci.yml       CI: per-service Maven matrix + frontend build
├── .env.example
└── README.md (this file)
```

---

## Architecture

```
                   ┌───────────────┐
                   │   Frontend    │  React + Vite + nginx (port 3000)
                   └──────┬────────┘
                          │  HTTP
                          ▼
                   ┌───────────────┐
                   │  api-gateway  │  Spring Cloud Gateway (8080) ── JWT filter
                   └──────┬────────┘
        ┌─────────────────┼──────────────────────────────┐
        ▼                 ▼                              ▼
 ┌───────────────┐ ┌───────────────┐  ┌───────────────┐  ┌───────────────────┐
 │ auth-service  │ │ user-service  │  │ product-svc   │  │   order-service   │
 │ JWT issuance  │ │ customers DB  │  │ catalog DB    │  │ saga + publisher  │
 └───────┬───────┘ └───────┬───────┘  └───────┬───────┘  └─────────┬─────────┘
         │                 │                  │                    │ AMQP
         ▼                 ▼                  ▼                    ▼
   ┌──────────┐    ┌──────────────┐    ┌──────────────┐   ┌──────────────────┐
   │ Postgres │    │   Postgres   │    │   Postgres   │   │     RabbitMQ     │
   └──────────┘    └──────────────┘    └──────────────┘   │ exchange:        │
                                                          │ order.events     │
                                                          └────────┬─────────┘
                                                                   │
                                                                   ▼
                                                      ┌────────────────────────┐
                                                      │  notification-service  │
                                                      │  consumer + feed API   │
                                                      └────────────────────────┘

  All Spring services register themselves with the discovery-server (Eureka, port 8761).
```

### Order Saga

The order workflow is orchestrated explicitly in `OrderSagaOrchestrator`:

```
PENDING ─► PAYMENT_PROCESSING ─► PAID ─► FULFILLED
                              └► PAYMENT_FAILED ─► CANCELLED   (compensation)
```

Each transition emits a domain event (`CREATED`, `PAYMENT_REQUESTED`, `PAID`, `FULFILLED`, `PAYMENT_FAILED`, `CANCELLED`) to the topic exchange `order.events`. The notification-service binds a queue to `order.*` and persists each event to its feed.

For demo purposes the simulated payment step rejects any order with a total greater than **$5,000**, exercising the compensating path.

---

## Ports

| Service              | Port  | Purpose                      |
| -------------------- | ----- | ---------------------------- |
| frontend             | 3000  | nginx-served SPA             |
| api-gateway          | 8080  | Public HTTP entrypoint       |
| auth-service         | 8081  | `/api/auth/*`                |
| user-service         | 8082  | `/api/users/*`               |
| product-service      | 8083  | `/api/products/*`            |
| order-service        | 8084  | `/api/orders/*`              |
| notification-service | 8085  | `/api/notifications/*`       |
| discovery-server     | 8761  | Eureka registry & dashboard  |
| postgres             | 5432  | All service databases        |
| rabbitmq             | 5672  | AMQP                         |
| rabbitmq mgmt UI     | 15672 | `guest / guest`              |

---

## Default credentials

Seeded automatically on first boot of `auth-service`:

| Field    | Value                          |
| -------- | ------------------------------ |
| Email    | `admin@acme.io`                |
| Password | `Admin12345!`                  |
| Role     | `ADMIN`                        |

---

## Environment variables

Copy `.env.example` to `.env` and adjust if needed. The defaults work out of the box with docker-compose.

| Variable             | Default                                       | Description                  |
| -------------------- | --------------------------------------------- | ---------------------------- |
| `POSTGRES_USER`      | `acme`                                        | Shared Postgres username     |
| `POSTGRES_PASSWORD`  | `acme`                                        | Shared Postgres password     |
| `RABBITMQ_USERNAME`  | `guest`                                       | RabbitMQ username            |
| `RABBITMQ_PASSWORD`  | `guest`                                       | RabbitMQ password            |
| `JWT_SECRET`         | demo string                                   | HMAC secret for JWT signing  |
| `JWT_EXPIRATION_MS`  | `86400000`                                    | Token lifetime (ms)          |
| `EUREKA_URL`         | `http://discovery-server:8761/eureka/`        | Eureka registration URL      |
| `VITE_API_BASE_URL`  | `/api`                                        | Frontend API base URL        |

> ⚠️ **Always** replace `JWT_SECRET` with a long, random string before deploying anywhere real.

---

## Running with Docker (recommended)

### Prerequisites

- Docker 24+
- docker-compose v2+
- ~4 GB free RAM

### Boot the entire platform

```bash
cd project
docker compose up --build
```

The first build downloads Maven and Node dependencies and may take several minutes. Subsequent runs are cached.

Once the stack is healthy:

| URL                                  | What you get                              |
| ------------------------------------ | ----------------------------------------- |
| http://localhost:3000                | Admin console (login, dashboard, …)       |
| http://localhost:8080/swagger-ui.html| Gateway-routed Swagger discovery          |
| http://localhost:8081/swagger-ui.html| auth-service API docs                     |
| http://localhost:8082..8085/swagger-ui.html | other services' docs               |
| http://localhost:8761                | Eureka dashboard                          |
| http://localhost:15672               | RabbitMQ management UI (`guest/guest`)    |

### Tear down

```bash
docker compose down              # keep data
docker compose down -v           # also drop the postgres volume
```

---

## Running locally without Docker

### Prerequisites

- JDK 17 (Temurin recommended)
- Maven 3.9+
- Node 20+
- A local Postgres 16 with a user `acme/acme`
- A local RabbitMQ (or skip and only run discovery + non-messaging services)

### 1. Bootstrap the databases

```bash
psql -U acme -h localhost -f infra/postgres/init.sql
```

### 2. Build everything

```bash
cd backend
mvn -B clean package -DskipTests
```

### 3. Start services in order

In separate terminals (or with a process manager like `tmux`):

```bash
java -jar discovery-server/target/discovery-server-1.0.0.jar
java -jar api-gateway/target/api-gateway-1.0.0.jar
java -jar auth-service/target/auth-service-1.0.0.jar
java -jar user-service/target/user-service-1.0.0.jar
java -jar product-service/target/product-service-1.0.0.jar
java -jar order-service/target/order-service-1.0.0.jar
java -jar notification-service/target/notification-service-1.0.0.jar
```

> Wait for `discovery-server` to be healthy before starting downstream services.

### 4. Start the frontend

```bash
cd ../frontend
cp .env.example .env
npm install
npm run dev
```

Open http://localhost:5173. The Vite dev server proxies `/api` to `http://localhost:8080`.

---

## Per-service notes

### `discovery-server` — Eureka registry

A standalone `@EnableEurekaServer` application. All other services register here using `EUREKA_URL`. The Eureka dashboard at http://localhost:8761 is a good first stop when something doesn't appear "discovered."

### `api-gateway` — Spring Cloud Gateway

- Routes `/api/auth/**` → `auth-service`
- Routes `/api/users/**` → `user-service`
- Routes `/api/products/**` → `product-service`
- Routes `/api/orders/**` → `order-service`
- Routes `/api/notifications/**` → `notification-service`
- Forwards `Authorization: Bearer …` headers untouched to downstream services

### `auth-service` — JWT issuance

- `POST /api/auth/register` — create an admin user
- `POST /api/auth/login` — exchange credentials for a JWT
- BCrypt password hashing
- Token claims include `sub` (user id), `email`, `name`, `role`

### `user-service` — Customers

CRUD for customer records. Provides aggregates at `GET /api/users/stats`.

### `product-service` — Catalog

CRUD for products plus per-category aggregates at `GET /api/products/stats`.

### `order-service` — Saga orchestrator

- `POST /api/orders` — create an order and start the saga
- `PATCH /api/orders/{id}/status` — manually transition status
- `GET /api/orders/stats` — pipeline counts and revenue
- `GET /api/orders/revenue-by-day?days=14` — daily revenue series
- Publishes events to the `order.events` topic exchange on every transition

### `notification-service` — Event consumer

- Binds a durable queue (`order.events.notifications`) to `order.events` with routing key `order.*`
- Persists each event as a `Notification` row
- `GET /api/notifications` — paged feed (newest first)
- `POST /api/notifications/mark-all-read` — bulk mark read

---

## Frontend stack

- **React 18** + **TypeScript 5** + **Vite 5**
- **Tailwind CSS 3** with a custom dark "Aurora" palette (`tailwind.config.ts`)
- **Framer Motion** for page and list transitions
- **Recharts** for revenue, pipeline, and category visualizations
- **TanStack Query** for server-state caching
- **Axios** with a JWT interceptor (`src/lib/api.ts`)
- **Sonner** for toast notifications
- **Radix UI** primitives wrapped into reusable components (`src/components/ui/*`)
- **lucide-react** for icons

Notable pages:

- `/login` — split hero / form, demo credentials prefilled
- `/dashboard` — KPI cards, 14-day revenue chart, recent orders, live activity feed
- `/orders` — searchable, paginated table with inline saga status transitions and create modal
- `/products` — gallery cards with create/edit dialog
- `/customers` — searchable directory with create/edit dialog
- `/analytics` — pipeline bar chart and catalog pie chart
- `/notifications` — full-page event inbox with mark-all-read
- `/settings` — profile editor + microservice topology overview

---

## CI / CD

`.github/workflows/ci.yml`:

- **Backend matrix:** builds and tests each service independently with `mvn -pl <service> -am package` so a failure in one service is reported clearly. Built JARs are uploaded as artifacts.
- **Frontend job:** installs deps, runs `tsc -b` typecheck, runs `vite build`, uploads `dist/`.

Both jobs run on every push and pull request to `main`.

---

## Development gotchas

- The `JWT_SECRET` value **must be the same** across the gateway and any service that validates tokens. The provided default works for local development — change it for any non-local deployment.
- Each backend service includes the H2 driver as a fallback for quick experiments, but the default configuration uses Postgres. To run a single service against H2, activate the `h2` profile (where present) with `--spring.profiles.active=h2`.
- The Saga orchestrator runs asynchronously (`@EnableAsync`), so the `POST /api/orders` response returns the initial `PENDING` state. Watch the saga progress on `/notifications` or in `GET /api/orders`.
- The `order.events` exchange and `order.events.notifications` queue are declared as durable. If you change their topology, drop them in the RabbitMQ management UI before restarting.

---

## License

Reference / educational code. Use, copy, and adapt freely.
