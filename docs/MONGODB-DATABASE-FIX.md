# MongoDB Database Name Fix 🔧

## Problem

Your `.env` file had an incomplete MongoDB URI:
```bash
# ❌ WRONG - No database name specified
MONGODB_URI=mongodb+srv://techbite88:***@nodecourse.7lthm.mongodb.net/
```

**Result**: MongoDB was using the default `test` database to store all your data, so you couldn't see the `nerdhive` database in MongoDB Compass.

---

## Solution

### ✅ Fixed MongoDB URI

Your `.env` file has been updated to:

```bash
# ✅ CORRECT - Database name 'nerdhive' specified
MONGODB_URI=mongodb+srv://techbite88:cT8kcCeJOxSse56U@nodecourse.7lthm.mongodb.net/nerdhive
```

Now all data will be saved to the `nerdhive` database.

---

## MongoDB Atlas Connection Strings

### Understanding the URI Format

```
mongodb+srv://<username>:<password>@<cluster>.mongodb.net/<database>?<options>
                                                          ^^^^^^^^^^
                                                          Database name goes here!
```

**Parts**:
- `mongodb+srv://` - Protocol (uses SRV DNS records)
- `username:password` - Your credentials
- `@cluster.mongodb.net` - Your Atlas cluster
- `/database` - **Database name** (was missing!)
- `?options` - Optional query parameters

---

## MongoDB Compass Connection

### How to Connect

Use this connection string in MongoDB Compass:

```
mongodb+srv://techbite88:cT8kcCeJOxSse56U@nodecourse.7lthm.mongodb.net/nerdhive
```

**Steps**:
1. Open MongoDB Compass
2. Click "New Connection"
3. Paste the connection string above
4. Click "Connect"
5. You should now see the `nerdhive` database!

---

## Existing Data Migration

If you have existing data in the `test` database, you have two options:

### Option 1: Run Migration Script (Recommended)

```bash
cd /home/admina/Desktop/MyProjects/nerdhive/nerdhive-nestjs
./scripts/migrate-test-to-nerdhive.sh
```

This will:
- ✅ Check for NerdHive collections in `test` database
- ✅ Copy them to `nerdhive` database
- ✅ Preserve original data
- ✅ Show migration summary

### Option 2: Manual Migration via Compass

1. Connect to `mongodb+srv://...@nodecourse.7lthm.mongodb.net/` (no database)
2. Navigate to `test` database
3. For each collection (`users`, `projects`, `connections`, `messages`):
   - Click collection → "Export Collection"
   - Save as JSON
   - Switch to `nerdhive` database
   - Create same collection
   - Click "Import Data"
   - Select the JSON file

### Option 3: Start Fresh

If you don't have important data yet:
1. Just restart your NestJS app
2. New data will go to `nerdhive` automatically
3. Old `test` data can be ignored/deleted

---

## Verify the Fix

### 1. Restart Your Application

```bash
cd /home/admina/Desktop/MyProjects/nerdhive/nerdhive-nestjs
npm run start:dev
```

You should see:
```
[DatabaseModule] MongoDB connected successfully
[DatabaseModule] Database: nerdhive
```

### 2. Test API Endpoint

Register a new user:
```bash
curl -X POST http://localhost:3000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "Test",
    "lastName": "User",
    "email": "test@example.com",
    "password": "TestPass123!"
  }'
```

### 3. Check in Compass

1. Connect to: `mongodb+srv://techbite88:***@nodecourse.7lthm.mongodb.net/nerdhive`
2. Expand `nerdhive` database
3. You should see `users` collection
4. Click it to view the test user you just created

---

## Available Databases in Your Cluster

From your MongoDB Atlas cluster:
```
devTinder     484 KB    (existing project)
nodeproject    72 KB    (existing project)
sample_mflix  110 MB    (sample database)
test          348 KB    (default database - where your data was going!)
nerdhive      NEW       (your NestJS app - where data should go!)
```

---

## Environment Files Updated

### `.env` (Production/Development)
```bash
MONGODB_URI=mongodb+srv://techbite88:cT8kcCeJOxSse56U@nodecourse.7lthm.mongodb.net/nerdhive
```

### `.env.example` (Template)
```bash
# For local MongoDB
# MONGODB_URI=mongodb://localhost:27017/nerdhive

# For MongoDB Atlas
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/nerdhive
```

---

## Different Environments

### Local Development (MongoDB installed locally)
```bash
MONGODB_URI=mongodb://localhost:27017/nerdhive
```

### MongoDB Atlas (Cloud)
```bash
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/nerdhive
```

### Docker (MongoDB in container)
```bash
MONGODB_URI=mongodb://mongodb:27017/nerdhive
```

---

## Troubleshooting

### Issue: Can't see `nerdhive` database in Compass

**Cause**: Database doesn't exist until first document is inserted

**Solution**: 
1. Restart your NestJS app
2. Register a test user via API
3. Refresh Compass - database should appear

### Issue: "Authentication failed" in Compass

**Cause**: Password contains special characters

**Solution**: URL-encode special characters:
- `@` → `%40`
- `#` → `%23`
- `$` → `%24`
- `%` → `%25`

Example:
```
# If password is: Pass@123#
mongodb+srv://user:Pass%40123%23@cluster.mongodb.net/nerdhive
```

### Issue: "Network timeout" in Compass

**Cause**: IP address not whitelisted in Atlas

**Solution**:
1. Go to MongoDB Atlas Dashboard
2. Network Access → IP Whitelist
3. Add `0.0.0.0/0` (allow all) or your specific IP

---

## Security Best Practices

### ⚠️ Important: Don't Commit Credentials

Your `.env` file contains sensitive credentials. Make sure it's in `.gitignore`:

```bash
# Check if .env is ignored
git check-ignore .env

# If not ignored, add to .gitignore
echo ".env" >> .gitignore
```

### Use Environment-Specific URIs

```bash
# Development
MONGODB_URI=mongodb+srv://dev-user:***@dev-cluster.mongodb.net/nerdhive-dev

# Staging
MONGODB_URI=mongodb+srv://stage-user:***@stage-cluster.mongodb.net/nerdhive-staging

# Production
MONGODB_URI=mongodb+srv://prod-user:***@prod-cluster.mongodb.net/nerdhive-prod
```

---

## Summary

✅ **Fixed**: MongoDB URI now includes database name `/nerdhive`
✅ **Result**: All data saves to `nerdhive` database
✅ **Compass**: Use `mongodb+srv://...@nodecourse.7lthm.mongodb.net/nerdhive`
✅ **Migration**: Script available if you have existing data in `test` database

**Next Steps**:
1. Restart your NestJS application
2. Test API endpoints
3. Verify data in MongoDB Compass
4. (Optional) Run migration script if you have existing data

---

**File Updated**: `.env`, `.env.example`
**Script Created**: `scripts/migrate-test-to-nerdhive.sh`
**Status**: ✅ FIXED
