# Setup Guide

## Prerequisites

- Node.js 20 or higher
- Docker and Docker Compose
- Git
- PostgreSQL 15 (if not using Docker)
- Redis 7 (if not using Docker)
- RabbitMQ 3 (if not using Docker)
- Qdrant (if not using Docker)

## Quick Start with Docker

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/energy-analytics-dashboard.git
cd energy-analytics-dashboard
```

### 2. Configure Environment Variables

Copy the example environment file:

```bash
cp .env.example .env
```

Edit `.env` and configure the following variables:

```env
# Database
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/energy_analytics"

# Redis
REDIS_URL="redis://localhost:6379"

# RabbitMQ
RABBITMQ_URL="amqp://guest:guest@localhost:5672"

# Qdrant
QDRANT_URL="http://localhost:6333"

# JWT
JWT_SECRET="your-secret-key-here"
JWT_EXPIRES_IN="15m"
REFRESH_TOKEN_EXPIRES_IN="7d"

# OpenAI
OPENAI_API_KEY="your-openai-api-key"

# SMTP (optional)
SMTP_HOST="smtp.gmail.com"
SMTP_PORT=587
SMTP_USER="your-email@gmail.com"
SMTP_PASSWORD="your-app-password"

# Slack (optional)
SLACK_WEBHOOK_URL="your-slack-webhook-url"

# Telegram (optional)
TELEGRAM_BOT_TOKEN="your-telegram-bot-token"
TELEGRAM_CHAT_ID="your-telegram-chat-id"
```

### 3. Start Services with Docker Compose

```bash
docker-compose up -d
```

This will start:
- PostgreSQL on port 5432
- Redis on port 6379
- RabbitMQ on port 5672 (management UI on 15672)
- Qdrant on port 6333

### 4. Install Dependencies

```bash
# Install root dependencies
npm install

# Install backend dependencies
cd apps/backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 5. Run Database Migrations

```bash
cd apps/backend
npx prisma migrate dev
npx prisma generate
```

### 6. Start Backend Server

```bash
cd apps/backend
npm run dev
```

The backend API will be available at `http://localhost:3001`

### 7. Start Frontend Development Server

```bash
cd apps/frontend
npm run dev
```

The frontend will be available at `http://localhost:5173`

## Manual Setup (Without Docker)

### 1. Install PostgreSQL

**macOS:**
```bash
brew install postgresql@15
brew services start postgresql@15
```

**Ubuntu:**
```bash
sudo apt-get install postgresql-15
sudo systemctl start postgresql
```

**Windows:**
Download and install from https://www.postgresql.org/download/

### 2. Create Database

```bash
psql -U postgres
CREATE DATABASE energy_analytics;
\q
```

### 3. Install Redis

**macOS:**
```bash
brew install redis
brew services start redis
```

**Ubuntu:**
```bash
sudo apt-get install redis-server
sudo systemctl start redis
```

### 4. Install RabbitMQ

**macOS:**
```bash
brew install rabbitmq
brew services start rabbitmq
```

**Ubuntu:**
```bash
sudo apt-get install rabbitmq-server
sudo systemctl start rabbitmq-server
```

### 5. Install Qdrant

Using Docker:
```bash
docker run -p 6333:6333 -v $(pwd)/qdrant_storage:/qdrant/storage qdrant/qdrant
```

Or download from https://qdrant.tech/documentation/

### 6. Configure Environment Variables

Follow step 2 from the Docker setup.

### 7. Install Dependencies and Start Services

Follow steps 4-7 from the Docker setup.

## Development Workflow

### Backend Development

```bash
cd apps/backend

# Run in development mode with hot reload
npm run dev

# Run type checking
npm run type-check

# Run linter
npm run lint

# Run tests
npm test

# Build for production
npm run build

# Start production server
npm start
```

### Frontend Development

```bash
cd apps/frontend

# Run in development mode with hot reload
npm run dev

# Run type checking
npm run type-check

# Run linter
npm run lint

# Run tests
npm test

# Build for production
npm run build

# Preview production build
npm run preview
```

### Running Workers

```bash
cd apps/backend

# Run all workers
npm run workers

# Run specific worker
npm run worker:market-data
npm run worker:alert
npm run worker:forecast
```

## Database Management

### Create a New Migration

```bash
cd apps/backend
npx prisma migrate dev --name migration_name
```

### Reset Database

```bash
cd apps/backend
npx prisma migrate reset
```

### View Database in Prisma Studio

```bash
cd apps/backend
npx prisma studio
```

### Seed Database

```bash
cd apps/backend
npx prisma db seed
```

## Troubleshooting

### Port Already in Use

If a port is already in use, you can change it in the `.env` file:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5433/energy_analytics"
REDIS_URL="redis://localhost:6380"
RABBITMQ_URL="amqp://guest:guest@localhost:5673"
```

### Database Connection Issues

Ensure PostgreSQL is running:
```bash
# macOS/Linux
brew services status postgresql@15
# or
sudo systemctl status postgresql
```

### Redis Connection Issues

Ensure Redis is running:
```bash
# macOS/Linux
brew services status redis
# or
sudo systemctl status redis
```

### RabbitMQ Connection Issues

Ensure RabbitMQ is running:
```bash
# macOS/Linux
brew services status rabbitmq
# or
sudo systemctl status rabbitmq-server
```

### Permission Denied Errors

If you encounter permission errors, ensure you have the correct permissions:

```bash
# Fix file permissions
chmod +x scripts/*.sh
```

### Module Not Found Errors

If you encounter module not found errors, try:

```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

## Production Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for production deployment instructions.

## Next Steps

- Read the [API Documentation](./API.md) to understand available endpoints
- Check the [Architecture Documentation](./ARCHITECTURE.md) to understand the system design
- Review the [Database Documentation](./DATABASE.md) to understand the data model
