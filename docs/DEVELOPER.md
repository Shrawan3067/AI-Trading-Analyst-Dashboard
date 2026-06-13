# Developer Guide

## Development Environment Setup

### Prerequisites

- Node.js 20+
- Docker and Docker Compose
- Git
- VS Code (recommended)

### Getting Started

1. **Clone the repository**
```bash
git clone https://github.com/yourusername/energy-analytics-dashboard.git
cd energy-analytics-dashboard
```

2. **Install dependencies**
```bash
npm install
cd apps/backend && npm install
cd ../frontend && npm install
```

3. **Start infrastructure**
```bash
docker-compose up -d postgres redis rabbitmq qdrant
```

4. **Configure environment**
```bash
cp .env.example .env
# Edit .env with your configuration
```

5. **Run database migrations**
```bash
cd apps/backend
npx prisma migrate dev
npx prisma generate
```

6. **Start development servers**
```bash
# Terminal 1 - Backend
cd apps/backend
npm run dev

# Terminal 2 - Frontend
cd apps/frontend
npm run dev
```

## Project Structure

```
energy-analytics-dashboard/
├── apps/
│   ├── backend/              # Express.js API
│   │   ├── prisma/          # Database schema and migrations
│   │   ├── src/
│   │   │   ├── config/      # Configuration files
│   │   │   ├── controllers/ # Request handlers
│   │   │   ├── middleware/  # Express middleware
│   │   │   ├── routes/      # API routes
│   │   │   ├── services/    # Business logic
│   │   │   ├── workers/     # Background workers
│   │   │   ├── types/       # TypeScript types
│   │   │   ├── utils/       # Utility functions
│   │   │   └── index.ts     # Application entry point
│   │   └── package.json
│   └── frontend/            # React application
│       ├── public/          # Static assets
│       ├── src/
│       │   ├── components/  # React components
│       │   ├── lib/         # API client
│       │   ├── pages/       # Page components
│       │   ├── store/       # State management
│       │   ├── App.tsx      # Root component
│       │   └── main.tsx     # Entry point
│       └── package.json
├── docker/                  # Docker configurations
│   ├── backend/
│   │   └── Dockerfile
│   └── frontend/
│       ├── Dockerfile
│       └── nginx.conf
├── docs/                    # Documentation
├── .github/                 # GitHub Actions workflows
├── docker-compose.yml       # Infrastructure services
├── package.json             # Root package.json
└── turbo.json               # Turborepo configuration
```

## Backend Development

### Adding a New API Endpoint

1. **Create the route** in `src/routes/`
```typescript
// src/routes/newFeature.ts
import { Router } from 'express'
import { newFeatureController } from '../controllers/newFeatureController'
import { authenticate } from '../middleware/auth'

const router = Router()

router.get('/', authenticate, newFeatureController.getAll)
router.post('/', authenticate, newFeatureController.create)

export default router
```

2. **Register the route** in `src/index.ts`
```typescript
import newFeatureRoutes from './routes/newFeature'

app.use('/api/new-feature', newFeatureRoutes)
```

3. **Create the controller** in `src/controllers/`
```typescript
// src/controllers/newFeatureController.ts
import { Request, Response } from 'express'
import { newFeatureService } from '../services/newFeatureService'

export const newFeatureController = {
  getAll: async (req: Request, res: Response) => {
    try {
      const data = await newFeatureService.getAll()
      res.json(data)
    } catch (error) {
      res.status(500).json({ error: 'Internal server error' })
    }
  },
  create: async (req: Request, res: Response) => {
    try {
      const data = await newFeatureService.create(req.body)
      res.status(201).json(data)
    } catch (error) {
      res.status(500).json({ error: 'Internal server error' })
    }
  }
}
```

4. **Create the service** in `src/services/`
```typescript
// src/services/newFeatureService.ts
import { prisma } from '../config/database'

export const newFeatureService = {
  getAll: async () => {
    return await prisma.newFeature.findMany()
  },
  create: async (data: any) => {
    return await prisma.newFeature.create({ data })
  }
}
```

### Adding a New Database Model

1. **Update Prisma schema** in `prisma/schema.prisma`
```prisma
model NewFeature {
  id        String   @id @default(uuid())
  name      String
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

2. **Generate migration**
```bash
npx prisma migrate dev --name add_new_feature
```

3. **Generate Prisma Client**
```bash
npx prisma generate
```

### Adding a New Worker

1. **Create the worker** in `src/workers/`
```typescript
// src/workers/newWorker.ts
import { connectRabbitMQ } from '../config/rabbitmq'
import logger from '../utils/logger'

export async function startNewWorker() {
  const connection = await connectRabbitMQ()
  const channel = await connection.createChannel()
  
  const queue = 'new-queue'
  await channel.assertQueue(queue, { durable: true })
  
  channel.consume(queue, async (msg) => {
    if (msg) {
      try {
        const data = JSON.parse(msg.content.toString())
        // Process data
        logger.info('Processed message', data)
        channel.ack(msg)
      } catch (error) {
        logger.error('Error processing message', error)
        channel.nack(msg)
      }
    }
  })
}
```

2. **Register worker** in `src/workers/index.ts`
```typescript
import { startNewWorker } from './newWorker'

async function startAllWorkers() {
  await startNewWorker()
  // ... other workers
}

startAllWorkers()
```

## Frontend Development

### Adding a New Page

1. **Create the page component** in `src/pages/`
```typescript
// src/pages/NewPage.tsx
import { useQuery } from '@tanstack/react-query'
import { newFeatureAPI } from '../lib/api'

export default function NewPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['newFeature'],
    queryFn: () => newFeatureAPI.getAll().then(res => res.data)
  })

  if (isLoading) return <div>Loading...</div>

  return (
    <div>
      <h1>New Page</h1>
      {/* Render data */}
    </div>
  )
}
```

2. **Add route** in `src/App.tsx`
```typescript
import NewPage from './pages/NewPage'

// Add to routes
<Route path="/new-page" element={<ProtectedRoute><NewPage /></ProtectedRoute>} />
```

3. **Add navigation link** in `src/components/Layout.tsx`
```typescript
<NavLink to="/new-page">New Page</NavLink>
```

### Adding a New API Client Method

1. **Add to API client** in `src/lib/api.ts`
```typescript
export const newFeatureAPI = {
  getAll: () => api.get('/new-feature'),
  create: (data: any) => api.post('/new-feature', data),
}
```

### Adding State Management

1. **Create a store** in `src/store/`
```typescript
// src/store/newStore.ts
import { create } from 'zustand'

interface NewStore {
  data: any[]
  setData: (data: any[]) => void
}

export const useNewStore = create<NewStore>((set) => ({
  data: [],
  setData: (data) => set({ data })
}))
```

2. **Use the store** in components
```typescript
import { useNewStore } from '../store/newStore'

const { data, setData } = useNewStore()
```

## Testing

### Backend Testing

```bash
cd apps/backend
npm test
```

### Frontend Testing

```bash
cd apps/frontend
npm test
```

### Writing Tests

**Backend test example:**
```typescript
// src/__tests__/newService.test.ts
import { describe, it, expect } from '@jest/globals'
import { newService } from '../services/newService'

describe('NewService', () => {
  it('should return data', async () => {
    const result = await newService.getAll()
    expect(result).toBeDefined()
  })
})
```

**Frontend test example:**
```typescript
// src/__tests__/NewPage.test.tsx
import { render, screen } from '@testing-library/react'
import NewPage from '../pages/NewPage'

describe('NewPage', () => {
  it('renders page title', () => {
    render(<NewPage />)
    expect(screen.getByText('New Page')).toBeInTheDocument()
  })
})
```

## Code Style

### Backend

- Use TypeScript strict mode
- Follow functional programming patterns
- Use async/await for asynchronous operations
- Add JSDoc comments for complex functions
- Use descriptive variable names

### Frontend

- Use TypeScript strict mode
- Use functional components with hooks
- Follow React best practices
- Use Tailwind CSS for styling
- Keep components small and focused

## Git Workflow

### Branching Strategy

- `main`: Production branch
- `develop`: Development branch
- `feature/*`: Feature branches
- `bugfix/*`: Bug fix branches

### Commit Messages

Follow conventional commits:
```
feat: add new feature
fix: fix bug in authentication
docs: update documentation
refactor: refactor code
test: add tests
chore: update dependencies
```

### Pull Request Process

1. Create feature branch from `develop`
2. Make changes and commit
3. Push to remote
4. Create pull request to `develop`
5. Request code review
6. Address feedback
7. Merge after approval

## Debugging

### Backend Debugging

```bash
# Run with debug mode
NODE_ENV=development npm run dev
```

Use VS Code debugger with launch configuration:
```json
{
  "type": "node",
  "request": "launch",
  "name": "Debug Backend",
  "program": "${workspaceFolder}/apps/backend/src/index.ts",
  "skipFiles": ["<node_internals>/**"]
}
```

### Frontend Debugging

Use browser DevTools or VS Code debugger.

## Performance Optimization

### Backend

- Use Redis caching for frequently accessed data
- Implement database query optimization
- Use connection pooling
- Add database indexes

### Frontend

- Use React Query for data caching
- Implement code splitting
- Optimize images and assets
- Use lazy loading for components

## Common Issues

### Port Already in Use

```bash
# Find process using port
lsof -i :3001

# Kill process
kill -9 <PID>
```

### Database Connection Issues

```bash
# Check PostgreSQL status
docker-compose ps postgres

# View logs
docker-compose logs postgres
```

### Module Not Found

```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

## Resources

- [Prisma Documentation](https://www.prisma.io/docs)
- [Express.js Documentation](https://expressjs.com/)
- [React Documentation](https://react.dev/)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [Docker Documentation](https://docs.docker.com/)

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## License

This project is licensed under the MIT License.
