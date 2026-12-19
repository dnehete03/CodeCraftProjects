# Security & Performance Audit Documentation

This document summarizes the security controls, authentication policies, rate limiting, header configurations, caching strategies, and performance optimizations implemented across CodeCraft Projects.

---

## 1. Security Architecture

### 1.1 JWT & Role-Based Access Control (RBAC)
- All protected endpoints require a signed Bearer Token in `Authorization` headers.
- Middleware verifies token signature, checks user status (active vs blocked), and enforces strict role hierarchy (`Student`, `Admin`, `Super Admin`).

### 1.2 HTTP Security Headers (`Helmet`)
- Configured Express `helmet()` middleware applying:
  - `X-Content-Type-Options: nosniff`
  - `X-Frame-Options: DENY`
  - `Strict-Transport-Security` (HSTS)
  - `X-XSS-Protection`

### 1.3 Rate Limiting (`express-rate-limit`)
- Protects login, registration, password resets, and checkout APIs against brute force attacks.

### 1.4 Input Sanitization & CORS
- Strict MongoDB query sanitization to prevent NoSQL injection.
- CORS restricted to whitelisted frontend origin domains.

---

## 2. Performance & Caching Architecture

### 2.1 Server Gzip Compression
- Express `compression()` middleware compresses JSON responses, reducing payload bandwidth by up to 70%.

### 2.2 Redis In-Memory Caching
- Caches frequently accessed marketplace category lists, best-selling projects, and analytics snapshots.

### 2.3 Frontend Code Splitting & PWA Caching
- React Router lazy loading (`React.lazy` and `Suspense`) splits application bundles into on-demand route chunks.
- Service Worker (`sw.js`) caches static assets for offline navigation and sub-second repeat page loads.
