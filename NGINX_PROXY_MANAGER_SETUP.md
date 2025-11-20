# nginx Proxy Manager Setup Guide for Critical Mockery

This guide shows you how to expose Critical Mockery through nginx proxy manager.

## Prerequisites

- nginx proxy manager is installed and running
- Critical Mockery containers are running on the same Docker network or host
- You have a domain name pointing to your server

## Option 1: Single Domain with Path-Based Routing (Recommended)

This is the cleanest approach - everything goes through one domain.

### Step 1: Update Frontend Configuration

The frontend has already been configured to use relative paths (`VITE_API_URL=/api`).

### Step 2: Configure nginx Proxy Manager

1. **Add a new Proxy Host** in nginx proxy manager
2. **Details tab:**
   - Domain Names: `criticalmockery.yourdomain.com`
   - Scheme: `http`
   - Forward Hostname/IP: Your Docker host IP or `host.docker.internal`
   - Forward Port: `5005`
   - Enable "Websockets Support"
   - Enable "Block Common Exploits"

3. **Custom Locations tab - Add Location #1 (API):**
   - Define Location: `/api`
   - Scheme: `http`
   - Forward Hostname/IP: Your Docker host IP or `host.docker.internal`
   - Forward Port: `3001`
   - Enable "Websockets Support"

4. **SSL tab:**
   - Enable "Force SSL"
   - Request a new SSL certificate (if using Let's Encrypt)

5. **Save**

### Step 3: Test

Visit `https://criticalmockery.yourdomain.com` and everything should work!

---

## Option 2: Separate Subdomains

If you prefer separate domains for frontend and API:

### Step 1: Update Frontend Configuration

Update `/home/chris/insult_reviewer/frontend/.env`:

```env
VITE_API_URL=https://api.criticalmockery.yourdomain.com/api
```

Then rebuild:
```bash
cd /home/chris/insult_reviewer
docker-compose build frontend
docker-compose down && docker-compose up -d
```

### Step 2: Configure Two Proxy Hosts in nginx Proxy Manager

**Proxy Host #1 - Frontend:**
- Domain: `criticalmockery.yourdomain.com`
- Forward to: `your-host-ip:5005`
- SSL: Enable with Let's Encrypt

**Proxy Host #2 - API:**
- Domain: `api.criticalmockery.yourdomain.com`
- Forward to: `your-host-ip:3001`
- SSL: Enable with Let's Encrypt
- Custom nginx Configuration (Advanced tab):
  ```nginx
  # CORS headers for API
  add_header 'Access-Control-Allow-Origin' 'https://criticalmockery.yourdomain.com' always;
  add_header 'Access-Control-Allow-Methods' 'GET, POST, OPTIONS' always;
  add_header 'Access-Control-Allow-Headers' 'Content-Type, Authorization' always;

  if ($request_method = 'OPTIONS') {
      return 204;
  }
  ```

---

## Finding Your Docker Host IP

If nginx proxy manager is in the same Docker network:

```bash
docker network inspect insult_reviewer_critical-mockery-network
```

Look for the Gateway IP or connect nginx proxy manager to the same network.

If using Docker on the same host:
- Linux: Use `172.17.0.1` or your host's IP
- Docker Desktop: Use `host.docker.internal`

---

## Troubleshooting

### Issue: "Network error" or API calls fail

**Solution:** Make sure nginx proxy manager can reach your containers.

Test connectivity:
```bash
# From nginx proxy manager container
curl http://your-host-ip:3001/health
curl http://your-host-ip:5005
```

### Issue: CORS errors in browser console

**Solution:** Add CORS headers to your API proxy configuration (see Option 2 above).

### Issue: SSL certificate issues

**Solution:**
1. Ensure ports 80 and 443 are open
2. DNS records are properly configured
3. Domain points to your server IP

### Issue: 502 Bad Gateway

**Possible causes:**
1. Containers aren't running: `docker-compose ps`
2. Wrong IP/port in nginx proxy manager
3. Firewall blocking connections

**Check logs:**
```bash
docker-compose logs backend
docker-compose logs frontend
```

---

## Network Configuration for nginx Proxy Manager

If nginx proxy manager is on a different network, connect it:

```bash
# Add nginx proxy manager to Critical Mockery network
docker network connect insult_reviewer_critical-mockery-network nginx-proxy-manager-container-name
```

Then use container names in nginx proxy manager:
- Frontend: `critical-mockery-frontend:80`
- Backend: `critical-mockery-backend:3001`

---

## Testing Your Setup

1. **Test backend directly:**
   ```bash
   curl https://criticalmockery.yourdomain.com/api/health
   # or
   curl https://api.criticalmockery.yourdomain.com/api/health
   ```

   Should return:
   ```json
   {"status":"ok","message":"Critical Mockery API is running"}
   ```

2. **Test frontend:**
   Visit `https://criticalmockery.yourdomain.com` in your browser

3. **Test full workflow:**
   - Click "Begin Your Mockery"
   - Grant microphone permissions
   - Record a short test insult
   - Verify you get a score back

---

## Recommended: Option 1 (Path-Based Routing)

Option 1 is recommended because:
- ✅ Simpler setup (one domain)
- ✅ No CORS issues
- ✅ No need to rebuild frontend if domain changes
- ✅ Easier SSL certificate management
- ✅ Better for development/testing

The frontend has already been configured for this option with `VITE_API_URL=/api`.

---

## Port Summary

**Current Configuration:**
- Frontend: Port 5005 → nginx proxy manager → Your domain
- Backend: Port 3001 → nginx proxy manager → Your domain/api

**nginx proxy manager typically uses:**
- Port 80 (HTTP)
- Port 443 (HTTPS)
- Port 81 (Admin interface)

---

## Example nginx Configuration (For Reference)

If you need to manually configure nginx (not using proxy manager), here's the config:

```nginx
server {
    listen 80;
    server_name criticalmockery.yourdomain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name criticalmockery.yourdomain.com;

    ssl_certificate /path/to/cert.pem;
    ssl_certificate_key /path/to/key.pem;

    # Frontend
    location / {
        proxy_pass http://localhost:5005;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    # API
    location /api {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

---

## Questions?

If you run into issues, check:
1. `docker-compose logs backend` for API errors
2. `docker-compose logs frontend` for frontend errors
3. nginx proxy manager logs for proxy errors
4. Browser console (F12) for client-side errors

Good luck setting up your bardic council! 🎲⚔️
