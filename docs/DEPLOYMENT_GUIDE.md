# Production Deployment Guide

This guide details the deployment of CodeCraft Projects Marketplace across cloud infrastructure using Docker, PM2, Nginx reverse proxy, and SSL certificates.

---

## 1. Production Architecture Overview

- **Frontend**: Static production build served via Nginx or Cloudflare CDN.
- **Node.js Express API**: Managed via PM2 cluster process manager on port 5000.
- **Python FastAPI Service**: Managed via Uvicorn/Gunicorn process manager on port 8000.
- **Database**: MongoDB Atlas Cluster.
- **In-Memory Cache**: Redis Cloud instance.

---

## 2. Docker Deployment

Each service contains a Dockerfile for containerized deployment:

```bash
# Build and run containers via Docker Compose
docker-compose up -d --build
```

---

## 3. PM2 Process Configuration (`ecosystem.config.js`)

```javascript
module.exports = {
  apps: [
    {
      name: "codecraft-express-api",
      script: "./server/dist/server.js",
      instances: "max",
      exec_mode: "cluster",
      env: {
        NODE_ENV: "production",
        PORT: 5000
      }
    }
  ]
};
```

---

## 4. Nginx Reverse Proxy & SSL Setup

Sample `/etc/nginx/sites-available/codecraft.conf`:

```nginx
server {
    listen 80;
    server_name codecraftprojects.com www.codecraftprojects.com;
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl http2;
    server_name codecraftprojects.com www.codecraftprojects.com;

    ssl_certificate /etc/letsencrypt/live/codecraftprojects.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/codecraftprojects.com/privkey.pem;

    # Client Static Assets
    location / {
        root /var/www/codecraft/client/dist;
        try_files $uri $uri/ /index.html;
    }

    # Express API
    location /api/ {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    # Swagger Documentation
    location /api-docs {
        proxy_pass http://localhost:5000/api-docs;
    }
}
```

---

## 5. SSL Certificate Renewal

```bash
sudo certbot --nginx -d codecraftprojects.com -d www.codecraftprojects.com
```
