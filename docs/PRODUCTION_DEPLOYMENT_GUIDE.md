# Enterprise Production Deployment Guide

Comprehensive step-by-step instructions for deploying CodeCraft Projects Marketplace across cloud platforms, VPS providers, containerized setups, and serverless environments.

---

## Deployment Target Options

### Option A: Full Docker Compose Deployment (Recommended)

1. **Clone repository onto host machine**:
   ```bash
   git clone https://github.com/codecraft/codecraft-projects.git
   cd codecraft-projects
   ```

2. **Configure Environment Variables**:
   ```bash
   cp .env.example .env
   nano .env
   ```

3. **Launch Stack**:
   ```bash
   docker-compose up -d --build
   ```

4. **Verify Health**:
   ```bash
   curl http://localhost/api/v1/system/health
   ```

---

### Option B: Ubuntu 22.04 LTS VPS / AWS EC2 Deployment

1. **Install Node.js 20, NGINX, and PM2**:
   ```bash
   curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
   sudo apt-get install -y nodejs nginx certbot python3-certbot-nginx
   sudo npm install -g pm2
   ```

2. **Build and Cluster Backend via PM2**:
   ```bash
   cd server
   npm ci
   npm run build
   cd ..
   pm2 start ecosystem.config.js
   pm2 save
   pm2 startup
   ```

3. **Configure NGINX & SSL via Let's Encrypt**:
   ```bash
   sudo cp nginx.conf /etc/nginx/sites-available/codecraft
   sudo ln -s /etc/nginx/sites-available/codecraft /etc/nginx/sites-enabled/
   sudo certbot --nginx -d codecraftprojects.com -d www.codecraftprojects.com
   sudo systemctl restart nginx
   ```

---

### Option C: DigitalOcean App Platform / Render / Railway

- **Backend / API Service**: Set root directory to `server`, build command `npm run build`, start command `npm start`. Set environment variables from `.env.example`.
- **Python AI Microservice**: Set root directory to `python_service`, start command `uvicorn main:app --host 0.0.0.0 --port $PORT`.
- **Frontend SPA**: Build command `cd client && npm run build`, publish directory `client/dist`.

---

### Option D: Vercel (Frontend) + Render / Railway (Backend)

- Deploy `client/` to Vercel: Set framework preset to **Vite**, build command `npm run build`, output directory `dist`. Configure environment variable `VITE_API_BASE_URL=https://api.codecraftprojects.com/api/v1`.
