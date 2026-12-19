# DevOps & Horizontal Scaling Guide

Architectural guide for scaling CodeCraft Projects Marketplace to handle enterprise traffic (100k+ active users).

---

## 1. Architecture Overview & Microservices Decoupling

```
                               ┌─────────────────────────┐
                               │     Cloudflare CDN      │
                               └────────────┬────────────┘
                                            │
                               ┌────────────▼────────────┐
                               │   NGINX Load Balancer   │
                               └────────────┬────────────┘
                                            │
             ┌──────────────────────────────┼──────────────────────────────┐
             │                              │                              │
┌────────────▼────────────┐    ┌────────────▼────────────┐    ┌────────────▼────────────┐
│   Node Backend Node 1   │    │   Node Backend Node 2   │    │   Node Backend Node N   │
└────────────┬────────────┘    └────────────┬────────────┘    └────────────┬────────────┘
             │                              │                              │
             └──────────────────────────────┼──────────────────────────────┘
                                            │
               ┌────────────────────────────┼────────────────────────────┐
               │                            │                            │
  ┌────────────▼────────────┐  ┌────────────▼────────────┐  ┌────────────▼────────────┐
  │ MongoDB Replica Cluster │  │    Redis Cache Cluster  │  │ Python AI Microservice  │
  └─────────────────────────┘  └─────────────────────────┘  └─────────────────────────┘
```

---

## 2. Horizontal Scaling Strategies

### Backend API Stateless Nodes
- Node.js backend processes store zero session state locally on disk.
- Session tokens are stateless JWTs signed with `JWT_SECRET`.
- Transient state (shopping carts, user rate limit tokens, WebSocket connections) are stored in Redis cluster nodes.
- PM2 cluster mode scales across CPU cores automatically (`instances: "max"`).

### Database Read Replicas & Aggregation Indexing
- Primary MongoDB node handles writes; secondary nodes handle read queries (`readPreference=secondaryPreferred`).
- Database indexes are established across high-cardinality fields (`studentId`, `orderStatus`, `slug`, `category`, `price`).

### CDN Static Asset Acceleration
- Media uploads are stored in Cloudinary / AWS S3 buckets.
- Cloudflare CDN edge servers cache frontend JS/CSS assets and webp product thumbnails.

### Static the date Element in the all coding phase in the vertual neo in all the phads inn the suface of the backend in the API is the completely in base of the requeitment in the all phases of water fall model in the raw dsata of the customer uin the .xls Formate in the all phase in avaliable if the cretevly in the newly assign tye all ovwr project .. in the command line argument is CMD in the terminal 