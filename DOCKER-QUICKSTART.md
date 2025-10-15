# Quick Start Guide - Docker Commands

## For Your System (Docker v26.0.0)

You have the modern Docker with integrated compose. Use `docker compose` (with space).

---

## 🚀 Start the Application

### Option 1: Start Basic Services (Recommended First Time)

```bash
cd /home/admina/Desktop/MyProjects/nerdhive/nerdhive-nestjs

# Start app + MongoDB + Redis
docker compose up -d

# Wait for services to start
sleep 5

# Check status
docker compose ps

# View logs
docker compose logs -f app
```

### Option 2: Start with Management Tools

```bash
# Start app + MongoDB + Redis + MongoDB Express + Redis Commander
docker compose --profile tools up -d

# Check status
docker compose ps
```

**Access URLs:**
- API: http://localhost:3000/api/v1
- Health: http://localhost:3000/api/v1/health
- MongoDB Express: http://localhost:8081 (admin/admin123)
- Redis Commander: http://localhost:8082

---

## 📊 Useful Commands

### Check Running Containers
```bash
docker compose ps
```

### View Logs
```bash
# All services
docker compose logs -f

# Just the app
docker compose logs -f app

# Just MongoDB
docker compose logs -f mongodb
```

### Stop Services
```bash
docker compose down
```

### Stop and Remove Volumes (Clean Start)
```bash
docker compose down -v
```

### Restart a Service
```bash
docker compose restart app
```

### Rebuild After Code Changes
```bash
docker compose up -d --build
```

### Execute Commands in Container
```bash
# Access app shell
docker compose exec app sh

# Access MongoDB shell
docker compose exec mongodb mongosh
```

---

## 🧪 Testing the Setup

### 1. Start the Services
```bash
docker compose up -d
```

### 2. Wait and Check Status
```bash
sleep 5
docker compose ps
```

Expected output: All containers should be "Up"

### 3. Test Health Endpoint
```bash
curl http://localhost:3000/api/v1/health
```

Expected output:
```json
{
  "success": true,
  "data": {
    "status": "ok",
    "timestamp": "...",
    "uptime": ...,
    "environment": "development"
  },
  "statusCode": 200,
  "timestamp": "..."
}
```

### 4. Test Database Health
```bash
curl http://localhost:3000/api/v1/health/db
```

Expected output:
```json
{
  "success": true,
  "data": {
    "status": "ok",
    "database": "MongoDB",
    "connected": true,
    "state": "connected"
  }
}
```

---

## 🐛 Troubleshooting

### Port Already in Use
```bash
# Find what's using port 3000
sudo lsof -i :3000

# Or kill all node processes
killall node

# Then restart Docker
docker compose down
docker compose up -d
```

### MongoDB Connection Issues
```bash
# Check MongoDB logs
docker compose logs mongodb

# Restart MongoDB
docker compose restart mongodb
```

### Start Fresh
```bash
# Remove everything and start over
docker compose down -v
docker compose up -d --build
```

### Check Container Health
```bash
# See all containers (including stopped)
docker ps -a

# Inspect a specific container
docker compose logs app
```

---

## 📝 Development Workflow

### Daily Development
```bash
# Morning: Start services
docker compose up -d

# Work on code...
# (Changes will hot-reload automatically)

# View logs if needed
docker compose logs -f app

# Evening: Stop services
docker compose down
```

### After Dependency Changes
```bash
# Rebuild the app container
docker compose up -d --build app
```

### Clean Slate
```bash
# Remove everything including volumes
docker compose down -v

# Rebuild and restart
docker compose up -d --build
```

---

## 🎯 One-Command Solutions

### Quick Start Everything
```bash
docker compose up -d && sleep 5 && docker compose ps && curl http://localhost:3000/api/v1/health
```

### Quick Stop Everything
```bash
docker compose down
```

### Quick Restart
```bash
docker compose restart app
```

### See Everything Running
```bash
docker compose ps && docker ps
```

---

## ⚡ Pro Tips

1. **Keep Services Running**: No need to stop Docker services during development
2. **Hot Reload Works**: Code changes will automatically reload in the container
3. **Logs are Your Friend**: `docker compose logs -f app` shows real-time logs
4. **Use MongoDB Express**: Visual interface at http://localhost:8081
5. **Clean Volumes**: Use `docker compose down -v` to remove database data

---

## 🔧 Alternative: Run Without Docker

If you prefer running locally without Docker:

```bash
# Start MongoDB locally (if installed)
sudo systemctl start mongod

# Run the app
npm run start:dev
```

---

**Recommended**: Use Docker for consistency! It matches production environment.
