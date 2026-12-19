# Security & Maintenance Guide

Enterprise security specifications, vulnerability prevention, auditing, and routine maintenance runbooks.

---

## 1. Security Architecture Matrix

| Security Layer | Implementation Mechanism | Configuration File |
| :--- | :--- | :--- |
| **HTTP Security Headers** | Helmet.js & NGINX Headers | `server/src/app.ts`, `nginx.conf` |
| **Authentication** | JWT + HttpOnly Cookies | `server/src/middlewares/auth.middleware.ts` |
| **Authorization / RBAC** | Role Hierarchy (`Student`, `Admin`, `Super Admin`) | `server/src/middlewares/auth.middleware.ts` |
| **Rate Limiting** | Express Rate Limit & NGINX limit_req | `server/src/app.ts`, `nginx.conf` |
| **Injection Protection** | Express Mongo Sanitize (NoSQL) & Validator | `server/src/app.ts` |
| **XSS Protection** | Input sanitization & Content-Security-Policy | `nginx.conf` |
| **Password Hashing** | bcrypt.js (12 rounds) | `server/src/models/user.model.ts` |

---

## 2. Routine Maintenance Runbook

### Weekly Routine
1. Inspect Winston combined and error logs: `server/logs/error.log`.
2. Check system metrics via `/api/v1/system/metrics`.
3. Check backup archive integrity in `./backups/`.

### Monthly Routine
1. Run dependency audit:
   ```bash
   cd client && npm audit
   cd ../server && npm audit
   ```
2. Test disaster recovery restore script on staging environment.
