# API Documentation

## Base URL
```
http://localhost:3001/api
```

## Authentication

Most endpoints require authentication using JWT tokens. Include the token in the Authorization header:

```
Authorization: Bearer <access_token>
```

## Endpoints

### Authentication

#### POST /auth/register
Register a new user account.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "firstName": "John",
  "lastName": "Doe"
}
```

**Response:**
```json
{
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "role": "USER"
  },
  "tokens": {
    "accessToken": "jwt_token",
    "refreshToken": "refresh_token"
  }
}
```

#### POST /auth/login
Authenticate a user.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "role": "USER"
  },
  "tokens": {
    "accessToken": "jwt_token",
    "refreshToken": "refresh_token"
  }
}
```

#### POST /auth/logout
Logout a user.

**Request Body:**
```json
{
  "refreshToken": "refresh_token"
}
```

#### POST /auth/refresh
Refresh access token.

**Request Body:**
```json
{
  "refreshToken": "refresh_token"
}
```

**Response:**
```json
{
  "accessToken": "new_jwt_token"
}
```

#### GET /auth/me
Get current user information.

**Response:**
```json
{
  "id": "uuid",
  "email": "user@example.com",
  "firstName": "John",
  "lastName": "Doe",
  "role": "USER"
}
```

### Dashboard

#### GET /dashboard/metrics
Get dashboard metrics.

**Response:**
```json
{
  "currentElectricityPrice": 120.5,
  "currentGasPrice": 45.2,
  "currentCarbonPrice": 85.3,
  "activeAlerts": 5,
  "aiInsights": ["Price expected to rise"],
  "marketSentimentScore": 75,
  "forecastAccuracy": 85.5
}
```

#### GET /dashboard/overview
Get dashboard overview statistics.

**Response:**
```json
{
  "totalUsers": 100,
  "totalAlerts": 50,
  "totalReports": 25,
  "totalDocuments": 200
}
```

### Analytics

#### GET /analytics
Get analytics data.

**Query Parameters:**
- `type`: electricity | gas | carbon | demand | supply
- `period`: daily | weekly | monthly

**Response:**
```json
{
  "electricity": {
    "dataPoints": [
      {
        "timestamp": "2024-01-01T00:00:00Z",
        "value": 120.5
      }
    ],
    "movingAverage": 125.3,
    "volatility": 5.2,
    "percentageChange": 2.5,
    "trend": "up"
  }
}
```

#### GET /analytics/electricity
Get electricity analytics.

**Query Parameters:**
- `period`: daily | weekly | monthly

#### GET /analytics/gas
Get gas analytics.

**Query Parameters:**
- `period`: daily | weekly | monthly

#### GET /analytics/carbon
Get carbon analytics.

**Query Parameters:**
- `period`: daily | weekly | monthly

#### GET /analytics/demand
Get demand analytics.

**Query Parameters:**
- `period`: daily | weekly | monthly

#### GET /analytics/supply
Get supply analytics.

**Query Parameters:**
- `period`: daily | weekly | monthly

### Forecasts

#### GET /forecast
Get forecasts.

**Query Parameters:**
- `type`: electricity | gas | demand | supply
- `region`: Geographic region

**Response:**
```json
{
  "predictions": [
    {
      "timestamp": "2024-01-02T00:00:00Z",
      "predictedValue": 125.3
    }
  ],
  "model": "linear_regression",
  "accuracy": 85.5,
  "region": "DE",
  "type": "electricity"
}
```

#### GET /forecast/electricity
Get electricity forecasts.

**Query Parameters:**
- `region`: Geographic region

#### GET /forecast/gas
Get gas forecasts.

**Query Parameters:**
- `region`: Geographic region

#### GET /forecast/demand
Get demand forecasts.

**Query Parameters:**
- `region`: Geographic region

#### GET /forecast/supply
Get supply forecasts.

**Query Parameters:**
- `region`: Geographic region

#### POST /forecast/generate
Generate a new forecast.

**Request Body:**
```json
{
  "type": "electricity",
  "region": "DE",
  "horizon": 24
}
```

### Alerts

#### GET /alert
Get alerts.

**Query Parameters:**
- `status`: ACTIVE | RESOLVED | DISMISSED
- `severity`: LOW | MEDIUM | HIGH

**Response:**
```json
[
  {
    "id": "uuid",
    "title": "Price Threshold Exceeded",
    "description": "Electricity price exceeded €150/MWh",
    "type": "PRICE_THRESHOLD",
    "severity": "HIGH",
    "status": "ACTIVE",
    "region": "DE",
    "triggeredAt": "2024-01-01T12:00:00Z"
  }
]
```

#### GET /alert/:id
Get alert by ID.

#### POST /alert
Create a new alert.

**Request Body:**
```json
{
  "title": "Price Alert",
  "description": "Alert when price exceeds threshold",
  "type": "PRICE_THRESHOLD",
  "severity": "MEDIUM",
  "region": "DE",
  "conditions": {
    "priceThreshold": 150
  }
}
```

#### PUT /alert/:id
Update an alert.

#### DELETE /alert/:id
Delete an alert.

#### POST /alert/:id/resolve
Resolve an alert.

#### POST /alert/:id/dismiss
Dismiss an alert.

### Chat

#### POST /chat/message
Send a chat message.

**Request Body:**
```json
{
  "message": "What is the current electricity price?",
  "sessionId": "uuid (optional)"
}
```

**Response:**
```json
{
  "sessionId": "uuid",
  "response": "The current electricity price is €120.5/MWh",
  "sources": ["document1.pdf"]
}
```

#### GET /chat/sessions
Get chat sessions.

**Response:**
```json
[
  {
    "id": "uuid",
    "title": "Price Inquiry",
    "createdAt": "2024-01-01T10:00:00Z",
    "updatedAt": "2024-01-01T10:05:00Z"
  }
]
```

#### GET /chat/sessions/:id
Get chat session by ID.

#### DELETE /chat/sessions/:id
Delete a chat session.

### Documents

#### POST /document/upload
Upload a document.

**Request:** multipart/form-data
- `file`: PDF or TXT file

**Response:**
```json
{
  "id": "uuid",
  "title": "document.pdf",
  "fileType": "PDF",
  "fileSize": 1024000
}
```

#### GET /document
Get documents.

**Response:**
```json
[
  {
    "id": "uuid",
    "title": "Market Report Q1 2024",
    "fileType": "PDF",
    "fileSize": 1024000,
    "uploadedAt": "2024-01-01T10:00:00Z"
  }
]
```

#### GET /document/:id
Get document by ID.

#### DELETE /document/:id
Delete a document.

#### POST /document/search
Search documents.

**Request Body:**
```json
{
  "query": "electricity price trends",
  "limit": 10
}
```

**Response:**
```json
[
  {
    "id": "uuid",
    "title": "document.pdf",
    "score": 0.95,
    "snippet": "Electricity prices have been trending upward..."
  }
]
```

### Reports

#### GET /report
Get reports.

**Query Parameters:**
- `isPublished`: true | false

**Response:**
```json
[
  {
    "id": "uuid",
    "title": "Weekly Market Report",
    "summary": "Market overview for the week",
    "reportDate": "2024-01-01",
    "isPublished": true,
    "tags": ["electricity", "gas"]
  }
]
```

#### GET /report/:id
Get report by ID.

#### POST /report
Create a new report.

**Request Body:**
```json
{
  "title": "Market Report",
  "summary": "Report summary",
  "content": "Full report content",
  "tags": ["electricity"]
}
```

#### PUT /report/:id
Update a report.

#### DELETE /report/:id
Delete a report.

#### POST /report/:id/publish
Publish a report.

### Admin

#### GET /admin/users
Get all users (Admin only).

**Query Parameters:**
- `page`: Page number
- `limit`: Items per page

#### GET /admin/users/:id
Get user by ID (Admin only).

#### PUT /admin/users/:id
Update user (Admin only).

#### DELETE /admin/users/:id
Delete user (Admin only).

#### GET /admin/audit-logs
Get audit logs (Admin only).

**Query Parameters:**
- `page`: Page number
- `limit`: Items per page

#### GET /admin/health
Get system health status (Admin only).

**Response:**
```json
{
  "status": "healthy",
  "services": {
    "database": "connected",
    "redis": "connected",
    "rabbitmq": "connected",
    "qdrant": "connected"
  },
  "metrics": {
    "users": 100,
    "activeAlerts": 5,
    "publishedReports": 25,
    "documents": 200
  }
}
```

### User

#### GET /user/profile
Get user profile.

**Response:**
```json
{
  "id": "uuid",
  "email": "user@example.com",
  "firstName": "John",
  "lastName": "Doe",
  "role": "USER"
}
```

#### PUT /user/profile
Update user profile.

**Request Body:**
```json
{
  "firstName": "John",
  "lastName": "Doe"
}
```

#### POST /user/change-password
Change user password.

**Request Body:**
```json
{
  "currentPassword": "old_password",
  "newPassword": "new_password"
}
```

#### GET /user/preferences
Get user preferences.

**Response:**
```json
{
  "timezone": "UTC",
  "currency": "EUR",
  "language": "en",
  "notifications": {
    "email": true,
    "slack": false
  }
}
```

#### PUT /user/preferences
Update user preferences.

**Request Body:**
```json
{
  "timezone": "Europe/Berlin",
  "currency": "EUR",
  "language": "de"
}
```

## Error Responses

All endpoints may return error responses in the following format:

```json
{
  "error": "Error message",
  "code": "ERROR_CODE"
}
```

### Common Error Codes
- `UNAUTHORIZED`: Invalid or missing authentication
- `FORBIDDEN`: Insufficient permissions
- `NOT_FOUND`: Resource not found
- `VALIDATION_ERROR`: Invalid request data
- `INTERNAL_ERROR`: Server error

## Rate Limiting

API requests are rate limited to 100 requests per minute per user.

## Pagination

List endpoints support pagination using `page` and `limit` query parameters.

Default: page=1, limit=20
Maximum: limit=100
