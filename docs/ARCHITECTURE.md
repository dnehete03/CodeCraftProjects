# CodeCraft Projects — System Architecture & Database ER Diagrams

This document contains the complete production architectural design, database schemas, Mermaid sequence diagrams, and subsystem integration flows for CodeCraft Projects Marketplace.

---

## 1. High Level System Architecture

```mermaid
graph TD
  subgraph Client_Layer [Frontend Application - React 19 + Vite]
    ReactApp[React Single Page Application]
    RTL_State[Zustand & React Query State]
    SW[PWA Service Worker & Cache]
  end

  subgraph API_Layer [Express Node.js Server - Port 5000]
    ExpressRouter[Express v5 API Router]
    AuthGuard[JWT Auth & RBAC Middleware]
    WinstonLog[Winston & Morgan Logger]
    SwaggerUI[Swagger OpenAPI 3.0 UI]
  end

  subgraph AI_Microservice [Python FastAPI Service - Port 8000]
    FastAPI[FastAPI Router]
    PredictionEngine[NumPy Sales Predictor]
    ForecastEngine[Sales Forecaster]
    AnomalyDetector[Statistical Anomaly Engine]
    ChromaStore[Chroma Vector Database]
    RAGChain[LangChain RAG Pipeline]
  end

  subgraph Data_Layer [Data Persistence & Cache]
    MongoDB[(MongoDB Atlas)]
    Redis[(Redis In-Memory Cache)]
  end

  ReactApp --> SW
  ReactApp -- HTTP REST --> ExpressRouter
  ExpressRouter --> AuthGuard
  ExpressRouter --> WinstonLog
  ExpressRouter --> MongoDB
  ExpressRouter --> Redis
  ExpressRouter -- HTTP JSON --> FastAPI
  FastAPI --> ChromaStore
  FastAPI --> PredictionEngine
```

---

## 2. Complete Database ER Diagram

```mermaid
erDiagram
  USERS ||--o{ ORDERS : places
  USERS ||--o{ PURCHASES : owns
  USERS ||--o{ WISHLISTS : maintains
  USERS ||--o{ REVIEWS : writes
  CATEGORIES ||--o{ PROJECTS : categorizes
  PROJECTS ||--o{ PURCHASES : purchased_in
  PROJECTS ||--o{ ORDER_ITEMS : included_in
  ORDERS ||--|{ ORDER_ITEMS : contains
  ORDERS ||--o| PAYMENTS : processed_via
  USERS ||--o{ CHAT_HISTORIES : converses

  USERS {
    string _id PK
    string email UK
    string fullName
    string role
    boolean isEmailVerified
    date createdAt
  }

  PROJECTS {
    string _id PK
    string title
    string slug UK
    number price
    number discountPrice
    string[] technologies
    string status
    string category FK
    number views
    number downloads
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
    string paymentStatus
    string orderStatus
    date createdAt
  }

  PURCHASES {
    string _id PK
    string student FK
    string project FK
    string order FK
    string status
    date createdAt
  }

  WISHLISTS {
    string _id PK
    string student FK
    string[] projects FK
  }

  CHAT_HISTORIES {
    string _id PK
    string userId FK
    string sessionId
    string question
    string answer
    date createdAt
  }
```

---

## 3. Sequence Diagrams

### 3.1 Authentication Sequence
```mermaid
sequenceDiagram
  autonumber
  actor Student
  participant UI as React Frontend
  participant API as Express Server
  participant DB as MongoDB

  Student->>UI: Enter Email & Password
  UI->>API: POST /api/v1/auth/login
  API->>DB: Find User by Email
  DB-->>API: User Document & Hashed Password
  API->>API: Compare Password via bcrypt
  API->>API: Generate Signed JWT Token
  API-->>UI: 200 OK (User Data & JWT)
  UI->>UI: Store Token in Auth State & LocalStorage
```

### 3.2 Checkout & Payment Sequence
```mermaid
sequenceDiagram
  autonumber
  actor Student
  participant UI as React Frontend
  participant API as Express Server
  participant DB as MongoDB
  participant PG as Razorpay Payment Gateway

  Student->>UI: Click "Proceed to Checkout"
  UI->>API: POST /api/v1/orders/checkout
  API->>DB: Verify Cart Items & Calculate Total
  API->>PG: Create Razorpay Order Instance
  PG-->>API: Razorpay Order ID
  API->>DB: Save Pending Order Document
  API-->>UI: 200 OK (Razorpay Order Specs)
  UI->>Student: Launch Razorpay Payment Modal
  Student->>PG: Complete Payment
  PG-->>UI: Return Payment Signature
  UI->>API: POST /api/v1/orders/verify
  API->>PG: Verify HMAC Signature
  API->>DB: Update Order Status to "Completed" & Create Purchase Records
  API-->>UI: 200 OK (Order Confirmed)
```

### 3.3 AI Chatbot (RAG) Sequence
```mermaid
sequenceDiagram
  autonumber
  actor Student
  participant UI as Chatbot Widget
  participant API as Express Chatbot Controller
  participant DB as MongoDB
  participant PY as Python FastAPI Service

  Student->>UI: Ask "What is React?"
  UI->>API: POST /api/v1/chatbot/chat
  API->>API: Classify Query Intent (TECHNICAL_GUIDANCE)
  API->>DB: Fetch Real-time Context (if needed)
  API->>PY: Request Vector Search / LLM RAG Synthesis
  PY-->>API: Generated Synthesis Answer & Contexts
  API->>DB: Save Turn to ChatHistory
  API-->>UI: 200 OK (Response Text & Metadata)
  UI->>Student: Display Answer Card
```
