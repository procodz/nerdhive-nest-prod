# NerdHive Backend - Phase 1 Setup Guide

## 🎯 Phase 1: Foundation & Setup

This guide will help you complete Phase 1 of the NerdHive backend refactoring.

## ✅ Setup Checklist

### 1. Environment Setup

- [x] NestJS project created
- [x] TypeScript configuration
- [x] Environment variables (.env)
- [x] Validation schema

### 2. Database Configuration

- [x] MongoDB connection setup
- [x] Mongoose integration
- [x] Database module created
- [ ] Test database connection

### 3. Docker Setup

- [x] Dockerfile (production)
- [x] Dockerfile.dev (development)
- [x] docker-compose.yml (dev environment)
- [x] docker-compose.prod.yml (production)
- [ ] Test Docker setup

### 4. CI/CD Pipeline

- [x] GitHub Actions workflow
- [x] Test & lint jobs
- [x] Docker build job
- [ ] Configure deployment secrets

### 5. Core Infrastructure

- [x] Global exception filter
- [x] Transform interceptor
- [x] Logging interceptor
- [x] Validation pipes
- [x] CORS configuration
- [x] Rate limiting
- [x] Health check endpoints

## 🚀 Getting Started

### Step 1: Install Dependencies

```bash
cd nerdhive-nestjs
npm install
```

### Step 2: Configure Environment

```bash
# Copy example env file
cp .env.example .env

# Edit .env file with your settings
nano .env  # or use your preferred editor
```

**Minimum required variables:**
```env
NODE_ENV=development
PORT=3000
MONGODB_URI=mongodb://localhost:27017/nerdhive
JWT_SECRET=your-super-secret-jwt-key
JWT_REFRESH_SECRET=your-super-secret-refresh-key
```

### Step 3: Start MongoDB

**Option A: Using Docker**
```bash
docker-compose up -d mongodb
```

**Option B: Local MongoDB**
```bash
# macOS
brew services start mongodb-community

# Linux
sudo systemctl start mongod

# Windows
net start MongoDB
```

### Step 4: Run the Application

**Development Mode:**
```bash
npm run start:dev
```

**Using Docker (Full Stack):**
```bash
docker-compose up -d
```

### Step 5: Verify Setup

1. **Check application is running:**
   ```bash
   curl http://localhost:3000/api/v1/health
   ```

   Expected response:
   ```json
   {
     "success": true,
     "data": {
       "status": "ok",
       "timestamp": "2025-10-15T...",
       "uptime": 123.456,
       "environment": "development"
     },
     "statusCode": 200,
     "timestamp": "2025-10-15T..."
   }
   ```

2. **Check database connection:**
   ```bash
   curl http://localhost:3000/api/v1/health/db
   ```

   Expected response:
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

## 🐳 Docker Commands

### Development

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down

# Rebuild after code changes
docker-compose up -d --build

# Start with management tools
docker-compose --profile tools up -d
```

### Database Management Tools

Once started with `--profile tools`:

- **MongoDB Express**: http://localhost:8081
  - Username: `admin`
  - Password: `admin123`

- **Redis Commander**: http://localhost:8082

## 🧪 Testing the Setup

### Run Tests

```bash
# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Coverage
npm run test:cov
```

### Lint Code

```bash
npm run lint
```

## 📋 Next Steps (Phase 2)

Once Phase 1 is complete and verified:

1. **User Schema & Model**
   - Create User entity with Mongoose
   - Add validation decorators
   - Set up indexes

2. **Authentication Module**
   - JWT strategy
   - Local strategy
   - Clerk OAuth integration
   - Auth guards

3. **Users Module**
   - CRUD operations
   - Profile management
   - User search

4. **Projects Module**
   - Project CRUD
   - Project collaboration
   - Project search

5. **Connections Module**
   - Connection requests
   - Accept/Reject logic
   - Connection management

## 🔧 Troubleshooting

### MongoDB Connection Issues

```bash
# Check MongoDB is running
docker-compose ps

# Check MongoDB logs
docker-compose logs mongodb

# Restart MongoDB
docker-compose restart mongodb
```

### Port Already in Use

```bash
# Find process using port 3000
lsof -i :3000

# Kill the process
kill -9 <PID>

# Or change PORT in .env file
PORT=3001
```

### Docker Build Issues

```bash
# Clean Docker cache
docker-compose down -v
docker system prune -a

# Rebuild from scratch
docker-compose up -d --build --force-recreate
```

### Module Not Found Errors

```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install

# Or using Docker
docker-compose down
docker-compose up -d --build
```

## 📊 Project Metrics

After completing Phase 1, you should have:

- ✅ 100% TypeScript codebase
- ✅ Fully containerized environment
- ✅ Automated CI/CD pipeline
- ✅ Health monitoring endpoints
- ✅ Global error handling
- ✅ Request/Response transformation
- ✅ Rate limiting protection
- ✅ Environment validation

## 💡 Tips

1. **Use Docker for consistency**: Development environment matches production
2. **Test health endpoints**: Before moving to Phase 2
3. **Review logs**: Ensure no errors during startup
4. **Setup Git hooks**: For linting and testing before commits
5. **Configure VS Code**: Use recommended extensions for NestJS

## 🎓 Learning Resources

- [NestJS Documentation](https://docs.nestjs.com)
- [Mongoose Documentation](https://mongoosejs.com)
- [Docker Documentation](https://docs.docker.com)
- [TypeScript Documentation](https://www.typescriptlang.org/docs)

---

**Phase 1 Completion Criteria:**

- [ ] All dependencies installed successfully
- [ ] Application starts without errors
- [ ] Health endpoints respond correctly
- [ ] Database connection is successful
- [ ] Docker setup works
- [ ] Tests pass
- [ ] Linting passes
- [ ] No TypeScript errors

Once all criteria are met, you're ready for **Phase 2: Core Backend Migration**! 🚀
