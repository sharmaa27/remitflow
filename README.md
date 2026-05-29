# RemitFlow — Real-Time Cross-Border Payment Intelligence Platform

> **Stack:** React 18 · Spring Boot 3 · WebSocket (STOMP) · Redis · PostgreSQL · Docker  
> **Target roles:** Backend Engineer · Full Stack Engineer · Fintech SDE

---

## What This Project Demonstrates

| Skill | Implementation |
|---|---|
| REST API design | Spring Boot controllers with validation |
| JWT Authentication | Spring Security + stateless sessions |
| Real-time updates | WebSocket (STOMP) live transaction feed |
| Caching strategy | Redis for exchange rate caching (5min TTL) |
| AI integration | Rule-based fraud scoring engine |
| Database design | JPA entities with relationships |
| Docker | Multi-stage builds, compose orchestration |
| Frontend state | React Context + custom hooks |

---

## Architecture

```
React Frontend (Port 3000)
        │
        ├── REST API calls ──────────► Spring Boot (Port 8080)
        │                                     │
        └── WebSocket (STOMP) ◄──────────────┤
                                              ├── PostgreSQL (transactions, users)
                                              ├── Redis (exchange rate cache)
                                              └── ExchangeRate-API (free tier)
```

---

## Quick Start (Local Dev)

### Option 1: Docker (Recommended)
```bash
# Clone the repo
git clone https://github.com/YOUR_USERNAME/remitflow.git
cd remitflow

# Start everything
docker-compose up --build

# App runs at http://localhost:3000
```

### Option 2: Manual
```bash
# Start Redis (required for caching)
docker run -p 6379:6379 redis:alpine

# Backend
cd backend
./mvnw spring-boot:run
# Runs at http://localhost:8080
# H2 Console: http://localhost:8080/h2-console

# Frontend
cd frontend
npm install && npm start
# Runs at http://localhost:3000
```

---

## Configuration

### Free ExchangeRate API Key
1. Go to https://www.exchangerate-api.com
2. Sign up for free (1500 calls/month)
3. Add to `backend/src/main/resources/application.properties`:
```
exchangerate.api.key=YOUR_KEY_HERE
```

Without the key, the app uses hardcoded fallback rates.

---

## API Endpoints

### Auth
```
POST /api/auth/register   → { fullName, email, password }
POST /api/auth/login      → { email, password }
```

### Rates
```
GET /api/rates/public                          → All INR rates (no auth)
GET /api/rates/convert?from=INR&to=USD&amount=1000
```

### Transactions
```
POST /api/transactions      → Create transfer (JWT required)
GET  /api/transactions/my   → My transaction history
GET  /api/transactions/recent → Latest 10 (all users)
GET  /api/transactions/dashboard → Stats
```

### WebSocket
```
Connect: ws://localhost:8080/ws
Subscribe: /topic/transactions  → Live transaction events
```

---

## Fraud Detection Engine

The AI fraud scoring uses 5 weighted rules:

| Rule | Weight | Trigger |
|---|---|---|
| Velocity check | 0.35 | 3+ transactions in 10 minutes |
| Large amount | 0.25 | > ₹1,00,000 |
| High-risk corridor | 0.15 | NGN, VND, PKR currencies |
| Round number | 0.10 | Multiples of 1000 above 10k |
| First-time sender | 0.05 | No prior transactions |

**Threshold:** Score > 0.70 → Transaction flagged, status = FLAGGED

---

## Deploy to Render.com (Free)

```bash
# 1. Push to GitHub
git push origin main

# 2. Go to render.com → New Web Service
# 3. Connect your GitHub repo
# 4. Backend: set build command → mvn clean package
#             start command → java -jar target/*.jar
# 5. Add environment variables from docker-compose.yml
# 6. Frontend: set build command → npm run build
#              publish directory → build
```

---

## Interview Talking Points

**"Why Redis for caching instead of Spring's in-memory cache?"**
> Redis is external to the JVM, survives restarts, and can be shared across multiple backend instances in production. Spring's in-memory cache dies when the pod restarts.

**"Why WebSocket instead of polling?"**
> Polling every second creates N×users HTTP connections under load. WebSocket maintains one persistent connection per client, dramatically reducing server overhead during flash events.

**"What happens if Redis goes down?"**
> The `ExchangeRateService` has a fallback — if the cache is unavailable, it fetches directly from the API. The app degrades gracefully, not catastrophically.

**"How would you scale this to handle 50,000 concurrent users?"**
> 1. Horizontally scale Spring Boot pods behind a load balancer
> 2. Use Redis Cluster instead of single Redis node
> 3. Move the WebSocket layer to a dedicated socket server (socket.io or dedicated STOMP broker like RabbitMQ)
> 4. Add Kafka between the API and downstream services (payment processing, notifications)

**"Why is your fraud detection rule-based and not a real ML model?"**
> Rule-based is transparent, auditable, and explainable — RBI compliance requires banks to explain rejections. A black-box XGBoost model would fail regulatory requirements without SHAP explainability layer. In production, I'd use both: rules for instant decision, ML model for risk scoring.

---

## License
MIT
