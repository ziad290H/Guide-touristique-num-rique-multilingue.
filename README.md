# 🇲🇦 Maroc Guide

**A multilingual (FR / EN / AR) digital travel guide for Morocco**, built as a school project.

Explore **20 cities** and **70 curated places** on an interactive map, plan your trip with a built-in travel toolkit, and let the community suggest new places, all on top of a **microservices architecture** that runs with Docker and Kubernetes.

| | |
| :--- | :--- |
| **Frontend** | Next.js 16 · React 19 · TypeScript |
| **Backend** | 3 Node.js 22 / TypeScript microservices (Fastify, `pg`, Zod) |
| **Data** | PostgreSQL 16 (one database per service) |
| **Events** | Apache Kafka |
| **Deployment** | Docker Compose · Kubernetes (3 replicas + autoscaling) |

---

## Table of contents

1. [Features](#1-features)
2. [Quick start](#2-quick-start)
3. [How to test the project](#3-how-to-test-the-project)
4. [Architecture](#4-architecture)
5. [Kafka event flow](#5-kafka-event-flow)
6. [Docker](#6-docker)
7. [Kubernetes](#7-kubernetes)
8. [Security](#8-security)
9. [Team](#9-team)

---

## 1. Features

**Discover Morocco**
- 20 cities and 70 curated places with photos, descriptions, prices and opening hours
- Interactive OpenStreetMap / Leaflet map
- Multilingual search that ignores accents and understands Arabic (`FR`, `EN`, `AR`)

**Travel toolkit**
- Currency converter
- Weather
- Packing list
- Darija phrasebook with audio
- Prayer times

**Community**
- Itinerary planner
- Favorites synced to your account
- Contributions: users suggest new places, an administrator approves them
- Feedback form

**Administrator console**
- Manage places, users, contributions, media, translations and settings

**Three user roles**

| Role | Can do |
| :--- | :--- |
| **Visitor** | Browse, use the toolkit, save favorites and itineraries |
| **Contributor** | Everything a visitor can do, plus suggest new places |
| **Administrator** | Full access to the admin console and moderation |

---

## 2. Quick start

**Requirements:** [Docker](https://docs.docker.com/get-docker/) with Docker Compose. Nothing else is needed to run the full project.

```bash
# 1. Clone the repository
git clone https://github.com/ziad290H/Guide-touristique-num-rique-multilingue.git
cd Guide-touristique-num-rique-multilingue

# 2. Create your environment file
cp .env-example .env

# 3. (Kubernetes only) create your secrets file
cp secret-example.yaml k8s/secret.yaml

# 4. Build and start everything: PostgreSQL, Kafka, 3 microservices, frontend
docker compose up -d --build
```

Then open **http://localhost:3000**.

> The first start creates the three databases, seeds the catalog (20 cities, 70 places) and creates the demo accounts automatically. Kafka needs a few seconds to become healthy, so the services start last.
>
> Default values in `.env-example` are for local demos. Generate your own secrets with `openssl rand -hex 32`.

**Useful commands**

```bash
docker compose ps                          # status of all containers
docker compose logs -f auth-service        # follow one service's logs
docker compose exec postgres psql -U maroc -d maroc_auth   # open a database shell
docker compose down                        # stop everything
docker compose down -v                     # stop and wipe the data (pgdata volume)
```

**Run only the backend** (when you run Next.js locally):

```bash
docker compose up -d --build postgres catalog-service auth-service community-service
```

---

## 3. How to test the project

### 3.1 Check that everything is up

| Check | How | Expected |
| :--- | :--- | :--- |
| All containers healthy | `docker compose ps` | every service `running` / `healthy` |
| Global health | open `http://localhost:3000/api/health` | the 3 services reported as healthy |
| Catalog service | `curl http://localhost:4001/health` | JSON with `"ok": true` |
| Auth service | `curl http://localhost:4002/health` | JSON with `"ok": true` |
| Community service | `curl http://localhost:4003/health` | JSON with `"ok": true` |

### 3.2 Test accounts

These accounts are created automatically at startup.

| Role | Email | Password |
| :--- | :--- | :--- |
| **Administrator** | `youssef@example.com` | `marocguide` |
| **Contributor** | `amine@example.com` | `marocguide` |
| **Visitor** | `lina@example.com` | `marocguide` |

> ⚠️ Demo credentials only. Never reuse them outside a local test environment.

### 3.3 Manual test scenarios

**Scenario A: browse as a visitor**
1. Open `http://localhost:3000` and switch the language between `FR`, `EN` and `AR` (Arabic switches to right-to-left).
2. Open a city, then a place: photos, description, price and opening hours are shown.
3. Use the map, the search bar and the filters (city, category, budget).
4. Try the toolkit: currency converter, weather, packing list, Darija phrasebook, prayer times.

**Scenario B: authentication**
1. Sign in with `lina@example.com` / `marocguide`.
2. Add a place to your favorites, then sign out and in again: the favorite is still there.
3. Try a wrong password: the login must be refused.

**Scenario C: the full contribution flow (the Kafka demo)**
1. Sign in as the **contributor** (`amine@example.com`) and suggest a new place.
2. Sign out, then sign in as the **administrator** (`youssef@example.com`) and open the admin console, **Contributions**.
3. Approve the contribution (its status becomes `approved`).
4. community-service publishes a `contribution.approved` event, and catalog-service consumes it and creates the place.
5. Go back to the catalog: the new place now appears in its city.

To prove it works, watch the logs while approving:

```bash
docker compose logs -f catalog-service
```

You should see a line like `[kafka] contribution.approved <eventId> -> created`. Approving the same contribution again gives `duplicate` and no second place is created.

**Scenario D: resilience**

```bash
docker compose stop catalog-service      # simulate an outage
```

Public pages fall back to static data and `localStorage` instead of crashing. Restart with `docker compose start catalog-service`.

### 3.4 Quick API checks

All browser requests go through the Next.js gateway on port 3000:

```bash
# List places in a city
curl "http://localhost:3000/api/catalog/places?city=marrakech"

# Search (accent- and Arabic-normalized)
curl "http://localhost:3000/api/catalog/places?q=medina"

# Log in and get a JWT
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"lina@example.com","password":"marocguide"}'

# Check the session with that token
curl http://localhost:3000/api/auth/me -H "Authorization: Bearer <token>"
```

### 3.5 Test on Kubernetes

See [section 7](#7-kubernetes) (note that Kafka is currently run by Docker Compose only). After deploying, run `kubectl -n maroc-guide get pods,svc,hpa` and check that each microservice has **3 running pods**, then open `http://<node-ip>:30080`.

---

## 4. Architecture

```mermaid
flowchart LR
    B[Browser<br/>/fr · /en · /ar] --> W[Next.js<br/>frontend + API gateway<br/>:3000]
    W -->|/api/catalog/*| C[catalog-service<br/>:4001]
    W -->|/api/auth/*| A[auth-service<br/>:4002]
    W -->|/api/community/*| M[community-service<br/>:4003]
    C --> DC[(maroc_catalog)]
    A --> DA[(maroc_auth)]
    M --> DM[(maroc_community)]
    M -. publishes .-> K{{Kafka}}
    K -. consumes .-> C
```

**Key principles**

- **Database per service**: one PostgreSQL 16 instance, three separate databases.
- **No direct service-to-service HTTP calls.** The frontend forwards requests to each service, and JWT tokens are verified with a shared secret.
- **Kafka for asynchronous events** between community-service and catalog-service.
- **Resilient frontend**: if a backend is unreachable, public read flows fall back to static data and `localStorage`.

### The three microservices

All of them share the same stack: **Node.js 22 + TypeScript + Fastify + `pg` + Zod**. Each exposes `GET /health` and an `X-Served-By` header showing which container or pod answered.

| Service | Port | Database | Responsibility |
| :--- | :--- | :--- | :--- |
| **catalog-service** | `4001` | `maroc_catalog` | Cities and places |
| **auth-service** | `4002` | `maroc_auth` | Accounts, login, JWT, roles |
| **community-service** | `4003` | `maroc_community` | Contributions, feedback, favorites, itineraries |

<details>
<summary><b>catalog-service</b>: endpoints</summary>

- Tables `cities` and `places`, created and seeded on first startup from `seed.json` (20 cities, 70 places)
- `GET /places?city=&category=&q=&budget=`: browse and search
- `?all=1`: include non-public places (admin)
- `POST /places`, `PATCH /places/:id`, `DELETE /places/:id`: admin CRUD
- Kafka consumer: creates a place when a `contribution.approved` event arrives
</details>

<details>
<summary><b>auth-service</b>: endpoints</summary>

- Table `users` (salted scrypt password hashes, HS256 JWT, 6-digit timed reset codes)
- `POST /register`, `POST /login` (with "Stay signed in" token lifetime), `GET /me`
- `POST /forgot-password`, `POST /reset-password`, `POST /change-password`
- Admin: `GET /users`, `PATCH /users/:id`, `DELETE /users/:id`, `POST /users/:id/reset-password`
</details>

<details>
<summary><b>community-service</b>: endpoints</summary>

- Tables `favorites`, `itineraries`, `contributions`, `feedback`
- `GET/PUT /favorites`
- `GET/POST/PATCH/DELETE /itineraries`
- `GET/POST/PATCH /contributions`: proposals and admin moderation
- `GET/POST /feedback`
- Kafka producer: publishes `contribution.approved`
</details>

### The Next.js gateway

`lib/service-proxy.ts` and `lib/backend-client.ts` keep browser requests on the same origin and proxy them to the services (`CATALOG_SERVICE_URL`, `AUTH_SERVICE_URL`, `COMMUNITY_SERVICE_URL`).

| Route | Target |
| :--- | :--- |
| `/api/health` | Aggregates the health of all 3 services |
| `/api/catalog/[...path]` | catalog-service |
| `/api/auth/[...path]` | auth-service |
| `/api/community/[...path]` | community-service |

---

## 5. Kafka event flow

When an administrator approves a contributed place, **community-service** publishes a `contribution.approved` event and **catalog-service** consumes it to create the place in the catalog.

```mermaid
sequenceDiagram
    participant Admin
    participant Web as Next.js
    participant Com as community-service
    participant K as Kafka
    participant Cat as catalog-service
    Admin->>Web: Approve contribution
    Web->>Com: PATCH /contributions/:id
    Com->>K: publish contribution.approved
    K->>Cat: deliver event
    Cat->>Cat: create place (idempotent)
```

**How it works**

- Topic `contribution.approved`, created automatically with **3 partitions**. The message key is the contribution id, so events about the same contribution stay in order.
- Kafka runs as a single node in KRaft mode (`apache/kafka:3.9.0`), reachable inside the Compose network at `kafka:9092` (`KAFKA_BROKERS`).
- catalog-service validates every event with a Zod schema. Invalid JSON or a wrong shape is logged and skipped instead of crashing the service.
- All replicas of catalog-service share the consumer group `catalog-service`, so each event is handled by **one** replica only.
- Only `kind: "new"` events create a place. `edit` events are ignored for now.

**Idempotency:** the place id is built from the contribution (`place-from-<contributionId>`) and inserted with `ON CONFLICT DO NOTHING`. Receiving the same event twice therefore creates the place only once (the handler logs `created` the first time and `duplicate` afterwards).

**Event structure**

```jsonc
{
  "eventId": "uuid",
  "type": "contribution.approved",
  "occurredAt": "2026-12-18T10:00:00Z",
  "data": {
    "contributionId": "submission-123",
    "kind": "new",            // "new" or "edit"
    "name": "...",
    "city": "marrakech",
    "category": "Food",
    "descriptions": { "fr": "...", "en": "...", "ar": "..." },
    "lat": 31.6,
    "lng": -8.0
  }
}
```

---

## 6. Docker

Every component runs in its own container on a single Compose network, with persistent storage and health checks.

| Container | Image / build | Notes |
| :--- | :--- | :--- |
| **web** | `Dockerfile`, multi-stage `node:22-alpine` (`deps` → `builder` → `runner`) | `next build` with `output: "standalone"`, serves on port `3000` |
| **catalog / auth / community** | `services/<name>/Dockerfile` | TypeScript compiled to `dist/index.js` in a `builder` stage, run in a light `node:22-alpine` stage |
| **postgres** | `postgres:16-alpine`, port `5432` | `db/init-databases.sql` creates `maroc_catalog`, `maroc_auth`, `maroc_community`; data persisted in the `pgdata` volume |
| **kafka** | `apache/kafka:3.9.0` (KRaft, single node), `kafka-data` volume | event broker, internal address `kafka:9092`; catalog and community services wait for it to be healthy |

Startup order is enforced with `depends_on` and `condition: service_healthy`: `postgres` and `kafka` → 3 microservices → `web`.

Published ports: `3000` (web), `4001`–`4003` (services) and `127.0.0.1:5432` (PostgreSQL, local only).

---

## 7. Kubernetes

The `k8s/` folder describes a production-style deployment with high availability and horizontal autoscaling.

| Manifest | Purpose | Key details |
| :--- | :--- | :--- |
| `namespace.yaml` | Isolation | Creates the `maroc-guide` namespace |
| `configmap.yaml` | Service discovery | `CATALOG_SERVICE_URL`, `AUTH_SERVICE_URL`, `COMMUNITY_SERVICE_URL`, `POSTGRES_HOST` |
| `secret.yaml` | Credentials | `POSTGRES_USER`, `POSTGRES_PASSWORD`, `JWT_SECRET`, 3 `*_DATABASE_URL` |
| `postgres.yaml` | Database | init-SQL ConfigMap, `1Gi` PersistentVolumeClaim, ClusterIP service `:5432` |
| `catalog-service.yaml` | Deployment + Service + HPA | `replicas: 3`, `/health` probes, CPU requests/limits, HPA 3→6 pods at 75% CPU |
| `auth-service.yaml` | Deployment + Service + HPA | same pattern |
| `community-service.yaml` | Deployment + Service + HPA | same pattern |
| `frontend.yaml` | Next.js Deployment + Service | `replicas: 2`, `/api/health` probes, `NodePort: 30080` |
| `ingress.yaml` | HTTP routing | `maroc-guide.local/` → `web` service |

**Deploy on a local cluster (Minikube / Kind / k3s)**

```bash
# 1. Build the images (or load them into your cluster)
docker build -t maroc-guide/web:latest .
docker build -t maroc-guide/catalog-service:latest ./services/catalog-service
docker build -t maroc-guide/auth-service:latest ./services/auth-service
docker build -t maroc-guide/community-service:latest ./services/community-service

# 2. Apply the manifests in order
kubectl apply -f k8s/namespace.yaml
kubectl apply -f k8s/configmap.yaml -f k8s/secret.yaml -f k8s/postgres.yaml
kubectl apply -f k8s/catalog-service.yaml -f k8s/auth-service.yaml -f k8s/community-service.yaml
kubectl apply -f k8s/frontend.yaml -f k8s/ingress.yaml

# 3. Verify pods, services and autoscalers
kubectl -n maroc-guide get pods,svc,hpa
```

> **Note:** the `k8s/` folder does not contain a Kafka manifest yet, so the approve-and-publish flow runs with Docker Compose. The Kubernetes manifests cover PostgreSQL, the 3 services and the frontend.

Access the app at `http://<node-ip>:30080`, or with a port-forward:

```bash
kubectl -n maroc-guide port-forward svc/web 3000:80
```

---

## 8. Security

- Passwords hashed with **scrypt** (salted)
- **Parameterized SQL** everywhere (no SQL injection)
- **JWT (HS256)** tokens verified with a shared secret, with role checks on admin routes
- Timed 6-digit codes for password reset
- A full **security audit found 21 problems**, which are being fixed one by one. Fixes already done include a passwordless admin-login bypass and a password-reset code leak.
- Secrets live in `.env` and `k8s/secret.yaml`: **never commit them** (only the `*.example` files belong in Git).

---

## 9. Team

| Member | Contribution |
| :--- | :--- |
| **Mohamed Amine Asselgui** | Frontend, design and architecture |
| **Yassine Elkadiri** | Backend and microservices |
| **Ziad Daouari** | Docker, microservice integration, Kubernetes and Kafka |

---

## Run the frontend locally (without Docker for the web)

Start the backend with Docker (see [Quick start](#2-quick-start)), then:

```bash
pnpm install
pnpm build
cp -r public .next/standalone/public
mkdir -p .next/standalone/.next && cp -r .next/static .next/standalone/.next/static

PORT=3000 HOSTNAME=0.0.0.0 \
CATALOG_SERVICE_URL=http://127.0.0.1:4001 \
AUTH_SERVICE_URL=http://127.0.0.1:4002 \
COMMUNITY_SERVICE_URL=http://127.0.0.1:4003 \
node .next/standalone/server.js
```

Health check: `http://localhost:3000/api/health`