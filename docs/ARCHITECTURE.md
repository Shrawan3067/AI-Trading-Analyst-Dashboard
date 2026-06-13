# Architecture Documentation

## Overview

The Energy Trading Analytics Platform is a monorepo-based application built with a microservices architecture. It provides real-time energy market insights, AI-powered forecasting, and intelligent alerting for energy traders and analysts.

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         Frontend (React)                        │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │   Dashboard  │  │   Analytics  │  │  Forecasts   │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │     Alerts   │  │     Chat     │  │  Documents   │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                      Backend API (Express)                        │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │   Auth       │  │  Dashboard   │  │  Analytics   │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │  Forecast    │  │   Alert      │  │    Chat      │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                        Data Layer                                │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │  PostgreSQL  │  │    Redis     │  │   RabbitMQ   │          │
│  │   (Prisma)   │  │   (Cache)    │  │  (Events)    │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
│  ┌──────────────┐  ┌──────────────┐                           │
│  │    Qdrant    │  │   OpenAI     │                           │
│  │  (Vectors)   │  │    (AI)      │                           │
│  └──────────────┘  └──────────────┘                           │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                      Worker Processes                            │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │ Market Data  │  │  Alert       │  │  Forecast    │          │
│  │   Worker     │  │   Worker     │  │   Worker     │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
└─────────────────────────────────────────────────────────────────┘
```

## Components

### Frontend
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **State Management**: Zustand
- **Data Fetching**: React Query
- **Routing**: React Router
- **Charts**: Recharts

### Backend
- **Framework**: Express.js with TypeScript
- **ORM**: Prisma
- **Authentication**: JWT with refresh tokens
- **Validation**: Zod
- **Logging**: Winston

### Data Storage
- **Primary Database**: PostgreSQL 15
- **Cache**: Redis 7
- **Message Queue**: RabbitMQ 3
- **Vector Database**: Qdrant

### External Services
- **AI/ML**: OpenAI API
- **Market Data**: EPEX Spot, Nord Pool, ICE (simulated)

## Data Flow

### Authentication Flow
1. User submits credentials to `/api/auth/login`
2. Backend validates credentials against PostgreSQL
3. Backend generates JWT access token and refresh token
4. Tokens stored in localStorage (frontend) and Redis (backend)
5. Subsequent requests include access token in Authorization header
6. Token refresh handled automatically by axios interceptor

### Market Data Pipeline
1. Market Data Worker fetches data from external APIs
2. Data stored in PostgreSQL (energy_prices, gas_prices, carbon_prices)
3. Events published to RabbitMQ (PriceUpdated, DemandUpdated)
4. Alert Worker consumes events and checks alert rules
5. Forecast Worker generates predictions using historical data
6. Results cached in Redis for fast access

### AI Chat Flow
1. User sends message via chat interface
2. Backend retrieves conversation history from PostgreSQL
3. Backend searches Qdrant for relevant document context
4. Context + message sent to OpenAI API
5. Response streamed back to client
6. Conversation updated in PostgreSQL

## Event-Driven Architecture

### RabbitMQ Events
- `PriceUpdated`: Published when new price data arrives
- `DemandUpdated`: Published when demand data changes
- `AlertTriggered`: Published when alert condition met
- `ForecastGenerated`: Published when new forecast created

### Event Consumers
- **Alert Worker**: Listens for PriceUpdated, checks alert rules
- **Cache Worker**: Listens for all events, updates Redis cache
- **Notification Worker**: Sends email/SMS/Slack notifications

## Security

### Authentication
- JWT access tokens (15 min expiry)
- Refresh tokens (7 day expiry)
- Password hashing with bcryptjs
- Role-based access control (RBAC)

### API Security
- Rate limiting (express-rate-limit)
- Input validation (Zod schemas)
- CORS configuration
- Helmet for security headers
- SQL injection prevention (Prisma ORM)

### Data Security
- Environment variables for secrets
- Encrypted database connections
- Secure token storage in Redis

## Scalability

### Horizontal Scaling
- Stateless backend design
- Redis for shared session state
- RabbitMQ for distributed processing
- Docker containerization

### Performance Optimization
- Redis caching for frequently accessed data
- Database indexing on query columns
- Connection pooling (Prisma)
- CDN for static assets

## Monitoring & Observability

### Logging
- Winston logger with multiple transports
- Structured logging with request IDs
- Log levels: error, warn, info, debug

### Metrics
- Request response times
- Error rates
- Database query performance
- Cache hit rates

### Health Checks
- `/api/health` endpoint
- Database connectivity
- Redis connectivity
- RabbitMQ connectivity
