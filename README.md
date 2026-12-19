# 🚀 CodeCraft Projects Marketplace

> **Enterprise Full-Stack Source Code Marketplace, AI Learning Assistant & Analytics Platform**

[![Build Status](https://img.shields.io/badge/Build-Passing-emerald)](https://github.com/codecraft)
[![License](https://img.shields.io/badge/License-MIT-blue)](LICENSE)
[![React](https://img.shields.io/badge/React-19-cyan)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-blue)](https://www.typescriptlang.org/)
[![Node.js](https://img.shields.io/badge/Express-v5-green)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-7.0-emerald)](https://www.mongodb.com/)
[![Python](https://img.shields.io/badge/Python-3.11-yellow)](https://www.python.org/)
[![Docker](https://img.shields.io/badge/Docker-Ready-blue)](https://www.docker.com/)

---

## 📖 Table of Contents
- [Project Overview](#-project-overview)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Folder Structure](#-folder-structure)
- [Environment Variables](#-environment-variables)
- [Run & Build Commands](#-run--build-commands)
- [PM2 Process Management](#-pm2-process-management)
- [Docker & Container Orchestration](#-docker--container-orchestration)
- [Health Check & Monitoring Probes](#-health-check--monitoring-probes)
- [Automated Testing & Coverage](#-automated-testing--coverage)
- [API Documentation & Postman](#-api-documentation--postman)
- [Production Deployment Guides](#-production-deployment-guides)
- [Backup & Disaster Recovery](#-backup--disaster-recovery)
- [Final Production Launch Checklist](#-final-production-launch-checklist)
- [License](#-license)

---

## 📌 Project Overview

**CodeCraft Projects Marketplace** is an enterprise-grade digital marketplace connecting software developers, students, and businesses. It offers premium full-stack software templates, AI-driven hybrid search, RAG-powered chatbot guidance, mock technical interview assistant, and real-time business intelligence analytics.

---

## ✨ Features

- 🛒 **Marketplace Engine**: Dynamic project catalog, category filtering, search, shopping cart, checkout, instant source code downloads, and wishlist management.
- 💳 **Payments & Invoicing**: Secure Razorpay integration, automated PDF invoice generation, refund ticketing system, and transaction history.
- 🤖 **AI Hybrid Search & Recommendation**: Hybrid semantic search, TF-IDF project similarity matching, and personalized recommendations.
- 💬 **AI RAG Chatbot Assistant**: Natural language chatbot powered by ChromaDB vector search and LangChain RAG pipeline.
- 🎙️ **AI Mock Interview Assistant**: Interactive technical interview assistant with automated feedback and scoring.
- 📊 **AI Analytics BI Engine**: Predictive revenue regression (NumPy), MoM growth trends, cohort student retention, statistical anomaly detection, and automated report exports.
- 🛡️ **Enterprise Security & Logging**: JWT authentication, RBAC guards, Helmet security headers, rate limiting, Winston file logging, and Morgan access logs.

---

## 🛠️ Tech Stack

### Frontend
- **Framework**: React 19, Vite, TypeScript
- **Styling**: Tailwind CSS v4, Framer Motion
- **State & Routing**: Zustand, TanStack React Query, React Router v7
- **Testing**: Vitest, React Testing Library, MSW

### Backend
- **Framework**: Express v5, Node.js (TypeScript)
- **Database**: MongoDB Atlas, Mongoose v9
- **Caching**: Redis
- **Logger**: Winston, Morgan
- **Testing**: Jest, Supertest

### AI Microservice & Infrastructure
- **Framework**: Python 3.11, FastAPI
- **Vector Search**: ChromaDB
- **Process Manager**: PM2 Cluster Mode
- **Reverse Proxy**: NGINX (SSL, Gzip, Rate Limiting)
- **Containers**: Docker, Docker Compose
- **CI/CD Pipeline**: GitHub Actions

---

## 📁 Folder Structure

```
CodeCraftProjects/
├── client/                     # React 19 + Vite Frontend
│   ├── src/
│   │   ├── api/                # Axios API client modules
│   │   ├── components/         # Reusable UI component library
│   │   ├── pages/              # Route views & Error pages
│   │   ├── test/               # Vitest & RTL test suites
│   │   └── store/              # Zustand global state stores
├── server/                     # Express Node.js Backend API
│   ├── src/
│   │   ├── config/             # DB & Redis configurations
│   │   ├── controllers/        # Express Route Controllers
│   │   ├── docs/               # Swagger OpenAPI 3.0 specs
│   │   ├── middlewares/        # Auth, RBAC, Uploads, Errors
│   │   ├── models/             # Mongoose Schemas & Models
│   │   ├── routes/             # API Router definitions
│   │   ├── tests/              # Jest & Supertest API tests
│   │   └── utils/              # Winston Logger, PDF generator
├── python_service/             # Python FastAPI Microservice
│   ├── analytics_service.py    # Analytics & cohort computations
│   ├── forecast_service.py     # Sales forecasting engine
│   ├── chroma_store.py         # ChromaDB vector store
│   └── tests/                  # Pytest test suites
├── docs/                       # Architecture & System Diagrams
│   ├── PRODUCTION_DEPLOYMENT_GUIDE.md
│   ├── DEVOPS_AND_SCALING_GUIDE.md
│   ├── SECURITY_AND_MAINTENANCE_GUIDE.md
│   └── BACKUP_AND_RECOVERY.md
├── scripts/                    # Production Shell Scripts
│   └── backup.sh               # MongoDB & Redis Backup Script
├── Dockerfile.frontend         # Frontend Production Dockerfile
├── Dockerfile.backend          # Backend Production Dockerfile
├── Dockerfile.nginx            # NGINX Reverse Proxy Dockerfile
├── docker-compose.yml          # Production Microservices Stack
├── nginx.conf                  # NGINX Proxy & Rate Limiting Config
├── ecosystem.config.js         # PM2 Cluster Mode Process Config
├── .env.example                # Production Environment Template
└── .github/workflows/ci-cd.yml # GitHub Actions CI/CD Pipeline
```

---

## 🔑 Environment Variables

See `.env.example` for full production environment details:

```env
PORT=5000
NODE_ENV=production
MONGODB_URI=mongodb://localhost:27017/codecraft_projects
REDIS_URL=redis://localhost:6379
JWT_SECRET=super_secret_jwt_key
PYTHON_SERVICE_URL=http://localhost:8000
RAZORPAY_KEY_ID=rzp_live_your_key
GEMINI_API_KEY=your_gemini_key
```

---

## ⚡ Run & Build Commands

```bash
# 1. Build Server Workspace
cd server && npm run build

# 2. Build Client Workspace
cd client && npm run build
```

---

## ⚙️ PM2 Process Management

Run Express Backend in PM2 cluster mode:

```bash
pm2 start ecosystem.config.js
pm2 status
pm2 logs
```

---

## 🐳 Docker & Container Orchestration

Launch full production microservices stack (Frontend, Backend, Python AI, MongoDB, Redis, NGINX):

```bash
docker-compose up -d --build
```

---

## 🩺 Health Check & Monitoring Probes

- **Public Health Status**: `GET /api/v1/system/health`
- **Kubernetes Readiness Probe**: `GET /api/v1/system/readiness`
- **Kubernetes Liveness Probe**: `GET /api/v1/system/liveness`
- **Admin System Status**: `GET /api/v1/system/status`
- **Admin System Metrics**: `GET /api/v1/system/metrics`

---

## 🧪 Automated Testing & Coverage

```bash
# Backend Jest Tests
cd server && npm test

# Frontend Vitest Tests
cd client && npm test

# Python Pytest Suite
cd python_service && pytest
```

---

## 📚 API Documentation & Postman

- **Swagger UI**: `http://localhost:5000/api-docs`
- **Postman Collection**: `docs/CodeCraft_Projects.postman_collection.json`

---

## 🚀 Production Deployment Guides

- [Production Deployment Manual](docs/PRODUCTION_DEPLOYMENT_GUIDE.md)
- [DevOps & Horizontal Scaling Guide](docs/DEVOPS_AND_SCALING_GUIDE.md)
- [Security & Maintenance Guide](docs/SECURITY_AND_MAINTENANCE_GUIDE.md)

---

## 💾 Backup & Disaster Recovery

Run production backup script:

```bash
chmod +x scripts/backup.sh
./scripts/backup.sh
```

See [docs/BACKUP_AND_RECOVERY.md](docs/BACKUP_AND_RECOVERY.md) for disaster recovery procedures.

---

## ✅ Final Production Launch Checklist

- [x] Authentication & Authorization (JWT, RBAC)
- [x] Student Module (Dashboard, Cart, Wishlist, Purchases, Invoices, Downloads)
- [x] Admin CMS (Projects, Orders, Payments, Revenue, Reviews, Coupons, System Monitoring)
- [x] Payments & Refunds (Razorpay Integration, Automated Invoicing)
- [x] AI Features (Hybrid Search, Recommendations, RAG Chatbot, Mock Interview Assistant, AI Analytics)
- [x] UI/UX (Responsive Layouts, Dark Mode, Micro-animations)
- [x] Docker & Docker Compose Containerization
- [x] NGINX Reverse Proxy, SSL Readiness, Gzip Compression, Rate Limiting
- [x] PM2 Cluster Mode Configuration
- [x] GitHub Actions Automated CI/CD Pipeline
- [x] Health Check, Readiness, Liveness & Metrics Probes
- [x] Production Logging (Winston, Morgan)
- [x] Backup & Restore Scripts
- [x] 100% Passing Automated Tests across Frontend, Backend, and Python AI Service

---

## 📜 License

Licensed under the [MIT License](LICENSE).
