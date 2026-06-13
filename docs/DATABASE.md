# Database Schema Documentation

## Overview

The database schema is defined using Prisma ORM and stored in PostgreSQL. It supports user management, market data storage, analytics, forecasting, alerts, reports, chat sessions, and document management.

## Entity Relationship Diagram

```
┌─────────────┐       ┌─────────────┐       ┌─────────────┐
│    User     │───────│    Role     │       │  Permission │
└─────────────┘       └─────────────┘       └─────────────┘
       │
       ├── EnergyPrice
       ├── GasPrice
       ├── CarbonPrice
       ├── WeatherData
       ├── MarketForecast
       ├── MarketAlert
       ├── MarketReport
       ├── ChatSession
       ├── ChatMessage
       ├── Document
       ├── AuditLog
       ├── Notification
       └── UserPreference
```

## Tables

### User
Stores user account information and authentication data.

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| email | String | Unique email address |
| password | String | Hashed password |
| firstName | String | User's first name |
| lastName | String | User's last name |
| role | Enum | USER, ADMIN, ANALYST |
| isActive | Boolean | Account status |
| createdAt | DateTime | Account creation timestamp |
| updatedAt | DateTime | Last update timestamp |

### Role
Defines user roles and their associated permissions.

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| name | Enum | USER, ADMIN, ANALYST |
| permissions | Permission[] | Array of permissions |

### EnergyPrice
Stores electricity price data from various markets.

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| timestamp | DateTime | Price timestamp |
| market | String | Market identifier (EPEX, Nord Pool, etc.) |
| region | String | Geographic region |
| value | Decimal | Price in EUR/MWh |
| currency | String | Currency code |
| createdAt | DateTime | Record creation timestamp |

### GasPrice
Stores natural gas price data.

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| timestamp | DateTime | Price timestamp |
| market | String | Market identifier |
| region | String | Geographic region |
| value | Decimal | Price in EUR/MWh |
| currency | String | Currency code |
| createdAt | DateTime | Record creation timestamp |

### CarbonPrice
Stores carbon emission allowance prices.

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| timestamp | DateTime | Price timestamp |
| market | String | Market identifier (EU ETS) |
| value | Decimal | Price in EUR/ton |
| currency | String | Currency code |
| createdAt | DateTime | Record creation timestamp |

### WeatherData
Stores weather information affecting energy demand.

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| timestamp | DateTime | Weather timestamp |
| region | String | Geographic region |
| temperature | Decimal | Temperature in Celsius |
| humidity | Decimal | Humidity percentage |
| windSpeed | Decimal | Wind speed in m/s |
| createdAt | DateTime | Record creation timestamp |

### MarketForecast
Stores AI-generated market forecasts.

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| type | Enum | ELECTRICITY, GAS, DEMAND, SUPPLY |
| model | String | Forecast model name |
| region | String | Geographic region |
| predictions | Json | Array of prediction data points |
| accuracy | Decimal | Historical accuracy percentage |
| createdAt | DateTime | Forecast creation timestamp |

### MarketAlert
Stores user-defined and system-generated alerts.

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| userId | UUID | Foreign key to User |
| title | String | Alert title |
| description | String | Alert description |
| type | Enum | PRICE_THRESHOLD, DEMAND_SPIKE, WEATHER_ANOMALY |
| severity | Enum | LOW, MEDIUM, HIGH |
| status | Enum | ACTIVE, RESOLVED, DISMISSED |
| region | String | Geographic region |
| triggeredAt | DateTime | Alert trigger timestamp |
| resolvedAt | DateTime | Alert resolution timestamp |
| createdAt | DateTime | Alert creation timestamp |

### MarketReport
Stores generated market analysis reports.

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| title | String | Report title |
| summary | String | Report summary |
| content | Text | Full report content |
| tags | String[] | Report tags |
| reportDate | DateTime | Report date |
| isPublished | Boolean | Publication status |
| createdAt | DateTime | Report creation timestamp |

### ChatSession
Stores AI chat conversation sessions.

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| userId | UUID | Foreign key to User |
| title | String | Session title |
| createdAt | DateTime | Session creation timestamp |
| updatedAt | DateTime | Last update timestamp |

### ChatMessage
Stores individual chat messages.

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| sessionId | UUID | Foreign key to ChatSession |
| role | Enum | USER, ASSISTANT |
| content | Text | Message content |
| createdAt | DateTime | Message timestamp |

### Document
Stores uploaded documents for knowledge base.

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| userId | UUID | Foreign key to User |
| title | String | Document title |
| fileType | String | File type (PDF, TXT) |
| fileSize | Int | File size in bytes |
| content | Text | Extracted text content |
| embedding | Float[] | Vector embedding |
| uploadedAt | DateTime | Upload timestamp |

### AuditLog
Stores system audit trail.

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| userId | UUID | Foreign key to User |
| action | String | Action performed |
| resource | String | Resource affected |
| details | Json | Action details |
| ipAddress | String | User IP address |
| userAgent | String | User agent string |
| createdAt | DateTime | Log timestamp |

### Notification
Stores user notifications.

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| userId | UUID | Foreign key to User |
| type | Enum | ALERT, REPORT, SYSTEM |
| title | String | Notification title |
| message | Text | Notification message |
| isRead | Boolean | Read status |
| createdAt | DateTime | Creation timestamp |

### UserPreference
Stores user-specific preferences.

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| userId | UUID | Foreign key to User |
| timezone | String | User timezone |
| currency | String | Preferred currency |
| language | String | Preferred language |
| notifications | Json | Notification preferences |
| createdAt | DateTime | Creation timestamp |
| updatedAt | DateTime | Last update timestamp |

## Indexes

### Performance Indexes
- `User.email` (unique)
- `EnergyPrice.timestamp` + `EnergyPrice.market`
- `GasPrice.timestamp` + `GasPrice.market`
- `CarbonPrice.timestamp`
- `MarketAlert.userId` + `MarketAlert.status`
- `ChatSession.userId`
- `Document.userId`

### Foreign Key Indexes
- All foreign key columns are indexed for join performance

## Data Retention

### Market Data
- Energy/Gas/Carbon prices: Retained for 2 years
- Weather data: Retained for 1 year
- Forecasts: Retained for 6 months

### User Data
- Chat sessions: Retained for 1 year
- Audit logs: Retained for 2 years
- Notifications: Retained for 6 months

## Backup Strategy

- Daily full backups at 2:00 AM UTC
- Point-in-time recovery enabled
- Backups retained for 30 days
- Off-site backup replication
