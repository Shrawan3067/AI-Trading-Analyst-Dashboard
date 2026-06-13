# Deployment Guide

## Overview

This guide covers deploying the Energy Trading Analytics Platform to production using Docker and Docker Compose.

## Prerequisites

- Docker and Docker Compose installed
- A server with at least 4GB RAM and 2 CPU cores
- SSL certificate (recommended for production)
- Domain name configured

## Environment Configuration

### Production Environment Variables

Create a production `.env` file:

```env
# Database
DATABASE_URL="postgresql://user:password@postgres:5432/energy_analytics"

# Redis
REDIS_URL="redis://redis:6379"

# RabbitMQ
RABBITMQ_URL="amqp://guest:guest@rabbitmq:5672"

# Qdrant
QDRANT_URL="http://qdrant:6333"

# JWT (use strong, randomly generated secrets)
JWT_SECRET="your-production-secret-key-min-32-chars"
JWT_EXPIRES_IN="15m"
REFRESH_TOKEN_EXPIRES_IN="7d"

# OpenAI
OPENAI_API_KEY="your-production-openai-api-key"

# SMTP
SMTP_HOST="smtp.your-provider.com"
SMTP_PORT=587
SMTP_USER="your-email@example.com"
SMTP_PASSWORD="your-smtp-password"

# Slack (optional)
SLACK_WEBHOOK_URL="your-production-slack-webhook"

# Telegram (optional)
TELEGRAM_BOT_TOKEN="your-production-telegram-token"
TELEGRAM_CHAT_ID="your-production-telegram-chat-id"

# Frontend
VITE_API_URL="https://api.yourdomain.com"
```

## Docker Deployment

### 1. Build Docker Images

```bash
# Build backend image
docker build -f docker/backend/Dockerfile -t energy-analytics-backend:latest ./apps/backend

# Build frontend image
docker build -f docker/frontend/Dockerfile -t energy-analytics-frontend:latest ./apps/frontend
```

### 2. Push to Docker Registry (Optional)

```bash
# Login to Docker Hub
docker login

# Tag images
docker tag energy-analytics-backend:latest yourusername/energy-analytics-backend:latest
docker tag energy-analytics-frontend:latest yourusername/energy-analytics-frontend:latest

# Push images
docker push yourusername/energy-analytics-backend:latest
docker push yourusername/energy-analytics-frontend:latest
```

### 3. Deploy with Docker Compose

Update `docker-compose.yml` for production:

```yaml
version: '3.8'

services:
  postgres:
    image: postgres:15
    environment:
      POSTGRES_USER: ${POSTGRES_USER:-postgres}
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD:-postgres}
      POSTGRES_DB: ${POSTGRES_DB:-energy_analytics}
    volumes:
      - postgres_data:/var/lib/postgresql/data
    restart: unless-stopped
    networks:
      - app-network

  redis:
    image: redis:7
    volumes:
      - redis_data:/data
    restart: unless-stopped
    networks:
      - app-network

  rabbitmq:
    image: rabbitmq:3-management
    environment:
      RABBITMQ_DEFAULT_USER: ${RABBITMQ_USER:-guest}
      RABBITMQ_DEFAULT_PASS: ${RABBITMQ_PASSWORD:-guest}
    volumes:
      - rabbitmq_data:/var/lib/rabbitmq
    restart: unless-stopped
    networks:
      - app-network

  qdrant:
    image: qdrant/qdrant:latest
    volumes:
      - qdrant_data:/qdrant/storage
    restart: unless-stopped
    networks:
      - app-network

  backend:
    image: yourusername/energy-analytics-backend:latest
    environment:
      NODE_ENV: production
      DATABASE_URL: ${DATABASE_URL}
      REDIS_URL: ${REDIS_URL}
      RABBITMQ_URL: ${RABBITMQ_URL}
      QDRANT_URL: ${QDRANT_URL}
      JWT_SECRET: ${JWT_SECRET}
      OPENAI_API_KEY: ${OPENAI_API_KEY}
    depends_on:
      - postgres
      - redis
      - rabbitmq
      - qdrant
    restart: unless-stopped
    networks:
      - app-network

  frontend:
    image: yourusername/energy-analytics-frontend:latest
    environment:
      VITE_API_URL: ${VITE_API_URL}
    depends_on:
      - backend
    restart: unless-stopped
    networks:
      - app-network

  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf:ro
      - ./ssl:/etc/nginx/ssl:ro
    depends_on:
      - frontend
      - backend
    restart: unless-stopped
    networks:
      - app-network

volumes:
  postgres_data:
  redis_data:
  rabbitmq_data:
  qdrant_data:

networks:
  app-network:
    driver: bridge
```

### 4. Configure Nginx

Create `nginx.conf`:

```nginx
events {
    worker_connections 1024;
}

http {
    upstream backend {
        server backend:3001;
    }

    upstream frontend {
        server frontend:80;
    }

    # Redirect HTTP to HTTPS
    server {
        listen 80;
        server_name yourdomain.com;
        return 301 https://$server_name$request_uri;
    }

    # HTTPS server
    server {
        listen 443 ssl http2;
        server_name yourdomain.com;

        ssl_certificate /etc/nginx/ssl/cert.pem;
        ssl_certificate_key /etc/nginx/ssl/key.pem;
        ssl_protocols TLSv1.2 TLSv1.3;
        ssl_ciphers HIGH:!aNULL:!MD5;

        # Frontend
        location / {
            proxy_pass http://frontend;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
        }

        # Backend API
        location /api {
            proxy_pass http://backend;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
        }
    }
}
```

### 5. Deploy

```bash
# Copy environment file to server
scp .env user@yourserver:/opt/energy-analytics/

# Copy docker-compose.yml to server
scp docker-compose.yml user@yourserver:/opt/energy-analytics/

# Copy nginx config to server
scp nginx.conf user@yourserver:/opt/energy-analytics/

# SSH to server
ssh user@yourserver

# Navigate to deployment directory
cd /opt/energy-analytics

# Start services
docker-compose up -d

# Run database migrations
docker-compose exec backend npx prisma migrate deploy

# Check logs
docker-compose logs -f
```

## CI/CD Deployment

The project includes GitHub Actions workflows for automated deployment.

### Required Secrets

Configure these secrets in your GitHub repository:

- `DOCKER_USERNAME`: Docker Hub username
- `DOCKER_PASSWORD`: Docker Hub password/token
- `DEPLOY_HOST`: Server hostname/IP
- `DEPLOY_USER`: SSH username
- `DEPLOY_SSH_KEY`: SSH private key

### Deployment Workflow

1. Push to `main` branch
2. GitHub Actions runs CI tests
3. Docker images are built and pushed
4. Server pulls new images
5. Services are restarted with zero downtime

## Monitoring

### Health Checks

Check service health:

```bash
# Backend health
curl https://api.yourdomain.com/api/health

# Database health
docker-compose exec postgres pg_isready

# Redis health
docker-compose exec redis redis-cli ping

# RabbitMQ health
curl http://localhost:15672/api/healthchecks
```

### Logs

View logs for all services:

```bash
docker-compose logs -f
```

View logs for specific service:

```bash
docker-compose logs -f backend
docker-compose logs -f frontend
```

### Metrics

Set up monitoring with:
- Prometheus for metrics collection
- Grafana for visualization
- Sentry for error tracking

## Scaling

### Horizontal Scaling

To scale the backend:

```bash
docker-compose up -d --scale backend=3
```

To scale the frontend:

```bash
docker-compose up -d --scale frontend=2
```

### Load Balancing

Use a load balancer (nginx, HAProxy, or cloud provider LB) to distribute traffic across multiple instances.

## Backup Strategy

### Database Backup

```bash
# Backup PostgreSQL
docker-compose exec postgres pg_dump -U postgres energy_analytics > backup.sql

# Restore PostgreSQL
docker-compose exec -T postgres psql -U postgres energy_analytics < backup.sql
```

### Automated Backups

Set up cron jobs for automated backups:

```bash
# Daily backup at 2 AM
0 2 * * * docker-compose exec postgres pg_dump -U postgres energy_analytics > /backups/backup_$(date +\%Y\%m\%d).sql
```

### Volume Backup

```bash
# Backup all volumes
docker run --rm -v energy-analytics_postgres_data:/data -v $(pwd)/backups:/backup alpine tar czf /backup/postgres_backup.tar.gz /data
```

## Security

### SSL/TLS

Use Let's Encrypt for free SSL certificates:

```bash
# Install certbot
sudo apt-get install certbot

# Generate certificates
sudo certbot certonly --standalone -d yourdomain.com

# Copy certificates
sudo cp /etc/letsencrypt/live/yourdomain.com/fullchain.pem /opt/energy-analytics/ssl/cert.pem
sudo cp /etc/letsencrypt/live/yourdomain.com/privkey.pem /opt/energy-analytics/ssl/key.pem
```

### Firewall

Configure firewall rules:

```bash
# Allow HTTP
sudo ufw allow 80/tcp

# Allow HTTPS
sudo ufw allow 443/tcp

# Allow SSH
sudo ufw allow 22/tcp

# Enable firewall
sudo ufw enable
```

### Secrets Management

Use environment-specific secrets:
- Never commit secrets to version control
- Use secret management tools (HashiCorp Vault, AWS Secrets Manager)
- Rotate secrets regularly

## Troubleshooting

### Container Won't Start

```bash
# Check container logs
docker-compose logs <service-name>

# Check container status
docker-compose ps

# Restart container
docker-compose restart <service-name>
```

### Database Connection Issues

```bash
# Check if PostgreSQL is running
docker-compose ps postgres

# Check PostgreSQL logs
docker-compose logs postgres

# Test connection
docker-compose exec postgres psql -U postgres -d energy_analytics
```

### High Memory Usage

```bash
# Check resource usage
docker stats

# Limit container memory
# Add to docker-compose.yml:
services:
  backend:
    deploy:
      resources:
        limits:
          memory: 1G
```

## Performance Optimization

### Database Optimization

- Add indexes to frequently queried columns
- Use connection pooling
- Enable query caching in Redis
- Archive old data

### Application Optimization

- Enable gzip compression in nginx
- Use CDN for static assets
- Implement request caching
- Optimize database queries

## Maintenance

### Updates

```bash
# Pull latest images
docker-compose pull

# Recreate containers
docker-compose up -d --force-recreate

# Run migrations
docker-compose exec backend npx prisma migrate deploy
```

### Cleanup

```bash
# Remove stopped containers
docker container prune

# Remove unused images
docker image prune

# Remove unused volumes
docker volume prune
```

## Support

For issues or questions:
- Check the GitHub Issues
- Review the documentation
- Contact the development team
