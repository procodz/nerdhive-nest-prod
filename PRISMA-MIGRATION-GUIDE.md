# MongoDB to Prisma Migration Guide

## ✅ Completed Setup

### 1. Infrastructure Setup
- ✅ Installed Prisma Client and Prisma CLI
- ✅ Initialized Prisma with PostgreSQL
- ✅ Created Prisma schema with all models (User, Project, Connection, Message)
- ✅ Updated environment variables to use PostgreSQL
- ✅ Created PrismaService and PrismaModule
- ✅ Replaced MongoDB connection with Prisma
- ✅ Ran initial database migration
- ✅ Removed MongoDB dependencies

### 2. Database Schema Created
All tables have been created in PostgreSQL:
- ✅ `users` - User management
- ✅ `projects` - Project management
- ✅ `connections` - User connections
- ✅ `messages` - Chat messages

### 3. Core Services Updated
- ✅ DatabaseModule - Now uses PrismaModule
- ✅ HealthService - Updated to check PostgreSQL connection

## 📋 Next Steps: Module-by-Module Migration

### Module Migration Order (Recommended)

1. **Users Module** (Foundation - other modules depend on it)
   - Files to update:
     - `src/modules/users/users.service.ts`
     - `src/modules/users/users.module.ts`
     - `src/modules/users/dto/` (DTOs might need updates)

2. **Auth Module** (Depends on Users)
   - Files to update:
     - `src/modules/auth/auth.service.ts`
     - `src/modules/auth/auth.module.ts`
     - `src/modules/auth/strategies/jwt.strategy.ts`
     - `src/modules/auth/strategies/local.strategy.ts`

3. **Projects Module**
   - Files to update:
     - `src/modules/projects/projects.service.ts`
     - `src/modules/projects/projects.module.ts`

4. **Connections Module**
   - Files to update:
     - `src/modules/connections/connections.service.ts`
     - `src/modules/connections/connections.module.ts`

5. **Chat Module**
   - Files to update:
     - `src/modules/chat/chat.service.ts`
     - `src/modules/chat/chat.module.ts`

## 🔄 Migration Pattern for Each Module

For each service file, you'll need to:

### 1. Remove MongoDB Imports
```typescript
// REMOVE:
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from './schemas/user.schema';
```

### 2. Add Prisma Imports
```typescript
// ADD:
import { PrismaService } from '../../prisma/prisma.service';
```

### 3. Update Constructor
```typescript
// BEFORE (MongoDB):
constructor(
  @InjectModel(User.name) private userModel: Model<UserDocument>
) {}

// AFTER (Prisma):
constructor(private prisma: PrismaService) {}
```

### 4. Update Module Imports
```typescript
// BEFORE (MongoDB):
@Module({
  imports: [
    MongooseModule.forFeature([{ name: User.name, schema: UserSchema }])
  ],
  // ...
})

// AFTER (Prisma):
@Module({
  imports: [PrismaModule], // Or just remove if PrismaModule is global
  // ...
})
```

### 5. Update Query Methods

#### Create Operations
```typescript
// BEFORE:
const user = new this.userModel(createUserDto);
return user.save();

// AFTER:
return this.prisma.user.create({
  data: createUserDto,
});
```

#### Find Operations
```typescript
// BEFORE:
return this.userModel.find().exec();
return this.userModel.findById(id).exec();
return this.userModel.findOne({ email }).exec();

// AFTER:
return this.prisma.user.findMany();
return this.prisma.user.findUnique({ where: { id } });
return this.prisma.user.findUnique({ where: { email } });
```

#### Update Operations
```typescript
// BEFORE:
return this.userModel.findByIdAndUpdate(id, updateDto, { new: true }).exec();

// AFTER:
return this.prisma.user.update({
  where: { id },
  data: updateDto,
});
```

#### Delete Operations
```typescript
// BEFORE:
return this.userModel.findByIdAndDelete(id).exec();

// AFTER:
return this.prisma.user.delete({
  where: { id },
});
```

#### Populate/Relations
```typescript
// BEFORE:
return this.userModel.findById(id).populate('projects').exec();

// AFTER:
return this.prisma.user.findUnique({
  where: { id },
  include: { projects: true },
});
```

#### Search/Filter
```typescript
// BEFORE:
return this.userModel.find({ skills: { $in: ['JavaScript'] } }).exec();

// AFTER:
return this.prisma.user.findMany({
  where: {
    skills: {
      hasSome: ['JavaScript'],
    },
  },
});
```

## 🗑️ Files to Delete (After Migration)

After all services are migrated, delete these schema files:
- `src/modules/users/schemas/user.schema.ts`
- `src/modules/projects/schemas/project.schema.ts`
- `src/modules/connections/schemas/connection.schema.ts`
- `src/modules/chat/schemas/message.schema.ts`

## 🧪 Testing Each Module

After migrating each module:
1. Run `npm run build` to check for TypeScript errors
2. Test the API endpoints with Postman/Thunder Client
3. Verify database operations work correctly

## 📝 Key Differences to Remember

### IDs
- MongoDB: Uses ObjectId (24-character hex string)
- Prisma/PostgreSQL: Uses UUID (we configured `@default(uuid())`)
- Update any ID validation in DTOs if needed

### Timestamps
- MongoDB: Uses `timestamps: true` in schema
- Prisma: Uses `createdAt DateTime @default(now())` and `updatedAt DateTime @updatedAt`

### Enums
- MongoDB: String enums in schema
- Prisma: Native enum support in PostgreSQL

### Arrays
- MongoDB: Native array support
- Prisma: PostgreSQL array type (String[], Int[], etc.)

## 🎯 Current Status

**Ready to migrate:** Choose which module to start with (recommended: Users Module)

**Database:** ✅ PostgreSQL connected and migrated
**Prisma Service:** ✅ Ready to use
**Next:** Migrate individual service files one at a time
