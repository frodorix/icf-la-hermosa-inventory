# ICF La Hermosa - System Architecture

## Overview

The ICF La Hermosa Inventory Management System is built using a serverless architecture on AWS, with a Next.js frontend deployed separately. This document describes the system architecture, data flow, and design decisions.

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│                          CLIENT LAYER                                │
│                                                                       │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │                    Next.js Frontend (SPA)                     │  │
│  │  ┌────────────┐  ┌────────────┐  ┌────────────┐             │  │
│  │  │   Login    │  │ Dashboard  │  │ Inventory  │             │  │
│  │  │   Page     │  │    Page    │  │   Pages    │             │  │
│  │  └────────────┘  └────────────┘  └────────────┘             │  │
│  │                                                                │  │
│  │  ┌────────────┐  ┌────────────┐  ┌────────────┐             │  │
│  │  │   Areas    │  │   Users    │  │  Reports   │             │  │
│  │  │   Page     │  │   Page     │  │   Page     │             │  │
│  │  └────────────┘  └────────────┘  └────────────┘             │  │
│  └──────────────────────────────────────────────────────────────┘  │
│                              │                                       │
│                              │ HTTPS/REST API                        │
│                              ▼                                       │
└─────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────┐
│                          AWS CLOUD                                   │
│                                                                       │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │                    API Gateway (REST API)                     │  │
│  │                                                                │  │
│  │  ┌─────────────────────────────────────────────────────────┐ │  │
│  │  │  Endpoints:                                              │ │  │
│  │  │  • POST   /auth/login                                    │ │  │
│  │  │  • GET    /inventory                                     │ │  │
│  │  │  • GET    /inventory/{id}                                │ │  │
│  │  │  • POST   /inventory                                     │ │  │
│  │  │  • PUT    /inventory/{id}                                │ │  │
│  │  │  • DELETE /inventory/{id}                                │ │  │
│  │  │  • GET    /areas                                         │ │  │
│  │  │  • POST   /areas                                         │ │  │
│  │  └─────────────────────────────────────────────────────────┘ │  │
│  │                                                                │  │
│  │  Features:                                                     │  │
│  │  • CORS Configuration                                          │  │
│  │  • Request/Response Transformation                             │  │
│  │  • Throttling & Rate Limiting                                  │  │
│  │  • API Keys (Optional)                                         │  │
│  └──────────────────────────────────────────────────────────────┘  │
│                              │                                       │
│                              │ Invokes                               │
│                              ▼                                       │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │                    AWS Lambda Functions                       │  │
│  │                                                                │  │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐       │  │
│  │  │   Auth       │  │  Inventory   │  │    Areas     │       │  │
│  │  │  Functions   │  │  Functions   │  │  Functions   │       │  │
│  │  │              │  │              │  │              │       │  │
│  │  │ • login      │  │ • listItems  │  │ • listAreas  │       │  │
│  │  │ • register   │  │ • getItem    │  │ • createArea │       │  │
│  │  │ • refresh    │  │ • createItem │  │ • updateArea │       │  │
│  │  │              │  │ • updateItem │  │ • deleteArea │       │  │
│  │  │              │  │ • deleteItem │  │              │       │  │
│  │  └──────────────┘  └──────────────┘  └──────────────┘       │  │
│  │                                                                │  │
│  │  Runtime: Node.js 20.x                                         │  │
│  │  Memory: 512 MB                                                │  │
│  │  Timeout: 30 seconds                                           │  │
│  └──────────────────────────────────────────────────────────────┘  │
│                              │                                       │
│                              │ Read/Write                            │
│                              ▼                                       │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │                    Amazon DynamoDB                            │  │
│  │                                                                │  │
│  │  Table: ICFLaHermosaInventory                                 │  │
│  │  Billing: On-Demand (Pay per request)                         │  │
│  │                                                                │  │
│  │  ┌────────────────────────────────────────────────────────┐  │  │
│  │  │  Primary Key:                                           │  │  │
│  │  │  • PK (Partition Key): String                           │  │  │
│  │  │  • SK (Sort Key): String                                │  │  │
│  │  │                                                          │  │  │
│  │  │  Global Secondary Index (GSI1):                         │  │  │
│  │  │  • GSI1PK (Partition Key): String                       │  │  │
│  │  │  • GSI1SK (Sort Key): String                            │  │  │
│  │  └────────────────────────────────────────────────────────┘  │  │
│  │                                                                │  │
│  │  Features:                                                     │  │
│  │  • Point-in-Time Recovery (PITR)                              │  │
│  │  • Encryption at Rest                                          │  │
│  │  • DynamoDB Streams                                            │  │
│  └──────────────────────────────────────────────────────────────┘  │
│                                                                       │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │                    Supporting Services                        │  │
│  │                                                                │  │
│  │  • CloudWatch Logs: Lambda function logs                      │  │
│  │  • CloudWatch Metrics: Performance monitoring                 │  │
│  │  • X-Ray: Distributed tracing (optional)                      │  │
│  │  • Secrets Manager: JWT secret storage (recommended)          │  │
│  │  • WAF: Web Application Firewall (optional)                   │  │
│  └──────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────┘
```

## Data Flow Diagrams

### 1. User Authentication Flow

```
┌──────────┐                ┌─────────────┐              ┌──────────┐
│          │   1. Login     │             │  2. Query    │          │
│  Client  │───────────────>│ API Gateway │─────────────>│  Lambda  │
│          │   POST /auth   │             │              │  (Auth)  │
└──────────┘                └─────────────┘              └──────────┘
     ▲                                                          │
     │                                                          │ 3. Find User
     │                                                          ▼
     │                                                    ┌──────────┐
     │                                                    │ DynamoDB │
     │                                                    │  Users   │
     │                                                    └──────────┘
     │                                                          │
     │                                                          │ 4. Verify
     │                                                          │ Password
     │                                                          ▼
     │                                                    ┌──────────┐
     │                                                    │  bcrypt  │
     │                                                    │  Compare │
     │                                                    └──────────┘
     │                                                          │
     │                                                          │ 5. Generate
     │                                                          │ JWT Token
     │                                                          ▼
     │                                                    ┌──────────┐
     │                                                    │   JWT    │
     │                                                    │  Service │
     │                                                    └──────────┘
     │                                                          │
     │  6. Return Token                                         │
     └──────────────────────────────────────────────────────────┘
```

### 2. Inventory CRUD Operations Flow

```
┌──────────┐                ┌─────────────┐              ┌──────────┐
│          │  1. Request    │             │  2. Invoke   │          │
│  Client  │───────────────>│ API Gateway │─────────────>│  Lambda  │
│ (w/JWT)  │   + JWT Token  │             │              │(Inventory│
└──────────┘                └─────────────┘              └──────────┘
     ▲                                                          │
     │                                                          │ 3. Verify
     │                                                          │ JWT Token
     │                                                          ▼
     │                                                    ┌──────────┐
     │                                                    │   Auth   │
     │                                                    │ Service  │
     │                                                    └──────────┘
     │                                                          │
     │                                                          │ 4. Check
     │                                                          │ Permissions
     │                                                          ▼
     │                                                    ┌──────────┐
     │                                                    │   Role   │
     │                                                    │  Check   │
     │                                                    └──────────┘
     │                                                          │
     │                                                          │ 5. Execute
     │                                                          │ Operation
     │                                                          ▼
     │                                                    ┌──────────┐
     │                                                    │Repository│
     │                                                    │  Pattern │
     │                                                    └──────────┘
     │                                                          │
     │                                                          │ 6. Query/
     │                                                          │ Update
     │                                                          ▼
     │                                                    ┌──────────┐
     │                                                    │ DynamoDB │
     │                                                    │Inventory │
     │                                                    └──────────┘
     │                                                          │
     │  7. Return Response                                      │
     └──────────────────────────────────────────────────────────┘
```

### 3. Report Generation Flow

```
┌──────────┐                ┌─────────────┐              ┌──────────┐
│          │  1. Request    │             │  2. Invoke   │          │
│  Client  │───────────────>│ API Gateway │─────────────>│  Lambda  │
│          │   Report       │             │              │ (Reports)│
└──────────┘                └─────────────┘              └──────────┘
     ▲                                                          │
     │                                                          │ 3. Fetch
     │                                                          │ Data
     │                                                          ▼
     │                                                    ┌──────────┐
     │                                                    │ DynamoDB │
     │                                                    │  Query   │
     │                                                    └──────────┘
     │                                                          │
     │                                                          │ 4. Process
     │                                                          │ & Format
     │                                                          ▼
     │                                                    ┌──────────┐
     │                                                    │  Report  │
     │                                                    │ Generator│
     │                                                    └──────────┘
     │                                                          │
     │                                                          │ 5. Generate
     │                                                          │ PDF/Excel
     │                                                          ▼
     │                                                    ┌──────────┐
     │                                                    │  jsPDF/  │
     │                                                    │   XLSX   │
     │                                                    └──────────┘
     │                                                          │
     │  6. Return File                                          │
     └──────────────────────────────────────────────────────────┘
```

## DynamoDB Data Model

### Single Table Design

The application uses a single-table design pattern for optimal performance and cost efficiency.

#### Entity Relationship Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                         USERS                                │
│  PK: USER#{userId}                                          │
│  SK: PROFILE                                                 │
│  GSI1PK: EMAIL#{email}                                      │
│  GSI1SK: USER                                               │
│                                                              │
│  Attributes:                                                 │
│  • id, email, passwordHash, name, role                      │
│  • createdAt, updatedAt                                     │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                         AREAS                                │
│  PK: AREA#{areaId}                                          │
│  SK: METADATA                                                │
│  GSI1PK: AREAS                                              │
│  GSI1SK: AREA#{name}                                        │
│                                                              │
│  Attributes:                                                 │
│  • id, name, description, isCustom                          │
│  • createdAt, updatedAt                                     │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                    INVENTORY ITEMS                           │
│  PK: AREA#{areaId}                                          │
│  SK: ITEM#{itemId}                                          │
│  GSI1PK: ITEM#{itemId}                                      │
│  GSI1SK: AREA#{areaId}                                      │
│                                                              │
│  Attributes:                                                 │
│  • id, areaId, name, description, quantity                  │
│  • condition, purchaseDate, value                           │
│  • createdBy, createdAt, updatedAt                          │
└─────────────────────────────────────────────────────────────┘
```

### Access Patterns

| Pattern | Index | Key Condition |
|---------|-------|---------------|
| Get user by ID | Primary | PK = USER#{userId}, SK = PROFILE |
| Get user by email | GSI1 | GSI1PK = EMAIL#{email}, GSI1SK = USER |
| Get area by ID | Primary | PK = AREA#{areaId}, SK = METADATA |
| List all areas | GSI1 | GSI1PK = AREAS |
| Get items by area | Primary | PK = AREA#{areaId}, SK begins_with ITEM# |
| Get item by ID | GSI1 | GSI1PK = ITEM#{itemId} |
| List all items | Scan | SK begins_with ITEM# |

## Security Architecture

### Authentication & Authorization

```
┌─────────────────────────────────────────────────────────────┐
│                    Security Layers                           │
│                                                              │
│  1. Transport Layer Security (TLS/HTTPS)                    │
│     └─> All API communications encrypted                    │
│                                                              │
│  2. JWT Token Authentication                                │
│     └─> Bearer token in Authorization header               │
│                                                              │
│  3. Role-Based Access Control (RBAC)                        │
│     ├─> ADMIN: Full access                                 │
│     ├─> EDITOR: Create, Read, Update                       │
│     └─> VIEWER: Read only                                  │
│                                                              │
│  4. Password Security                                        │
│     └─> bcrypt hashing with 10 salt rounds                 │
│                                                              │
│  5. API Gateway Security                                     │
│     ├─> Rate limiting                                       │
│     ├─> Request throttling                                  │
│     └─> CORS configuration                                  │
│                                                              │
│  6. DynamoDB Security                                        │
│     ├─> Encryption at rest (AWS managed keys)              │
│     ├─> IAM role-based access                              │
│     └─> VPC endpoints (optional)                           │
└─────────────────────────────────────────────────────────────┘
```

## Design Patterns Used

### 1. Repository Pattern
- **Purpose**: Abstract data access logic
- **Implementation**: `DynamoDBRepository` base class with concrete implementations
- **Benefits**: Testability, maintainability, separation of concerns

### 2. Factory Pattern
- **Purpose**: Object creation
- **Implementation**: `fromDynamoDB()` static methods in models
- **Benefits**: Consistent object creation, encapsulation

### 3. Singleton Pattern
- **Purpose**: Shared service instances
- **Implementation**: DynamoDB client initialization
- **Benefits**: Resource efficiency, connection pooling

### 4. Strategy Pattern
- **Purpose**: Flexible authentication strategies
- **Implementation**: JWT token verification
- **Benefits**: Extensibility, testability

### 5. Middleware Pattern
- **Purpose**: Request/response processing
- **Implementation**: Authentication middleware
- **Benefits**: Reusability, separation of concerns

## SOLID Principles Application

### Single Responsibility Principle (SRP)
- Each class has one reason to change
- Example: `UserRepository` only handles user data access

### Open/Closed Principle (OCP)
- Open for extension, closed for modification
- Example: `DynamoDBRepository` can be extended without modification

### Liskov Substitution Principle (LSP)
- Subtypes are substitutable for base types
- Example: All repository implementations can replace `DynamoDBRepository`

### Interface Segregation Principle (ISP)
- Many specific interfaces over one general interface
- Example: Separate repositories for Users, Inventory, Areas

### Dependency Inversion Principle (DIP)
- Depend on abstractions, not concretions
- Example: Lambda functions depend on repository interfaces

## Scalability Considerations

### Horizontal Scaling
- **Lambda**: Automatic scaling up to account limits
- **DynamoDB**: On-demand scaling for unpredictable workloads
- **API Gateway**: Handles millions of requests per second

### Performance Optimization
- **DynamoDB**: Single-table design for efficient queries
- **Lambda**: Connection reuse with `AWS_NODEJS_CONNECTION_REUSE_ENABLED`
- **API Gateway**: Response caching (optional)

### Cost Optimization
- **Lambda**: Pay per invocation
- **DynamoDB**: On-demand billing
- **CloudWatch**: Log retention policies

## Disaster Recovery

### Backup Strategy
- **DynamoDB**: Point-in-Time Recovery (PITR) enabled
- **Frequency**: Continuous backups for 35 days
- **Recovery**: Restore to any point in time

### High Availability
- **Multi-AZ**: DynamoDB automatically replicates across 3 AZs
- **Lambda**: Runs in multiple AZs
- **API Gateway**: Regional service with built-in redundancy

## Monitoring and Observability

### Metrics
- Lambda invocations, duration, errors
- DynamoDB read/write capacity, throttles
- API Gateway requests, latency, 4xx/5xx errors

### Logging
- CloudWatch Logs for all Lambda functions
- Structured logging with JSON format
- Log retention: 30 days (configurable)

### Tracing
- AWS X-Ray for distributed tracing (optional)
- End-to-end request tracking
- Performance bottleneck identification

---

**Last Updated**: 2025-12-18
**Version**: 1.0.0
