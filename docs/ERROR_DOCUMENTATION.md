# Error Handling & Status Codes Documentation

This document details the standardized error formats, HTTP status codes, validation structures, and error handling mechanisms across the CodeCraft Projects Marketplace API.

---

## 1. HTTP Status Codes Standards

| Status Code | Meaning | Use Case |
|---|---|---|
| **200 OK** | Success | Request succeeded and returned requested payload. |
| **201 Created** | Created | Resource successfully created (User registration, Order checkout). |
| **400 Bad Request** | Validation Failure | Client payload failed Zod / Mongoose schema validation. |
| **401 Unauthorized** | Authentication Missing | Missing or invalid Bearer JWT token in request headers. |
| **403 Forbidden** | RBAC Violation | Student attempting to access Admin endpoint, or blocked user. |
| **404 Not Found** | Resource Missing | Project slug, user ID, or order instance does not exist. |
| **409 Conflict** | Duplicate Entry | User email already registered, or duplicate wishlist entry. |
| **422 Unprocessable Entity** | Business Rule Violation | Expired coupon code, insufficient stock, invalid Razorpay signature. |
| **429 Too Many Requests** | Rate Limited | IP address exceeded request threshold. |
| **500 Internal Server Error** | Unexpected Crash | Server exception logged to Winston `error.log`. |

---

## 2. API Response Payload Format

### Success Response Structure
```json
{
  "success": true,
  "message": "Project details fetched successfully",
  "data": {
    "_id": "64f1a2b3c4d5e6f7a8b9c0d1",
    "title": "Full-Stack SaaS Starter",
    "slug": "saas-starter-kit",
    "price": 49.99
  }
}
```

### Error Response Structure
```json
{
  "success": false,
  "message": "Invalid credentials provided",
  "errors": [
    {
      "field": "email",
      "message": "Invalid email address format"
    }
  ]
}
```

---

## 3. Error Logging Strategy

1. **Access Logs**: Captured via Morgan and piped to Winston `http` transport.
2. **Audit Logs**: Sensitive admin actions (user ban, price override, refund approval) written to `logs/audit.log`.
3. **Error Logs**: Uncaught exceptions, DB disconnects, and API 500 crashes serialized with stack traces in `logs/error.log`.
