# Maroc Guide — Multilingual Travel Platform (`FR` / `EN` / `AR`)

A multilingual digital travel guide for Morocco featuring **20 cities**, **70 curated places**, interactive **OpenStreetMap / Leaflet** maps, a travel toolkit (currenc, weather, packing, Darija phrasebook, prayer times), itinerary planner, community contributions, user authentication, and a full **Administrator Console** — built on a **Next.js 16** frontend + **3 Node.js/TypeScript Microservices** + **PostgreSQL 16**, containerized with **Docker**, and ready for **Kubernetes** (`replicas: 3` + autoscaling).

---
## how to run:
in your terminale run
```text
cp .env-example
cp k8s/.secret-example.yamle k8s/secret.yaml
#now execute the docker commandes 
```
[Go to docker commandes](#run-with-docker-compose)
## 1. Architecture Overview (Microservices + API Gateway)

```text
Browser (Next.js App Router: /fr, /en, /ar, /en/admin)
   │
   ▼  Next.js API Gateway (app/api/* + lib/service-proxy.ts)
   ├── /api/health               ──► Aggregates health of all 3 services
   ├── /api/catalog/[...path]    ──► catalog-service (:4001)  ──► DB: maroc_catalog
   ├── /api/auth/[...path]       ──► auth-service    (:4002)  ──► DB: maroc_auth
   └── /api/community/[...path]  ──► community-service (:4003)──► DB: maroc_community
```

### Where & How Microservices Are Used
All backend services live under [`services/`](services/) and share the same core stack: **Node.js 22 + TypeScript + Fastify + `pg` + Zod**, using a **Database-per-Service** pattern inside **PostgreSQL 16**:

1. **`catalog-service`** ([`services/catalog-service/src/index.ts`](services/catalog-service/src/index.ts)) — **Port `4001`** (`maroc_catalog`)
   - **Tables**: `cities`, `places` (auto-created and seeded on first startup from [`seed.json`](services/catalog-service/src/seed.json) with 20 cities & 70 places).
   - **Used for**: City & place browsing, multilingual accent/Arabic-normalized search (`GET /places?city=&category=&q=&budget=`), public vs admin status filtering (`?all=1`), and Admin place CRUD (`POST /places`, `PATCH /places/:id`, `DELETE /places/:id`).
   - **Health & Pod Header**: `GET /health` and `X-Served-By` response header showing which container/pod handled the request.

2. **`auth-service`** ([`services/auth-service/src/index.ts`](services/auth-service/src/index.ts)) — **Port `4002`** (`maroc_auth`)
   - **Table**: `users` (with `scryptSync` salted password hashing, HS256 JWT tokens, and 6-digit timed reset codes).
   - **Used for**: Account registration (`POST /register`), sign-in (`POST /login` with "Stay signed in" token TTL), session check (`GET /me`), password reset (`POST /forgot-password`, `POST /reset-password`), password updates (`POST /change-password`), and Admin user management (`GET /users`, `PATCH /users/:id`, `DELETE /users/:id`, `POST /users/:id/reset-password`).

3. **`community-service`** ([`services/community-service/src/index.ts`](services/community-service/src/index.ts)) — **Port `4003`** (`maroc_community`)
   - **Tables**: `favorites`, `itineraries`, `contributions`, `feedback`.
   - **Used for**: Syncing user favorites (`GET/PUT /favorites`), saved itineraries CRUD (`GET/POST/PATCH/DELETE /itineraries`), community place proposals & Admin moderation (`GET/POST/PATCH /contributions`), and footer feedback (`GET/POST /feedback`).

4. **Next.js API Gateway & Resilience** ([`lib/service-proxy.ts`](lib/service-proxy.ts), [`lib/backend-client.ts`](lib/backend-client.ts))
   - Browser requests stay same-origin (`/api/catalog/*`, `/api/auth/*`, `/api/community/*`, `/api/health`) and Next.js proxies them to `CATALOG_SERVICE_URL`, `AUTH_SERVICE_URL`, and `COMMUNITY_SERVICE_URL`.
   - If a backend service is unreachable offline, public read/save flows gracefully fall back to static data and `localStorage`.

---

## 2. Where & How Docker Is Used

Docker packages each component into its own isolated container and connects them over a single Compose network with persistent storage and health checks.

- **Web Frontend Container** ([`Dockerfile`](Dockerfile)):
  - Multi-stage `node:22-alpine` build (`deps` → `builder` → `runner`) running `next build` with `output: "standalone"` ([`next.config.mjs`](next.config.mjs)), producing a minimal production image serving on port `3000`.
- **Microservice Containers** ([`services/catalog-service/Dockerfile`](services/catalog-service/Dockerfile), [`services/auth-service/Dockerfile`](services/auth-service/Dockerfile), [`services/community-service/Dockerfile`](services/community-service/Dockerfile)):
  - Each microservice compiles TypeScript to `dist/index.js` in a `builder` stage and runs cleanly in a lightweight `node:22-alpine` `runner` stage.
- **Database Container & Orchestration** ([`docker-compose.yml`](docker-compose.yml)):
  - Runs **`postgres:16-alpine`** on port `5432`, mounts [`db/init-databases.sql`](db/init-databases.sql) to create `maroc_catalog`, `maroc_auth`, and `maroc_community`, and persists data in the **`pgdata`** named volume.
  - Enforces startup ordering with `depends_on` + `condition: service_healthy` across `postgres` → 3 microservices → `web`.

### Run with Docker Compose
```bash
# Start Postgres + all 3 microservices + Next.js web container
docker compose up -d --build

# Or start only Postgres + backend services (when running Next.js locally)
docker compose up -d --build postgres catalog-service auth-service community-service

# Check status & logs
docker compose ps
docker compose logs -f auth-service

# Open PostgreSQL shell
docker compose exec postgres psql -U maroc -d maroc_auth
```

---

## 3. Where & How Kubernetes (`k8s/`) Is Used

The [`k8s/`](k8s/) folder defines production-style cluster deployment with high availability (**3 replicas** per microservice) and automatic horizontal scaling:

| Manifest | Purpose | Key Details |
| :--- | :--- | :--- |
| [`k8s/namespace.yaml`](k8s/namespace.yaml) | Namespace isolation | Creates `maroc-guide` namespace |
| [`k8s/configmap.yaml`](k8s/configmap.yaml) | Internal service discovery | Sets `CATALOG_SERVICE_URL`, `AUTH_SERVICE_URL`, `COMMUNITY_SERVICE_URL`, `POSTGRES_HOST` |
| [`k8s/secret.yaml`](k8s/secret.yaml) | Credentials & connection URLs | Stores `POSTGRES_USER`, `POSTGRES_PASSWORD`, `JWT_SECRET`, and 3 `*_DATABASE_URL` strings |
| [`k8s/postgres.yaml`](k8s/postgres.yaml) | Stateful PostgreSQL deployment | `postgres-init-sql` ConfigMap + `1Gi` `PersistentVolumeClaim` (`postgres-pvc`) + `ClusterIP` Service `:5432` |
| [`k8s/catalog-service.yaml`](k8s/catalog-service.yaml) | Catalog Deployment + Service + HPA | `replicas: 3`, HTTP `/health` readiness & liveness probes, CPU requests/limits, `HPA min: 3 / max: 6 @ 75% CPU` |
| [`k8s/auth-service.yaml`](k8s/auth-service.yaml) | Auth Deployment + Service + HPA | `replicas: 3`, HTTP `/health` probes, `HPA min: 3 / max: 6 @ 75% CPU` |
| [`k8s/community-service.yaml`](k8s/community-service.yaml) | Community Deployment + Service + HPA | `replicas: 3`, HTTP `/health` probes, `HPA min: 3 / max: 6 @ 75% CPU` |
| [`k8s/frontend.yaml`](k8s/frontend.yaml) | Next.js Web Deployment + Service | `replicas: 2`, `/api/health` probes, exposed via `NodePort: 30080` |
| [`k8s/ingress.yaml`](k8s/ingress.yaml) | HTTP Ingress routing | Routes `maroc-guide.local/` to the `web` Service |

### Deploy to a Local Kubernetes Cluster (Minikube / Kind / k3s)
```bash
# 1. Build images (or load them into your cluster, e.g. minikube / kind)
docker build -t maroc-guide/web:latest .
docker build -t maroc-guide/catalog-service:latest ./services/catalog-service
docker build -t maroc-guide/auth-service:latest ./services/auth-service
docker build -t maroc-guide/community-service:latest ./services/community-service

# 2. Apply manifests in order
kubectl apply -f k8s/namespace.yaml
kubectl apply -f k8s/configmap.yaml -f k8s/secret.yaml -f k8s/postgres.yaml
kubectl apply -f k8s/catalog-service.yaml -f k8s/auth-service.yaml -f k8s/community-service.yaml
kubectl apply -f k8s/frontend.yaml -f k8s/ingress.yaml

# 3. Verify pods, services, and HPAs
kubectl -n maroc-guide get pods,svc,hpa
```
Access via NodePort at `http://<node-ip>:30080` (or `kubectl -n maroc-guide port-forward svc/web 3000:80`).

---

## 4. Test Accounts & Verification

Seeded automatically on startup in `maroc_auth`:

| Role | Email | Password |
| :--- | :--- | :--- |
| **Administrator** | `youssef@example.com` | `marocguide` |
| **Contributor** | `amine@example.com` | `marocguide` |
| **Visitor** | `lina@example.com` | `marocguide` |

### Local Standalone Frontend + Docker Backend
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

Health check endpoint: `http://localhost:3000/api/health`

## kafka is parte 
#the shape structure of the event
```
{
  "eventId": "uuid",
  "type": "contribution.approved",
  "occurredAt": "2026-12-18T10:00:00Z",
  "data": {
    "contributionId": "submission-123", "kind": "new", "name": "...", "city": "marrakech",
    "category": "Food", "descriptions": {"fr": "...", "en": "...", "ar": "..."},
    "lat": 31.6, "lng": -8.0
  }
}
```
