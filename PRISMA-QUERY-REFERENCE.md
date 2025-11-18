# Prisma Quick Reference for NerdHive

## Common Query Patterns

### User Queries

```typescript
// Find all users
await this.prisma.user.findMany();

// Find user by ID
await this.prisma.user.findUnique({ where: { id: userId } });

// Find user by email
await this.prisma.user.findUnique({ where: { email: userEmail } });

// Find user by email with password (for auth)
await this.prisma.user.findUnique({ 
  where: { email },
  select: {
    id: true,
    email: true,
    password: true,
    firstName: true,
    lastName: true,
    role: true,
  }
});

// Create user
await this.prisma.user.create({
  data: {
    firstName: dto.firstName,
    lastName: dto.lastName,
    email: dto.email,
    password: hashedPassword,
  },
});

// Update user
await this.prisma.user.update({
  where: { id: userId },
  data: updateDto,
});

// Delete user
await this.prisma.user.delete({ where: { id: userId } });

// Find users with specific skills
await this.prisma.user.findMany({
  where: {
    skills: {
      hasSome: ['JavaScript', 'TypeScript'],
    },
  },
});

// Find active users by location
await this.prisma.user.findMany({
  where: {
    isActive: true,
    location: 'New York',
  },
});

// Get user with their projects
await this.prisma.user.findUnique({
  where: { id: userId },
  include: {
    projects: true,
  },
});
```

### Project Queries

```typescript
// Find all projects
await this.prisma.project.findMany();

// Find project by ID with user
await this.prisma.project.findUnique({
  where: { id: projectId },
  include: {
    user: true,
    collaborators: true,
  },
});

// Find user's projects
await this.prisma.project.findMany({
  where: { userId },
  orderBy: { createdAt: 'desc' },
});

// Create project
await this.prisma.project.create({
  data: {
    userId,
    title: dto.title,
    description: dto.description,
    techStack: dto.techStack,
    status: 'active',
  },
});

// Update project
await this.prisma.project.update({
  where: { id: projectId },
  data: updateDto,
});

// Delete project
await this.prisma.project.delete({ where: { id: projectId } });

// Search projects by tech stack
await this.prisma.project.findMany({
  where: {
    techStack: {
      hasSome: ['React', 'Node.js'],
    },
    visibility: 'public',
  },
});

// Find featured projects
await this.prisma.project.findMany({
  where: {
    isFeatured: true,
    visibility: 'public',
  },
  orderBy: [
    { isFeatured: 'desc' },
    { createdAt: 'desc' },
  ],
  take: 10,
});

// Add collaborator to project
await this.prisma.project.update({
  where: { id: projectId },
  data: {
    collaborators: {
      connect: { id: userId },
    },
  },
});

// Remove collaborator from project
await this.prisma.project.update({
  where: { id: projectId },
  data: {
    collaborators: {
      disconnect: { id: userId },
    },
  },
});
```

### Connection Queries

```typescript
// Find all connections
await this.prisma.connection.findMany();

// Find connection by ID
await this.prisma.connection.findUnique({ 
  where: { id: connectionId },
  include: {
    fromUser: true,
    toUser: true,
  },
});

// Create connection request
await this.prisma.connection.create({
  data: {
    fromUserId,
    toUserId,
    status: 'pending',
    message: dto.message,
  },
});

// Update connection status
await this.prisma.connection.update({
  where: { id: connectionId },
  data: {
    status: 'accepted',
    respondedAt: new Date(),
  },
});

// Find pending connections for user
await this.prisma.connection.findMany({
  where: {
    toUserId: userId,
    status: 'pending',
  },
  include: {
    fromUser: {
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        photoUrl: true,
      },
    },
  },
});

// Find accepted connections
await this.prisma.connection.findMany({
  where: {
    OR: [
      { fromUserId: userId },
      { toUserId: userId },
    ],
    status: 'accepted',
  },
  include: {
    fromUser: true,
    toUser: true,
  },
});

// Check if connection exists
await this.prisma.connection.findFirst({
  where: {
    OR: [
      { fromUserId: user1Id, toUserId: user2Id },
      { fromUserId: user2Id, toUserId: user1Id },
    ],
  },
});

// Delete connection
await this.prisma.connection.delete({ where: { id: connectionId } });
```

### Message Queries

```typescript
// Find all messages
await this.prisma.message.findMany();

// Find message by ID
await this.prisma.message.findUnique({ where: { id: messageId } });

// Create message
await this.prisma.message.create({
  data: {
    senderId,
    receiverId,
    message: dto.message,
  },
});

// Find conversation between two users
await this.prisma.message.findMany({
  where: {
    OR: [
      { senderId: user1Id, receiverId: user2Id },
      { senderId: user2Id, receiverId: user1Id },
    ],
    isDeleted: false,
  },
  orderBy: { createdAt: 'asc' },
  include: {
    sender: {
      select: {
        id: true,
        firstName: true,
        lastName: true,
        photoUrl: true,
      },
    },
    receiver: {
      select: {
        id: true,
        firstName: true,
        lastName: true,
        photoUrl: true,
      },
    },
  },
});

// Mark message as read
await this.prisma.message.update({
  where: { id: messageId },
  data: {
    isRead: true,
    readAt: new Date(),
  },
});

// Get unread messages count
await this.prisma.message.count({
  where: {
    receiverId: userId,
    isRead: false,
    isDeleted: false,
  },
});

// Get unread messages
await this.prisma.message.findMany({
  where: {
    receiverId: userId,
    isRead: false,
    isDeleted: false,
  },
  orderBy: { createdAt: 'desc' },
});

// Soft delete message
await this.prisma.message.update({
  where: { id: messageId },
  data: { isDeleted: true },
});

// Get chat list (unique conversations)
const messages = await this.prisma.message.findMany({
  where: {
    OR: [
      { senderId: userId },
      { receiverId: userId },
    ],
    isDeleted: false,
  },
  distinct: ['senderId', 'receiverId'],
  orderBy: { createdAt: 'desc' },
  include: {
    sender: true,
    receiver: true,
  },
});
```

## Advanced Queries

### Pagination
```typescript
const page = 1;
const pageSize = 10;

await this.prisma.user.findMany({
  skip: (page - 1) * pageSize,
  take: pageSize,
  orderBy: { createdAt: 'desc' },
});
```

### Count
```typescript
const totalUsers = await this.prisma.user.count();
const activeUsers = await this.prisma.user.count({ 
  where: { isActive: true } 
});
```

### Aggregations
```typescript
// Count projects per user
const stats = await this.prisma.user.findMany({
  include: {
    _count: {
      select: { projects: true },
    },
  },
});
```

### Transactions
```typescript
await this.prisma.$transaction([
  this.prisma.user.update({ where: { id }, data: { ... } }),
  this.prisma.project.create({ data: { ... } }),
]);
```

### OR Queries
```typescript
await this.prisma.user.findMany({
  where: {
    OR: [
      { firstName: { contains: searchTerm } },
      { lastName: { contains: searchTerm } },
      { email: { contains: searchTerm } },
    ],
  },
});
```

### AND Queries
```typescript
await this.prisma.project.findMany({
  where: {
    AND: [
      { visibility: 'public' },
      { status: 'active' },
      { isOpenForCollaboration: true },
    ],
  },
});
```

### NOT Queries
```typescript
await this.prisma.user.findMany({
  where: {
    NOT: {
      role: 'admin',
    },
  },
});
```

## Error Handling

```typescript
import { Prisma } from '@prisma/client';

try {
  await this.prisma.user.create({ data: dto });
} catch (error) {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    // P2002: Unique constraint violation
    if (error.code === 'P2002') {
      throw new ConflictException('User with this email already exists');
    }
    // P2025: Record not found
    if (error.code === 'P2025') {
      throw new NotFoundException('User not found');
    }
  }
  throw error;
}
```

## Common Prisma Error Codes

- `P2002`: Unique constraint failed
- `P2025`: Record to update/delete not found
- `P2003`: Foreign key constraint failed
- `P2001`: Record searched for does not exist
- `P2014`: Required relation violation
