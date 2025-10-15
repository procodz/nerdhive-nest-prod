# Phase 2: Controllers Implementation Complete ✅

## Overview
All core backend controllers have been implemented with full REST API endpoints following NestJS best practices and using the custom ResponseHelper pattern.

## API Structure

All endpoints are prefixed with `/api/v1` (configured in main.ts)

### Base URL Pattern
```
http://localhost:3000/api/v1/{controller}/{endpoint}
```

---

## Implemented Controllers

### 1. AuthController (`/api/v1/auth`)

**Purpose**: Handle user authentication, registration, and token management

#### Endpoints:

##### POST `/register`
- **Description**: Register a new user
- **Authentication**: None (Public)
- **Request Body**:
  ```json
  {
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "password": "SecurePass123!",
    "gender": "male",
    "age": 25,
    "skills": ["JavaScript", "TypeScript"]
  }
  ```
- **Response**: 201 Created
  ```json
  {
    "status": 201,
    "statusText": true,
    "message": "User registered successfully",
    "data": {
      "user": {
        "_id": "...",
        "email": "john@example.com",
        "firstName": "John",
        "lastName": "Doe",
        "role": "user"
      }
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
  ```
- **Cookies Set**: `refreshToken` (httpOnly, 7 days)

##### POST `/login`
- **Description**: Login with email and password
- **Authentication**: LocalAuthGuard (validates credentials)
- **Request Body**:
  ```json
  {
    "email": "john@example.com",
    "password": "SecurePass123!"
  }
  ```
- **Response**: 200 OK
  ```json
  {
    "status": 200,
    "statusText": true,
    "message": "Login successful",
    "data": {
      "user": {
        "_id": "...",
        "email": "john@example.com",
        "firstName": "John",
        "lastName": "Doe",
        "role": "user",
        "photoUrl": "https://..."
      }
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
  ```
- **Cookies Set**: `refreshToken` (httpOnly, 7 days)

##### POST `/refresh`
- **Description**: Refresh access token using refresh token
- **Authentication**: None (validates refresh token)
- **Request Body**:
  ```json
  {
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
  ```
- **Response**: 200 OK
  ```json
  {
    "status": 200,
    "statusText": true,
    "message": "Token refreshed successfully",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
  ```
- **Cookies Updated**: `refreshToken`

##### POST `/logout`
- **Description**: Logout and invalidate refresh token
- **Authentication**: JWT Required
- **Headers**: `Authorization: Bearer <token>`
- **Response**: 200 OK
  ```json
  {
    "status": 200,
    "statusText": true,
    "message": "Logout successful"
  }
  ```
- **Cookies Cleared**: `refreshToken`

##### GET `/me`
- **Description**: Get current authenticated user details
- **Authentication**: JWT Required
- **Headers**: `Authorization: Bearer <token>`
- **Response**: 200 OK
  ```json
  {
    "status": 200,
    "statusText": true,
    "message": "User retrieved successfully",
    "data": {
      "user": {
        "_id": "...",
        "email": "john@example.com",
        "firstName": "John",
        "lastName": "Doe",
        "bio": "Full stack developer",
        "skills": ["JavaScript", "TypeScript", "NestJS"],
        "role": "user",
        "...": "..."
      }
    }
  }
  ```

---

### 2. UsersController (`/api/v1/users`)

**Purpose**: Manage user profiles and data

#### Endpoints:

##### GET `/`
- **Description**: Get all users (paginated)
- **Authentication**: JWT Required
- **Query Parameters**: 
  - `page` (default: 1)
  - `limit` (default: 10)
- **Example**: `/api/v1/users?page=1&limit=20`
- **Response**: 200 OK with pagination data

##### GET `/search`
- **Description**: Search users by name, skills, bio
- **Authentication**: JWT Required
- **Query Parameters**: 
  - `q` (search query - required)
  - `page` (default: 1)
  - `limit` (default: 10)
- **Example**: `/api/v1/users/search?q=javascript&page=1&limit=10`
- **Response**: 200 OK with matching users

##### GET `/feed`
- **Description**: Get user feed (active users for discovery)
- **Authentication**: JWT Required
- **Query Parameters**: 
  - `page` (default: 1)
  - `limit` (default: 10)
- **Example**: `/api/v1/users/feed?page=1&limit=20`
- **Response**: 200 OK with user feed

##### GET `/:id`
- **Description**: Get user profile by ID
- **Authentication**: JWT Required
- **Path Parameters**: `id` (User MongoDB ObjectId)
- **Example**: `/api/v1/users/507f1f77bcf86cd799439011`
- **Response**: 200 OK with user details

##### PUT `/profile`
- **Description**: Update current user's profile
- **Authentication**: JWT Required
- **Request Body**:
  ```json
  {
    "firstName": "John",
    "lastName": "Doe",
    "bio": "Full stack developer passionate about clean code",
    "skills": ["JavaScript", "TypeScript", "NestJS", "React"],
    "githubUrl": "https://github.com/johndoe",
    "linkedinUrl": "https://linkedin.com/in/johndoe",
    "location": "San Francisco, CA"
  }
  ```
- **Response**: 200 OK with updated user

##### PUT `/change-password`
- **Description**: Change user password
- **Authentication**: JWT Required
- **Request Body**:
  ```json
  {
    "oldPassword": "OldSecurePass123!",
    "newPassword": "NewSecurePass456!"
  }
  ```
- **Response**: 200 OK

##### DELETE `/:id`
- **Description**: Delete user account (own account or admin)
- **Authentication**: JWT Required
- **Path Parameters**: `id` (User MongoDB ObjectId)
- **Authorization**: User can only delete own account (unless admin)
- **Response**: 200 OK

---

### 3. ProjectsController (`/api/v1/projects`)

**Purpose**: Manage project CRUD operations and collaboration

#### Endpoints:

##### POST `/`
- **Description**: Create a new project
- **Authentication**: JWT Required
- **Request Body**:
  ```json
  {
    "title": "Awesome Project",
    "description": "A revolutionary app that...",
    "techStack": ["NestJS", "React", "MongoDB"],
    "githubUrl": "https://github.com/user/project",
    "liveUrl": "https://project.com",
    "thumbnailUrl": "https://...",
    "tags": ["web", "fullstack", "typescript"],
    "status": "published",
    "visibility": "public",
    "isOpenForCollaboration": true
  }
  ```
- **Response**: 201 Created with project data

##### GET `/`
- **Description**: Get all projects (paginated, filterable)
- **Authentication**: None (Public)
- **Query Parameters**: 
  - `page` (default: 1)
  - `limit` (default: 10)
  - `status` (draft, published, archived)
  - `visibility` (public, private, connections)
- **Example**: `/api/v1/projects?status=published&visibility=public&page=1&limit=20`
- **Response**: 200 OK with projects list

##### GET `/featured`
- **Description**: Get featured projects
- **Authentication**: None (Public)
- **Response**: 200 OK with top 10 featured projects

##### GET `/search`
- **Description**: Search projects by title, description, techStack, tags
- **Authentication**: None (Public)
- **Query Parameters**: 
  - `q` (search query - required)
  - `page` (default: 1)
  - `limit` (default: 10)
- **Example**: `/api/v1/projects/search?q=nestjs&page=1`
- **Response**: 200 OK with matching projects

##### GET `/my-projects`
- **Description**: Get current user's projects
- **Authentication**: JWT Required
- **Query Parameters**: 
  - `page` (default: 1)
  - `limit` (default: 10)
- **Response**: 200 OK with user's projects

##### GET `/user/:userId`
- **Description**: Get specific user's public projects
- **Authentication**: None (Public)
- **Path Parameters**: `userId` (User MongoDB ObjectId)
- **Query Parameters**: `page`, `limit`
- **Response**: 200 OK with user's projects

##### GET `/:id`
- **Description**: Get project details by ID (increments view count)
- **Authentication**: None (Public)
- **Path Parameters**: `id` (Project MongoDB ObjectId)
- **Response**: 200 OK with project details (populated with user & collaborators)

##### PUT `/:id`
- **Description**: Update project (owner only)
- **Authentication**: JWT Required
- **Path Parameters**: `id` (Project MongoDB ObjectId)
- **Authorization**: Only project owner can update
- **Request Body**: Same as create (all fields optional)
- **Response**: 200 OK with updated project

##### DELETE `/:id`
- **Description**: Delete project (owner only)
- **Authentication**: JWT Required
- **Path Parameters**: `id` (Project MongoDB ObjectId)
- **Authorization**: Only project owner can delete
- **Response**: 200 OK

##### POST `/:id/like`
- **Description**: Like/unlike a project
- **Authentication**: JWT Required
- **Path Parameters**: `id` (Project MongoDB ObjectId)
- **Response**: 200 OK with updated project

##### POST `/:id/collaborators/:collaboratorId`
- **Description**: Add collaborator to project (owner only)
- **Authentication**: JWT Required
- **Path Parameters**: 
  - `id` (Project MongoDB ObjectId)
  - `collaboratorId` (User MongoDB ObjectId)
- **Authorization**: Only project owner can add collaborators
- **Response**: 200 OK with updated project

##### DELETE `/:id/collaborators/:collaboratorId`
- **Description**: Remove collaborator from project (owner only)
- **Authentication**: JWT Required
- **Path Parameters**: 
  - `id` (Project MongoDB ObjectId)
  - `collaboratorId` (User MongoDB ObjectId)
- **Authorization**: Only project owner can remove collaborators
- **Response**: 200 OK with updated project

---

### 4. ConnectionsController (`/api/v1/connections`)

**Purpose**: Handle connection requests and friendship system

**All endpoints require JWT authentication**

#### Endpoints:

##### POST `/request`
- **Description**: Send connection request to another user
- **Authentication**: JWT Required
- **Request Body**:
  ```json
  {
    "toUserId": "507f1f77bcf86cd799439011",
    "message": "Hi! I'd love to connect and collaborate on projects."
  }
  ```
- **Response**: 201 Created
- **Business Logic**: 
  - Prevents duplicate requests
  - Allows re-sending after rejection
  - Checks for self-connections

##### POST `/respond/:requestId`
- **Description**: Respond to a connection request (accept/reject/ignore)
- **Authentication**: JWT Required
- **Path Parameters**: `requestId` (Connection MongoDB ObjectId)
- **Request Body**:
  ```json
  {
    "status": "accepted" // or "rejected" or "ignored"
  }
  ```
- **Authorization**: Only request receiver can respond
- **Response**: 200 OK with updated connection

##### GET `/`
- **Description**: Get all accepted connections
- **Authentication**: JWT Required
- **Query Parameters**: `page`, `limit`
- **Response**: 200 OK with connections list (populated with user details)

##### GET `/received`
- **Description**: Get all received pending connection requests
- **Authentication**: JWT Required
- **Query Parameters**: `page`, `limit`
- **Response**: 200 OK with received requests

##### GET `/sent`
- **Description**: Get all sent pending connection requests
- **Authentication**: JWT Required
- **Query Parameters**: `page`, `limit`
- **Response**: 200 OK with sent requests

##### GET `/count`
- **Description**: Get total connection count for current user
- **Authentication**: JWT Required
- **Response**: 200 OK
  ```json
  {
    "status": 200,
    "statusText": true,
    "message": "Connection count retrieved",
    "data": {
      "count": 42
    }
  }
  ```

##### GET `/is-connected/:userId`
- **Description**: Check if current user is connected with another user
- **Authentication**: JWT Required
- **Path Parameters**: `userId` (User MongoDB ObjectId)
- **Response**: 200 OK
  ```json
  {
    "status": 200,
    "statusText": true,
    "message": "Connection status retrieved",
    "data": {
      "isConnected": true
    }
  }
  ```

##### DELETE `/:connectionId`
- **Description**: Remove a connection (unfriend)
- **Authentication**: JWT Required
- **Path Parameters**: `connectionId` (Connection MongoDB ObjectId)
- **Authorization**: User must be part of the connection
- **Response**: 200 OK

---

### 5. ChatController (`/api/v1/chat`)

**Purpose**: Handle real-time messaging between users

**All endpoints require JWT authentication**

#### Endpoints:

##### POST `/send`
- **Description**: Send a message to another user
- **Authentication**: JWT Required
- **Request Body**:
  ```json
  {
    "receiverId": "507f1f77bcf86cd799439011",
    "message": "Hey! How's your project going?"
  }
  ```
- **Response**: 201 Created with message data
- **Note**: Will be used with WebSocket for real-time delivery

##### GET `/messages/:otherUserId`
- **Description**: Get conversation messages with another user
- **Authentication**: JWT Required
- **Path Parameters**: `otherUserId` (User MongoDB ObjectId)
- **Query Parameters**: 
  - `page` (default: 1)
  - `limit` (default: 50)
- **Response**: 200 OK with paginated messages (oldest first)

##### GET `/conversations`
- **Description**: Get all conversations with last message & unread count
- **Authentication**: JWT Required
- **Query Parameters**: 
  - `page` (default: 1)
  - `limit` (default: 20)
- **Response**: 200 OK
  ```json
  {
    "status": 200,
    "statusText": true,
    "message": "Conversations retrieved successfully",
    "data": {
      "conversations": [
        {
          "userId": "...",
          "user": {
            "_id": "...",
            "firstName": "John",
            "lastName": "Doe",
            "photoUrl": "..."
          },
          "lastMessage": {
            "message": "Last message content",
            "createdAt": "2025-10-15T10:30:00Z",
            "...": "..."
          },
          "unreadCount": 3
        }
      ]
    }
  }
  ```

##### GET `/unread-count`
- **Description**: Get total unread messages count
- **Authentication**: JWT Required
- **Response**: 200 OK with count

##### POST `/mark-read/:messageId`
- **Description**: Mark a single message as read
- **Authentication**: JWT Required
- **Path Parameters**: `messageId` (Message MongoDB ObjectId)
- **Authorization**: Only receiver can mark as read
- **Response**: 200 OK with updated message

##### POST `/mark-read-conversation/:otherUserId`
- **Description**: Mark all messages in a conversation as read
- **Authentication**: JWT Required
- **Path Parameters**: `otherUserId` (User MongoDB ObjectId)
- **Response**: 200 OK

##### DELETE `/:messageId`
- **Description**: Delete a message (soft delete)
- **Authentication**: JWT Required
- **Path Parameters**: `messageId` (Message MongoDB ObjectId)
- **Authorization**: Only sender can delete
- **Response**: 200 OK

##### GET `/last-message/:otherUserId`
- **Description**: Get last message in conversation with another user
- **Authentication**: JWT Required
- **Path Parameters**: `otherUserId` (User MongoDB ObjectId)
- **Response**: 200 OK with last message or null

---

## Response Format

All responses follow the standardized format from ResponseHelper:

### Success Response (2xx)
```json
{
  "status": 200,
  "statusText": true,
  "message": "Success message",
  "data": { /* response data */ },
  "token": "JWT token (only for auth endpoints)"
}
```

### Error Response (4xx, 5xx)
```json
{
  "status": 400,
  "statusText": false,
  "message": "Error message",
  "data": { /* error details (optional) */ }
}
```

---

## Authentication

### JWT Token Flow

1. **Login/Register** → Receive access token + refresh token (cookie)
2. **Authenticated Requests** → Include `Authorization: Bearer <accessToken>` header
3. **Token Expired** → Use `/auth/refresh` with refresh token
4. **Logout** → Call `/auth/logout` to invalidate refresh token

### Token Storage

- **Access Token**: Store in memory or localStorage (client-side)
- **Refresh Token**: Stored in httpOnly cookie (secure, not accessible via JS)

### Cookie Configuration

```typescript
{
  httpOnly: true,                          // Not accessible via JavaScript
  secure: process.env.NODE_ENV === 'production',  // HTTPS only in production
  sameSite: 'strict',                      // CSRF protection
  maxAge: 7 * 24 * 60 * 60 * 1000         // 7 days
}
```

---

## Authorization Patterns

### Owner-Only Operations
```typescript
// Example: Update project
if (project.userId.toString() !== currentUser._id.toString()) {
  throw new ForbiddenException('You can only update your own projects');
}
```

### Receiver-Only Operations
```typescript
// Example: Respond to connection request
if (connection.toUserId.toString() !== currentUser._id.toString()) {
  throw new BadRequestException('You can only respond to requests sent to you');
}
```

### Sender-Only Operations
```typescript
// Example: Delete message
if (message.senderId.toString() !== currentUser._id.toString()) {
  throw new ForbiddenException('You can only delete your own messages');
}
```

---

## Pagination Pattern

All list endpoints support pagination:

**Query Parameters**:
- `page`: Page number (starts at 1)
- `limit`: Items per page

**Response Format**:
```json
{
  "status": 200,
  "statusText": true,
  "message": "Success",
  "data": {
    "items": [...],           // or "users", "projects", "connections", etc.
    "total": 100,            // Total count of items
    "page": 1,               // Current page
    "totalPages": 10         // Total number of pages
  }
}
```

---

## Testing with cURL

### Register User
```bash
curl -X POST http://localhost:3000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "password": "SecurePass123!"
  }'
```

### Login
```bash
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "SecurePass123!"
  }' \
  -c cookies.txt  # Save cookies
```

### Get Profile (Authenticated)
```bash
curl -X GET http://localhost:3000/api/v1/auth/me \
  -H "Authorization: Bearer <your-access-token>"
```

### Create Project
```bash
curl -X POST http://localhost:3000/api/v1/projects \
  -H "Authorization: Bearer <your-access-token>" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "My Project",
    "description": "A cool project",
    "techStack": ["NestJS", "React"],
    "status": "published",
    "visibility": "public"
  }'
```

---

## Error Handling

### Global Exception Filter

All errors are caught and formatted by `AllExceptionsFilter`:

- **ValidationException** (400) - Invalid DTO input
- **UnauthorizedException** (401) - Invalid/missing token
- **ForbiddenException** (403) - Insufficient permissions
- **NotFoundException** (404) - Resource not found
- **ConflictException** (409) - Duplicate resource
- **InternalServerException** (500) - Server error

### Validation Errors

Example validation error response:
```json
{
  "status": 400,
  "statusText": false,
  "message": "Validation failed",
  "data": {
    "errors": [
      {
        "field": "email",
        "message": "email must be a valid email"
      },
      {
        "field": "password",
        "message": "Password must contain uppercase, lowercase, number and special character"
      }
    ]
  }
}
```

---

## Module Configuration Summary

All modules are properly configured with:

✅ **MongooseModule.forFeature()** - Schema registration
✅ **ResponseHelper** - Added as provider
✅ **Guards** - JWT and Local authentication
✅ **Strategies** - JWT and Local Passport strategies
✅ **Exports** - Services exported for inter-module communication

---

## Next Steps

### Phase 3: WebSocket & Real-time Features
1. ⏳ Implement WebSocket gateway for real-time chat
2. ⏳ Add typing indicators
3. ⏳ Add online/offline status
4. ⏳ Real-time notifications

### Phase 4: Integrations
5. ⏳ Integrate Clerk OAuth
6. ⏳ Add Redis caching
7. ⏳ Add S3 file upload
8. ⏳ Add Firebase push notifications

### Phase 5: Testing & Deployment
9. ⏳ Write unit tests
10. ⏳ Write e2e tests
11. ⏳ Deploy to staging
12. ⏳ Deploy to production

---

**Status**: Phase 2 Controllers - COMPLETE ✅  
**Build Status**: ✅ SUCCESS (0 errors)  
**Next Phase**: WebSocket Gateway Implementation
