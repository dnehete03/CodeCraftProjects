# Enterprise Security Architecture Documentation

This document outlines the multi-layered security controls, identity verification, authorization policies, and application defense mechanisms protecting CodeCraft Projects Marketplace.

---

## 1. Authentication & JWT Tokens

- **Algorithm**: RS256 / HS256 HMAC JWT signing.
- **Payload**: Contains `userId`, `email`, `role` (`student`, `admin`, `superadmin`), and token generation timestamp.
- **Expiration**: Short-lived access tokens (15m to 24h) coupled with HTTP-only secure cookie refresh mechanisms.
- **Storage**: Tokens are stored in secure local state or HTTP-only SameSite cookies to mitigate XSS exposure.

---

## 2. Role-Based Access Control (RBAC)

- **Guards**: Express `protect` and `adminOnly` middleware enforce endpoint authorization.
- **Hierarchies**:
  - `Guest`: Public browsing of projects, categories, public reviews, and dynamic sitemap.
  - `Student`: Access to cart, checkout, wishlist, profile, purchases, downloads, and AI chatbot.
  - `Admin`: Access to marketplace CMS, user moderation, order management, revenue analytics, and system status.

---

## 3. Web Security Controls

- **Helmet Header Security**: Enforces `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `X-XSS-Protection: 1; mode=block`, and HSTS headers.
- **Rate Limiting**: Protects sensitive endpoints (`/api/v1/auth/*`, `/api/v1/orders/checkout`) using `express-rate-limit` with IP sliding window throttling.
- **Input Validation & Sanitization**: Zod schema validation on input bodies prevent malformed payloads, NoSQL injection, and XSS script tags.
- **CORS Configuration**: Restricts API access strictly to validated domain origins (`http://localhost:5173`, `https://codecraftprojects.com`).
