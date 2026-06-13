# AI-Powered Energy Trading Analytics Platform

A production-grade full-stack application for energy trading analytics, forecasting, and AI-powered insights.

## 🚀 Features

- **Real-Time Market Data**: Live electricity, gas, and carbon price tracking
- **AI-Powered Analytics**: OpenAI-powered market insights and forecasting
- **Vector Database**: RAG-based knowledge retrieval with Qdrant
- **Event-Driven Architecture**: RabbitMQ-based scalable pipeline
- **Advanced Analytics**: Moving averages, volatility, trend detection
- **Alert System**: Rules-based notifications via email, Slack, Telegram
- **Role-Based Access Control**: Admin, Analyst, Trader roles
- **Modern Dashboard**: Bloomberg-style trading terminal interface

## 📋 Tech Stack

### Frontend
- React.js, TypeScript, Vite
- React Query, Zustand
- Tailwind CSS, Recharts
- Framer Motion

### Backend
- Node.js, TypeScript, Express.js
- Prisma ORM
- JWT Authentication with RBAC

### Infrastructure
- PostgreSQL, Redis
- RabbitMQ, Qdrant
- Docker, Docker Compose

### AI
- OpenAI API
- Vector embeddings with Qdrant

## 🏗️ Project Structure

```
energy-trading-analytics/
├── apps/
│   ├── frontend/          # React frontend application
│   └── backend/           # Express.js backend API
├── packages/
│   └── shared/            # Shared types and utilities
├── infrastructure/
│   ├── terraform/         # Infrastructure as code
│   └── k8s/               # Kubernetes configurations
├── docker/                # Docker configurations
├── docs/                  # Documentation
└── scripts/               # Utility scripts
```

## 🚦 Quick Start

### Prerequisites
- Node.js >= 18.0.0
- Docker & Docker Compose
- PostgreSQL, Redis, RabbitMQ, Qdrant

### Installation

1. Clone the repository
```bash
git clone <repository-url>
cd energy-trading-analytics
```

2. Install dependencies
```bash
npm install
```

3. Configure environment variables
```bash
cp .env.example .env
# Edit .env with your configuration
```

4. Start infrastructure services
```bash
npm run docker:up
```

5. Run database migrations
```bash
cd apps/backend
npx prisma migrate dev
```

6. Start development servers
```bash
npm run dev
```

### Docker Setup

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

## 📊 API Documentation

API documentation is available at `/api/docs` when running the backend server.

## 🔐 Authentication

The platform uses JWT-based authentication with refresh token rotation and role-based access control (RBAC).

### Roles
- **Admin**: Full system access
- **Analyst**: Analytics and reporting access
- **Trader**: Trading and market data access

## 🧪 Testing

```bash
# Run all tests
npm run test

# Run with coverage
npm run test -- --coverage

# Run specific test suite
npm run test -- packages/shared
```

## 📝 Development

### Code Style
- ESLint for linting
- Prettier for formatting
- Husky for pre-commit hooks

### Branching Strategy
- `main`: Production branch
- `develop`: Development branch
- `feature/*`: Feature branches
- `bugfix/*`: Bug fix branches

## 🚀 Deployment

### Frontend (Vercel)
```bash
cd apps/frontend
vercel deploy
```

### Backend (Railway/Render/AWS)
```bash
cd apps/backend
npm run build
# Deploy using your preferred platform
```

## 📚 Documentation

- [Architecture Guide](docs/architecture/README.md)
- [API Documentation](docs/api/README.md)
- [Database Schema](docs/database/README.md)
- [Deployment Guide](docs/deployment/README.md)
- [Developer Guide](docs/development/README.md)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## 📄 License

MIT License - see LICENSE file for details

## 👥 Team

Built for energy trading companies requiring advanced analytics and AI-powered insights.
