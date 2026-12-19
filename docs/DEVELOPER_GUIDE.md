# Developer Guide & Engineering Standards

This document establishes the technical guidelines, directory conventions, code formatting, Git branch strategy, and error handling standards for developers working on CodeCraft Projects.

---

## 1. Project Directory Structure

```
CodeCraftProjects/
├── client/                     # React 19 Frontend
│   ├── src/
│   │   ├── api/                # API client modules (axios wrappers)
│   │   ├── components/
│   │   │   ├── ui/             # Reusable UI component library (24 components)
│   │   │   ├── common/         # SEO, ThemeToggle, OfflineBanner, PWA Prompt
│   │   │   └── ...
│   │   ├── context/            # Theme & State Providers
│   │   ├── pages/              # Page routes & Error pages (404, 401, 403, 500)
│   │   ├── pwa/                # Service worker registration
│   │   └── routes/             # React Router v7 routes with lazy loading
├── server/                     # Express Node.js Backend
│   ├── src/
│   │   ├── config/             # DB & Redis connection scripts
│   │   ├── controllers/        # Express Route Controllers
│   │   ├── docs/               # Swagger OpenAPI 3.0 specs (swagger.json)
│   │   ├── middlewares/       # Auth JWT, RBAC, Error Handler, Uploads
│   │   ├── models/             # Mongoose DB Schemas
│   │   ├── routes/             # API Endpoint Routing
│   │   ├── services/           # Business Logic & Database operations
│   │   ├── tests/              # Jest & Supertest Integration Tests
│   │   └── utils/              # Winston Logger, PDF generator, Helpers
├── python_service/             # Python FastAPI Microservice
│   ├── analytics_service.py    # NumPy Cohorts & Funnel
│   ├── forecast_service.py     # Sales forecasting
│   ├── prediction_service.py   # Revenue regression
│   ├── insight_service.py      # NLP Insights
│   └── tests/                  # Pytest test suites
└── docs/                       # Architectural & Deployment Documentation
```

---

## 2. Coding & Naming Conventions

### TypeScript & React
- **Components**: PascalCase (e.g. `Button.tsx`, `StatsCard.tsx`).
- **Interfaces & Types**: PascalCase prefixed with `I` for Mongoose models (e.g. `IUser`, `ButtonProps`).
- **Hooks**: camelCase starting with `use` (e.g. `useTheme`, `useAuth`).
- **Imports**: Group imports (React core -> external libraries -> components -> utils).

### Node.js & Express
- **Controllers**: PascalCase suffix with `Controller` (e.g. `AdminAnalyticsController`).
- **Services**: camelCase suffix with `.service.ts` (e.g. `analytics.service.ts`).
- **Models**: PascalCase suffix with `.model.ts` (e.g. `user.model.ts`).

---

## 3. Git Workflow & Branch Strategy

- `main`: Production release branch. Must pass all CI tests and builds before merging.
- `develop`: Integration branch for active features.
- `feature/<name>`: Short-lived feature branch.

---

## 4. API Standard Response Format

All Express endpoints MUST return consistent JSON responses:

```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": {}
}
```

Error response:
```json
{
  "success": false,
  "message": "Error description message"
}
```
