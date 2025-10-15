# MongoDB Port Conflict - Solutions

## Issue
Port 27017 is already in use by a local MongoDB instance.

## Solution Options

### Option 1: Use Local MongoDB (Recommended for Now)

Since you already have MongoDB running, just use it directly without Docker:

```bash
# Skip MongoDB in Docker, run app locally
npm run start:dev
```

Your app will connect to the local MongoDB at `mongodb://localhost:27017/nerdhive`

### Option 2: Stop Local MongoDB and Use Docker

```bash
# Stop local MongoDB
sudo systemctl stop mongod

# OR if using brew (macOS)
brew services stop mongodb-community

# Then start Docker services
docker compose up -d
```

### Option 3: Run Only the App Container (Use Local MongoDB)

Modify your startup to skip MongoDB container:

```bash
# Start only app and Redis (skip MongoDB)
docker compose up -d app redis
```

### Option 4: Change MongoDB Docker Port

Edit `docker-compose.yml` to use a different port:

```yaml
mongodb:
  # ...
  ports:
    - '27018:27017'  # Change 27017 to 27018
```

Then update `.env`:
```env
MONGODB_URI=mongodb://localhost:27018/nerdhive
```

---

## ⭐ Recommended Approach

Since you already have MongoDB running locally, **use Option 1**:

### Step 1: Keep Local MongoDB Running

```bash
# Check if MongoDB is running
sudo systemctl status mongod
```

### Step 2: Run App Locally (No Docker Needed)

```bash
cd /home/admina/Desktop/MyProjects/nerdhive/nerdhive-nestjs

# Make sure .env has correct MongoDB URI
# MONGODB_URI=mongodb://localhost:27017/nerdhive

# Start the app
npm run start:dev
```

### Step 3: Test It

```bash
# In another terminal
curl http://localhost:3000/api/v1/health
curl http://localhost:3000/api/v1/health/db
```

---

## Alternative: Hybrid Approach

Run app locally but use Docker for other services:

```bash
# Start only Redis in Docker
docker compose up -d redis

# Run app locally
npm run start:dev
```

---

## Check What's Using Port 27017

```bash
# Find what's using MongoDB port
sudo lsof -i :27017

# OR
sudo netstat -tlnp | grep 27017
```

Expected output: Should show `mongod` process

---

## Quick Decision Tree

**Do you want to use Docker for everything?**
- **YES** → Stop local MongoDB: `sudo systemctl stop mongod`
  - Then: `docker compose up -d`

**Do you want to keep it simple?**
- **YES** → Use local MongoDB
  - Just run: `npm run start:dev`
  - No Docker needed for now

**Do you want hybrid?**
- **YES** → Keep local MongoDB, use Docker for Redis
  - Run: `docker compose up -d redis`
  - Then: `npm run start:dev`

---

## My Recommendation for You

**Use local MongoDB for Phase 1 development:**

```bash
# 1. Verify MongoDB is running
sudo systemctl status mongod

# 2. Navigate to project
cd /home/admina/Desktop/MyProjects/nerdhive/nerdhive-nestjs

# 3. Start the app
npm run start:dev

# 4. Test it
curl http://localhost:3000/api/v1/health
```

**Later, when deploying, use Docker for everything.**

---

## Final Setup

Based on your situation, here's what I recommend:

### For Development (Now)
```bash
# Use local MongoDB
npm run start:dev
```

### For Production/Testing Full Docker Stack (Later)
```bash
# Stop local MongoDB
sudo systemctl stop mongod

# Start everything in Docker
docker compose up -d
```

---

Want me to help you with whichever option you choose? 🚀
