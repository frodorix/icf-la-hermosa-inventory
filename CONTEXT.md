# ICF La Hermosa - Church Inventory Management System

## Project Overview

A comprehensive inventory management system designed for **ICF La Hermosa** church to track and manage assets across multiple areas and rooms within the church facilities.

## Purpose

Enable church administrators and staff to:
- Track inventory items by specific areas/rooms
- Manage user access with role-based permissions (Admin, Editor, Viewer)
- Generate reports in PDF and Excel formats
- Maintain accurate records of church assets

## Tech Stack

### Frontend
- **Framework**: Next.js 15 (App Router)
- **React**: 19.1.0
- **Styling**: Tailwind CSS v4
- **TypeScript**: Full type safety
- **State Management**: React Context API
- **PDF Generation**: jsPDF + jsPDF-AutoTable
- **Excel Export**: xlsx library

### Backend (AWS)
- **Compute**: AWS Lambda Functions (Node.js)
- **Database**: Amazon DynamoDB
- **API**: AWS API Gateway (REST API)
- **Authentication**: JWT (JSON Web Tokens)
- **Deployment**: AWS SAM or Serverless Framework

## Key Features

### 1. Area Management
Pre-configured areas with ability to add custom ones:
- Ministerio de Alabanza (Worship Ministry)
- Templo Principal (Main Temple)
- Sala 1, 2, 3 de Guardería (Nursery Rooms 1-3)
- Oficina 1, 2 (Offices 1-2)
- Baño 1, 2 (Bathrooms 1-2)
- Depósito 1 (Storage 1)
- Habitación de Invitados 1 (Guest Room 1)
- Habitación de Cuidante (Caretaker Room)
- Cocina (Kitchen)
- Patio (Courtyard)
- Snack 1
- Custom areas (user-defined)

### 2. User Roles & Authentication
- **Admin**: Full access (CRUD operations, user management)
- **Editor**: Can create and edit inventory
- **Viewer**: Read-only access
- JWT-based authentication with secure token management

### 3. Inventory Management
- Create, Read, Update, Delete inventory items
- Associate items with specific areas
- Track item details: name, description, quantity, condition, purchase date, value
- Search and filter capabilities
- Bulk operations support

### 4. Reporting & Export
- **PDF Export**: Professional formatted inventory reports
- **Excel Export**: Spreadsheet format for data analysis
- **Print**: Direct browser printing with optimized layout
- Filter reports by area, date range, or custom criteria

## Architecture Patterns

### Clean Code Principles
- Meaningful variable and function names
- Single Responsibility Principle (SRP)
- DRY (Don't Repeat Yourself)
- Proper error handling and logging

### SOLID Principles
- **S**: Single Responsibility - Each class/module has one reason to change
- **O**: Open/Closed - Open for extension, closed for modification
- **L**: Liskov Substitution - Subtypes must be substitutable
- **I**: Interface Segregation - Many specific interfaces over one general
- **D**: Dependency Inversion - Depend on abstractions, not concretions

### Design Patterns
- **Repository Pattern**: Data access abstraction layer
- **Factory Pattern**: Object creation
- **Singleton Pattern**: Shared service instances
- **Observer Pattern**: State management and updates

### Frontend Architecture
- **SPA (Single Page Application)**: Client-side routing with Next.js
- **Component-Based**: Reusable, modular components
- **Server Components**: Default for optimal performance
- **Client Components**: Only when interactivity is needed

## Project Structure

```
/
├── src/
│   ├── app/                    # Next.js App Router pages
│   │   ├── layout.tsx          # Root layout
│   │   ├── page.tsx            # Home page
│   │   ├── login/              # Authentication pages
│   │   ├── dashboard/          # Main dashboard
│   │   ├── inventory/          # Inventory management
│   │   └── areas/              # Area management
│   ├── components/             # Reusable React components
│   │   ├── ui/                 # UI primitives
│   │   ├── inventory/          # Inventory-specific components
│   │   └── layout/             # Layout components
│   ├── lib/                    # Utility functions and configurations
│   │   ├── api/                # API client
│   │   ├── auth/               # Authentication utilities
│   │   └── utils/              # Helper functions
│   ├── types/                  # TypeScript type definitions
│   ├── contexts/               # React Context providers
│   └── hooks/                  # Custom React hooks
├── lambda/                     # AWS Lambda functions
│   ├── auth/                   # Authentication handlers
│   ├── inventory/              # Inventory CRUD operations
│   ├── areas/                  # Area management
│   ├── users/                  # User management
│   └── shared/                 # Shared utilities
│       ├── db/                 # DynamoDB repository
│       ├── middleware/         # JWT validation, etc.
│       └── models/             # Data models
├── infrastructure/             # AWS infrastructure as code
│   ├── cloudformation/         # CloudFormation templates
│   └── sam-template.yaml       # AWS SAM template
├── docs/                       # Documentation
│   ├── DEPLOYMENT.md           # Deployment guide
│   ├── API.md                  # API documentation
│   ├── ARCHITECTURE.md         # Architecture diagrams
│   └── TEST_CASES.md           # Test scenarios
└── tests/                      # Test files
    ├── unit/                   # Unit tests
    └── integration/            # Integration tests
```

## DynamoDB Schema

### Tables

#### 1. Users Table
- **PK**: `USER#${userId}`
- **SK**: `PROFILE`
- Attributes: email, passwordHash, role, name, createdAt, updatedAt

#### 2. Inventory Table
- **PK**: `AREA#${areaId}`
- **SK**: `ITEM#${itemId}`
- **GSI1-PK**: `ITEM#${itemId}` (for item lookups)
- **GSI1-SK**: `AREA#${areaId}`
- Attributes: name, description, quantity, condition, purchaseDate, value, createdBy, createdAt, updatedAt

#### 3. Areas Table
- **PK**: `AREA#${areaId}`
- **SK**: `METADATA`
- Attributes: name, description, isCustom, createdAt, updatedAt

## API Endpoints

### Authentication
- `POST /auth/login` - User login
- `POST /auth/register` - User registration (admin only)
- `POST /auth/refresh` - Refresh JWT token
- `GET /auth/me` - Get current user info

### Inventory
- `GET /inventory` - List all inventory items
- `GET /inventory/:id` - Get specific item
- `POST /inventory` - Create new item
- `PUT /inventory/:id` - Update item
- `DELETE /inventory/:id` - Delete item
- `GET /inventory/area/:areaId` - Get items by area

### Areas
- `GET /areas` - List all areas
- `GET /areas/:id` - Get specific area
- `POST /areas` - Create custom area (admin only)
- `PUT /areas/:id` - Update area (admin only)
- `DELETE /areas/:id` - Delete custom area (admin only)

### Users (Admin only)
- `GET /users` - List all users
- `GET /users/:id` - Get specific user
- `PUT /users/:id` - Update user
- `DELETE /users/:id` - Delete user

### Reports
- `GET /reports/pdf` - Generate PDF report
- `GET /reports/excel` - Generate Excel report

## Security Considerations

1. **JWT Authentication**: All API requests require valid JWT token
2. **Role-Based Access Control (RBAC)**: Enforced at API Gateway and Lambda level
3. **Password Hashing**: bcrypt with salt rounds
4. **HTTPS Only**: All API communications encrypted
5. **CORS Configuration**: Restricted to frontend domain
6. **Input Validation**: All inputs sanitized and validated
7. **Rate Limiting**: API Gateway throttling configured

## Deployment Strategy

1. **Backend**: Deploy Lambda functions via AWS SAM
2. **Database**: Provision DynamoDB tables with CloudFormation
3. **API Gateway**: Configure REST API with JWT authorizer
4. **Frontend**: Deploy to Vercel or AWS Amplify Hosting
5. **Environment Variables**: Managed via AWS Systems Manager Parameter Store

## Future Enhancements

- [ ] Image upload for inventory items (S3 integration)
- [ ] Barcode/QR code generation and scanning
- [ ] Audit trail and change history
- [ ] Email notifications for low stock
- [ ] Mobile app (React Native)
- [ ] Multi-language support (Spanish/English)
- [ ] Advanced analytics dashboard
- [ ] Backup and restore functionality

## Change Log

### Version 1.0.0 (Initial Release)
- Complete inventory management system
- JWT authentication with role-based access
- PDF and Excel export functionality
- AWS Lambda + DynamoDB backend
- Next.js frontend with Tailwind CSS
- Comprehensive documentation and deployment guides

---

**Last Updated**: 2025-12-18
**Maintained By**: Development Team
