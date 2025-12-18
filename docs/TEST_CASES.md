# ICF La Hermosa - Test Cases

## Test Strategy

This document outlines comprehensive test cases for the ICF La Hermosa Inventory Management System, covering functional, security, performance, and integration testing.

## Test Environment Setup

### Prerequisites
- AWS Account with deployed stack
- API Gateway endpoint URL
- Test user credentials (Admin, Editor, Viewer)
- Postman or similar API testing tool

### Test Data
```json
{
  "testUsers": {
    "admin": {
      "email": "admin@test.com",
      "password": "Admin123!",
      "role": "ADMIN"
    },
    "editor": {
      "email": "editor@test.com",
      "password": "Editor123!",
      "role": "EDITOR"
    },
    "viewer": {
      "email": "viewer@test.com",
      "password": "Viewer123!",
      "role": "VIEWER"
    }
  },
  "testAreas": [
    {
      "name": "Test Area 1",
      "description": "Test area for automated testing"
    }
  ],
  "testItems": [
    {
      "name": "Test Item 1",
      "description": "Test inventory item",
      "quantity": 10,
      "condition": "GOOD",
      "value": 100.00
    }
  ]
}
```

---

## 1. Authentication Test Cases

### TC-AUTH-001: Successful Login
**Priority**: High  
**Type**: Functional

**Preconditions**:
- Valid user exists in database

**Test Steps**:
1. Send POST request to `/auth/login`
2. Include valid email and password in request body
3. Verify response status code is 200
4. Verify response contains JWT token
5. Verify response contains user data (without password)

**Expected Result**:
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "user-id",
      "email": "admin@test.com",
      "name": "Admin User",
      "role": "ADMIN"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  },
  "message": "Login successful"
}
```

**Status**: ☐ Pass ☐ Fail

---

### TC-AUTH-002: Login with Invalid Credentials
**Priority**: High  
**Type**: Security

**Test Steps**:
1. Send POST request to `/auth/login`
2. Include invalid email or password
3. Verify response status code is 401
4. Verify error message is returned

**Expected Result**:
```json
{
  "success": false,
  "error": "Invalid email or password"
}
```

**Status**: ☐ Pass ☐ Fail

---

### TC-AUTH-003: Login with Missing Fields
**Priority**: Medium  
**Type**: Validation

**Test Steps**:
1. Send POST request to `/auth/login`
2. Omit email or password field
3. Verify response status code is 400
4. Verify validation error message

**Expected Result**:
```json
{
  "success": false,
  "error": "Email and password are required"
}
```

**Status**: ☐ Pass ☐ Fail

---

### TC-AUTH-004: JWT Token Expiration
**Priority**: High  
**Type**: Security

**Test Steps**:
1. Login and obtain JWT token
2. Wait for token to expire (24 hours or configured time)
3. Attempt to access protected endpoint with expired token
4. Verify response status code is 401
5. Verify error message indicates token expiration

**Expected Result**:
```json
{
  "success": false,
  "error": "Invalid or expired token"
}
```

**Status**: ☐ Pass ☐ Fail

---

### TC-AUTH-005: Access Without Token
**Priority**: High  
**Type**: Security

**Test Steps**:
1. Send request to protected endpoint without Authorization header
2. Verify response status code is 401
3. Verify error message

**Expected Result**:
```json
{
  "success": false,
  "error": "No authorization header provided"
}
```

**Status**: ☐ Pass ☐ Fail

---

## 2. Inventory Management Test Cases

### TC-INV-001: List All Inventory Items
**Priority**: High  
**Type**: Functional

**Preconditions**:
- User is authenticated
- At least one inventory item exists

**Test Steps**:
1. Send GET request to `/inventory`
2. Include valid JWT token in Authorization header
3. Verify response status code is 200
4. Verify response contains array of items
5. Verify each item has required fields

**Expected Result**:
```json
{
  "success": true,
  "data": [
    {
      "id": "item-id",
      "areaId": "area-id",
      "name": "Item Name",
      "quantity": 10,
      "condition": "GOOD",
      "createdAt": "2025-01-01T00:00:00.000Z"
    }
  ],
  "total": 1
}
```

**Status**: ☐ Pass ☐ Fail

---

### TC-INV-002: Get Single Inventory Item
**Priority**: High  
**Type**: Functional

**Preconditions**:
- User is authenticated
- Item with specific ID exists

**Test Steps**:
1. Send GET request to `/inventory/{id}`
2. Include valid JWT token
3. Verify response status code is 200
4. Verify response contains correct item data

**Expected Result**:
```json
{
  "success": true,
  "data": {
    "id": "item-id",
    "name": "Item Name",
    "quantity": 10
  }
}
```

**Status**: ☐ Pass ☐ Fail

---

### TC-INV-003: Create Inventory Item (Admin/Editor)
**Priority**: High  
**Type**: Functional

**Preconditions**:
- User is authenticated as Admin or Editor
- Valid area ID exists

**Test Steps**:
1. Send POST request to `/inventory`
2. Include valid JWT token
3. Include item data in request body
4. Verify response status code is 201
5. Verify item is created with correct data

**Request Body**:
```json
{
  "areaId": "area-id",
  "name": "New Item",
  "description": "Test item",
  "quantity": 5,
  "condition": "EXCELLENT",
  "value": 150.00
}
```

**Expected Result**:
```json
{
  "success": true,
  "data": {
    "id": "generated-id",
    "areaId": "area-id",
    "name": "New Item",
    "quantity": 5,
    "condition": "EXCELLENT"
  },
  "message": "Item created successfully"
}
```

**Status**: ☐ Pass ☐ Fail

---

### TC-INV-004: Create Item with Missing Required Fields
**Priority**: Medium  
**Type**: Validation

**Test Steps**:
1. Send POST request to `/inventory`
2. Omit required fields (name, quantity, condition)
3. Verify response status code is 400
4. Verify validation error message

**Expected Result**:
```json
{
  "success": false,
  "error": "Missing required fields: areaId, name, quantity, condition"
}
```

**Status**: ☐ Pass ☐ Fail

---

### TC-INV-005: Create Item as Viewer (Permission Denied)
**Priority**: High  
**Type**: Security

**Test Steps**:
1. Login as Viewer role user
2. Attempt to create inventory item
3. Verify response status code is 403
4. Verify permission error message

**Expected Result**:
```json
{
  "success": false,
  "error": "Insufficient permissions. Required role: EDITOR"
}
```

**Status**: ☐ Pass ☐ Fail

---

### TC-INV-006: Update Inventory Item
**Priority**: High  
**Type**: Functional

**Preconditions**:
- User is authenticated as Admin or Editor
- Item exists

**Test Steps**:
1. Send PUT request to `/inventory/{id}`
2. Include updated data in request body
3. Verify response status code is 200
4. Verify item is updated correctly

**Request Body**:
```json
{
  "quantity": 15,
  "condition": "GOOD"
}
```

**Expected Result**:
```json
{
  "success": true,
  "data": {
    "id": "item-id",
    "quantity": 15,
    "condition": "GOOD",
    "updatedAt": "2025-01-02T00:00:00.000Z"
  },
  "message": "Item updated successfully"
}
```

**Status**: ☐ Pass ☐ Fail

---

### TC-INV-007: Delete Inventory Item
**Priority**: High  
**Type**: Functional

**Preconditions**:
- User is authenticated as Admin or Editor
- Item exists

**Test Steps**:
1. Send DELETE request to `/inventory/{id}`
2. Verify response status code is 200
3. Verify item is deleted
4. Attempt to GET deleted item
5. Verify 404 response

**Expected Result**:
```json
{
  "success": true,
  "message": "Item deleted successfully"
}
```

**Status**: ☐ Pass ☐ Fail

---

### TC-INV-008: Filter Items by Area
**Priority**: Medium  
**Type**: Functional

**Test Steps**:
1. Send GET request to `/inventory?areaId={areaId}`
2. Verify response contains only items from specified area
3. Verify response status code is 200

**Expected Result**:
- All returned items have matching areaId
- Items from other areas are not included

**Status**: ☐ Pass ☐ Fail

---

## 3. Area Management Test Cases

### TC-AREA-001: List All Areas
**Priority**: High  
**Type**: Functional

**Test Steps**:
1. Send GET request to `/areas`
2. Include valid JWT token
3. Verify response status code is 200
4. Verify response contains default and custom areas

**Expected Result**:
```json
{
  "success": true,
  "data": [
    {
      "id": "area-id",
      "name": "Ministerio de Alabanza",
      "isCustom": false
    },
    {
      "id": "custom-area-id",
      "name": "Custom Area",
      "isCustom": true
    }
  ]
}
```

**Status**: ☐ Pass ☐ Fail

---

### TC-AREA-002: Create Custom Area (Admin Only)
**Priority**: High  
**Type**: Functional

**Preconditions**:
- User is authenticated as Admin

**Test Steps**:
1. Send POST request to `/areas`
2. Include area data in request body
3. Verify response status code is 201
4. Verify area is created

**Request Body**:
```json
{
  "name": "New Custom Area",
  "description": "Test custom area"
}
```

**Expected Result**:
```json
{
  "success": true,
  "data": {
    "id": "generated-id",
    "name": "New Custom Area",
    "isCustom": true
  },
  "message": "Area created successfully"
}
```

**Status**: ☐ Pass ☐ Fail

---

### TC-AREA-003: Create Area as Non-Admin (Permission Denied)
**Priority**: High  
**Type**: Security

**Test Steps**:
1. Login as Editor or Viewer
2. Attempt to create custom area
3. Verify response status code is 403

**Expected Result**:
```json
{
  "success": false,
  "error": "Insufficient permissions. Required role: ADMIN"
}
```

**Status**: ☐ Pass ☐ Fail

---

### TC-AREA-004: Delete Default Area (Should Fail)
**Priority**: Medium  
**Type**: Business Logic

**Test Steps**:
1. Attempt to delete a default area (isCustom: false)
2. Verify operation is rejected
3. Verify appropriate error message

**Expected Result**:
```json
{
  "success": false,
  "error": "Cannot delete default areas"
}
```

**Status**: ☐ Pass ☐ Fail

---

## 4. Role-Based Access Control Test Cases

### TC-RBAC-001: Admin Full Access
**Priority**: High  
**Type**: Security

**Test Steps**:
1. Login as Admin
2. Verify can perform all CRUD operations on:
   - Inventory items
   - Areas
   - Users
3. Verify all operations succeed

**Expected Result**:
- All operations return success responses
- No permission errors

**Status**: ☐ Pass ☐ Fail

---

### TC-RBAC-002: Editor Limited Access
**Priority**: High  
**Type**: Security

**Test Steps**:
1. Login as Editor
2. Verify can:
   - Create, read, update, delete inventory items
   - Read areas
3. Verify cannot:
   - Create, update, delete areas
   - Manage users

**Expected Result**:
- Allowed operations succeed
- Forbidden operations return 403

**Status**: ☐ Pass ☐ Fail

---

### TC-RBAC-003: Viewer Read-Only Access
**Priority**: High  
**Type**: Security

**Test Steps**:
1. Login as Viewer
2. Verify can only read:
   - Inventory items
   - Areas
3. Verify cannot perform any write operations

**Expected Result**:
- Read operations succeed
- Write operations return 403

**Status**: ☐ Pass ☐ Fail

---

## 5. Data Validation Test Cases

### TC-VAL-001: Negative Quantity Validation
**Priority**: Medium  
**Type**: Validation

**Test Steps**:
1. Attempt to create item with negative quantity
2. Verify validation error

**Expected Result**:
```json
{
  "success": false,
  "error": "Validation failed",
  "errors": ["Quantity cannot be negative"]
}
```

**Status**: ☐ Pass ☐ Fail

---

### TC-VAL-002: Invalid Condition Value
**Priority**: Medium  
**Type**: Validation

**Test Steps**:
1. Attempt to create item with invalid condition
2. Verify validation error

**Expected Result**:
- Error indicating invalid condition value
- List of valid conditions

**Status**: ☐ Pass ☐ Fail

---

### TC-VAL-003: Empty Name Validation
**Priority**: Medium  
**Type**: Validation

**Test Steps**:
1. Attempt to create item with empty name
2. Verify validation error

**Expected Result**:
```json
{
  "success": false,
  "errors": ["Name is required"]
}
```

**Status**: ☐ Pass ☐ Fail

---

## 6. Performance Test Cases

### TC-PERF-001: Response Time for List Items
**Priority**: Medium  
**Type**: Performance

**Test Steps**:
1. Send GET request to `/inventory`
2. Measure response time
3. Verify response time < 1000ms

**Expected Result**:
- Response time under 1 second
- Consistent performance across multiple requests

**Status**: ☐ Pass ☐ Fail

---

### TC-PERF-002: Concurrent User Load
**Priority**: Medium  
**Type**: Performance

**Test Steps**:
1. Simulate 100 concurrent users
2. Each user performs read operations
3. Verify all requests succeed
4. Verify acceptable response times

**Expected Result**:
- 99% of requests succeed
- Average response time < 2000ms
- No timeout errors

**Status**: ☐ Pass ☐ Fail

---

### TC-PERF-003: Large Dataset Query
**Priority**: Low  
**Type**: Performance

**Test Steps**:
1. Create 1000+ inventory items
2. Query all items
3. Measure response time and memory usage

**Expected Result**:
- Response time < 3000ms
- No memory errors
- Pagination works correctly

**Status**: ☐ Pass ☐ Fail

---

## 7. Integration Test Cases

### TC-INT-001: End-to-End Inventory Workflow
**Priority**: High  
**Type**: Integration

**Test Steps**:
1. Login as Admin
2. Create new area
3. Create inventory item in new area
4. Update item quantity
5. Query items by area
6. Delete item
7. Delete area

**Expected Result**:
- All operations succeed in sequence
- Data consistency maintained
- No orphaned records

**Status**: ☐ Pass ☐ Fail

---

### TC-INT-002: Multi-User Concurrent Editing
**Priority**: Medium  
**Type**: Integration

**Test Steps**:
1. Two users edit same item simultaneously
2. Verify last write wins
3. Verify no data corruption

**Expected Result**:
- Both updates processed
- Final state reflects last update
- No errors or data loss

**Status**: ☐ Pass ☐ Fail

---

## 8. Error Handling Test Cases

### TC-ERR-001: Non-Existent Item
**Priority**: Medium  
**Type**: Error Handling

**Test Steps**:
1. Request item with non-existent ID
2. Verify 404 response
3. Verify appropriate error message

**Expected Result**:
```json
{
  "success": false,
  "error": "Item not found"
}
```

**Status**: ☐ Pass ☐ Fail

---

### TC-ERR-002: Malformed JSON Request
**Priority**: Medium  
**Type**: Error Handling

**Test Steps**:
1. Send request with invalid JSON
2. Verify 400 response
3. Verify error message

**Expected Result**:
```json
{
  "success": false,
  "error": "Invalid JSON in request body"
}
```

**Status**: ☐ Pass ☐ Fail

---

### TC-ERR-003: Database Connection Failure
**Priority**: High  
**Type**: Error Handling

**Test Steps**:
1. Simulate DynamoDB unavailability
2. Attempt operation
3. Verify graceful error handling
4. Verify appropriate error message

**Expected Result**:
```json
{
  "success": false,
  "error": "Service temporarily unavailable"
}
```

**Status**: ☐ Pass ☐ Fail

---

## Test Execution Summary

### Test Metrics

| Category | Total | Passed | Failed | Skipped | Pass Rate |
|----------|-------|--------|--------|---------|-----------|
| Authentication | 5 | - | - | - | - |
| Inventory | 8 | - | - | - | - |
| Areas | 4 | - | - | - | - |
| RBAC | 3 | - | - | - | - |
| Validation | 3 | - | - | - | - |
| Performance | 3 | - | - | - | - |
| Integration | 2 | - | - | - | - |
| Error Handling | 3 | - | - | - | - |
| **TOTAL** | **31** | **-** | **-** | **-** | **-%** |

### Test Environment

- **Date**: _____________
- **Tester**: _____________
- **Environment**: Production / Staging / Development
- **API Endpoint**: _____________
- **Version**: 1.0.0

### Notes

_Add any additional notes, observations, or issues discovered during testing._

---

**Last Updated**: 2025-12-18
**Version**: 1.0.0
