# Complete Entity-Relationship (ER) Diagram

This document contains the complete production ER Diagram for CodeCraft Projects Marketplace, detailing all entities, relationships, attributes, primary keys, foreign keys, and indexes.

```mermaid
erDiagram
  USERS ||--o{ ORDERS : places
  USERS ||--o{ PURCHASES : owns
  USERS ||--o{ WISHLISTS : maintains
  USERS ||--o{ REVIEWS : writes
  USERS ||--o{ CHAT_HISTORIES : interacts
  USERS ||--o{ AUDIT_LOGS : triggers
  CATEGORIES ||--o{ PROJECTS : classifies
  PROJECTS ||--o{ PURCHASES : item_of
  PROJECTS ||--o{ ORDER_ITEMS : contains
  ORDERS ||--|{ ORDER_ITEMS : items
  ORDERS ||--o| PAYMENTS : settled_by
  ORDERS ||--o| INVOICES : generates
  COUPONS ||--o{ ORDERS : discounts

  USERS {
    string _id PK
    string email UK
    string fullName
    string passwordHash
    string role
    boolean isVerified
    date createdAt
  }

  PROJECTS {
    string _id PK
    string title
    string slug UK
    string description
    number price
    number discountPrice
    string[] technologies
    string status
    string category FK
    number viewsCount
    number downloadsCount
    date createdAt
  }

  CATEGORIES {
    string _id PK
    string name
    string slug UK
    string description
  }

  ORDERS {
    string _id PK
    string studentId FK
    number totalAmount
    number discountAmount
    string couponCode
    string paymentStatus
    string orderStatus
    date createdAt
  }

  ORDER_ITEMS {
    string _id PK
    string orderId FK
    string projectId FK
    number price
  }

  PAYMENTS {
    string _id PK
    string orderId FK
    string razorpayOrderId
    string razorpayPaymentId
    string razorpaySignature
    string status
    number amount
  }

  PURCHASES {
    string _id PK
    string studentId FK
    string projectId FK
    string orderId FK
    string downloadToken
    date expiryDate
  }

  WISHLISTS {
    string _id PK
    string studentId FK
    string[] projectIds FK
  }

  REVIEWS {
    string _id PK
    string studentId FK
    string projectId FK
    number rating
    string comment
    date createdAt
  }

  COUPONS {
    string _id PK
    string code UK
    number discountPercent
    date validUntil
    boolean isActive
  }

  INVOICES {
    string _id PK
    string orderId FK
    string invoiceNumber UK
    string pdfPath
    date issueDate
  }

  CHAT_HISTORIES {
    string _id PK
    string userId FK
    string sessionId
    string question
    string answer
    date createdAt
  }

  AUDIT_LOGS {
    string _id PK
    string adminId FK
    string action
    string target
    date timestamp
  }
```// last website refine propte baki 