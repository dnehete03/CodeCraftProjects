# System Sequence Diagrams

This document presents full Mermaid sequence diagrams for all core business and AI workflows across CodeCraft Projects Marketplace.

---

## 1. Authentication & Login Flow

```mermaid
sequenceDiagram
  autonumber
  actor Student
  participant UI as React Frontend
  participant API as Express Auth Controller
  participant DB as MongoDB

  Student->>UI: Enter Email & Password
  UI->>API: POST /api/v1/auth/login
  API->>DB: Query User by Email
  DB-->>API: User Record & Password Hash
  API->>API: Validate Password (bcrypt)
  API->>API: Sign JWT Access Token
  API-->>UI: 200 OK (Token & User Object)
  UI->>UI: Save Auth Token in Local Storage / Cookie
```

---

## 2. Cart Checkout & Payment Flow

```mermaid
sequenceDiagram
  autonumber
  actor Student
  participant UI as React Frontend
  participant API as Express Order Controller
  participant PG as Razorpay Gateway
  participant DB as MongoDB

  Student->>UI: Click "Proceed to Checkout"
  UI->>API: POST /api/v1/orders/checkout
  API->>DB: Verify Items & Calculate Total
  API->>PG: Create Razorpay Order Instance
  PG-->>API: Return Razorpay Order ID
  API->>DB: Create Pending Order Document
  API-->>UI: 200 OK (Order ID & Key)
  UI->>Student: Launch Payment Modal
  Student->>PG: Complete Payment Transaction
  PG-->>UI: Return Payment Signature & ID
  UI->>API: POST /api/v1/payments/verify
  API->>PG: Validate Signature HMAC
  API->>DB: Mark Order Completed & Grant Purchases
  API-->>UI: 200 OK (Order Confirmation)
```

---

## 3. Project Source File Download Flow

```mermaid
sequenceDiagram
  autonumber
  actor Student
  participant UI as React Frontend
  participant API as Express Download Controller
  participant DB as MongoDB

  Student->>UI: Click "Download Source Code"
  UI->>API: GET /api/v1/student/downloads?projectId=xyz (Bearer Token)
  API->>DB: Check Purchase Record for (Student, Project)
  DB-->>API: Return Purchase Record & Token
  API->>API: Generate Signed Download Stream URL
  API-->>UI: 200 OK (Signed Download Link)
  UI->>Student: Trigger File Download
```

---

## 4. AI Hybrid Search Sequence

```mermaid
sequenceDiagram
  autonumber
  actor Student
  participant UI as React Frontend
  participant API as Express Search Controller
  participant PY as Python FastAPI Service
  participant DB as MongoDB

  Student->>UI: Search "React Microservices"
  UI->>API: GET /api/v1/search/ai?q=React+Microservices
  API->>PY: GET /search?q=React+Microservices (Vector Query)
  PY->>PY: Compute Embedding & Cosine Similarity
  PY-->>API: Ranked Project IDs & Relevance Scores
  API->>DB: Fetch Full Project Metadata
  API-->>UI: 200 OK (Ranked Search Results)
  UI->>Student: Render Search Results
```

---

## 5. Recommendation Engine Sequence

```mermaid
sequenceDiagram
  autonumber
  actor Student
  participant UI as React Frontend
  participant API as Express Recommendation Controller
  participant PY as Python FastAPI Service

  Student->>UI: View Marketplace Home / Details Page
  UI->>API: GET /api/v1/projects/recommendations/trending
  API->>PY: GET /recommendations/trending
  PY->>PY: Calculate Trend Score & Collaborative Weights
  PY-->>API: Return Top Recommended Project IDs
  API-->>UI: 200 OK (Recommended Projects Array)
  UI->>Student: Render Recommendations Carousel
```

---

## 6. AI Chatbot (RAG) Sequence

```mermaid
sequenceDiagram
  autonumber
  actor Student
  participant UI as Chatbot Drawer
  participant API as Express Chatbot Controller
  participant PY as Python FastAPI Service
  participant VDB as Chroma Vector DB

  Student->>UI: Ask "How do I setup MongoDB?"
  UI->>API: POST /api/v1/chatbot/chat
  API->>PY: POST /rag/synthesize (Query & History)
  PY->>VDB: Query Top 5 Relevant Chunks
  VDB-->>PY: Return Chunks & Metadata
  PY->>PY: Synthesize Response via LangChain
  PY-->>API: Return Answer & Sources
  API-->>UI: 200 OK (Formatted RAG Answer)
  UI->>Student: Render Answer with Code Snippet
```

---

## 7. Refund Request Sequence

```mermaid
sequenceDiagram
  autonumber
  actor Student
  participant UI as Student Portal
  participant API as Express Refund Controller
  participant AdminUI as Admin CMS
  participant DB as MongoDB

  Student->>UI: Submit Refund Request (Reason & Order ID)
  UI->>API: POST /api/v1/refunds/request
  API->>DB: Save Refund Ticket (Status: Pending)
  API-->>UI: 200 OK (Refund Ticket Created)
  AdminUI->>API: PATCH /api/v1/admin/refunds/:id/approve
  API->>DB: Update Ticket & Order Status to Refunded
  API-->>AdminUI: 200 OK (Refund Processed)
```
