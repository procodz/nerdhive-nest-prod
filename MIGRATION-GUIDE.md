# Migration Guide: Express to NestJS

This guide helps you migrate features from the old Express backend to the new NestJS backend.

## 📋 Migration Checklist

### Phase 2: Core Features Migration

#### 1. User Model & Schema ⏳

**Old (Express + Mongoose)**
```javascript
// NERDHIVE-backend/src/models/user.js
const userSchema = new mongoose.Schema({
    firstName: String,
    lastName: String,
    gender: String,
    emailId: String,
    password: String,
    age: Number,
    skills: [String],
    // ...
});
```

**New (NestJS + Mongoose)**
```typescript
// nerdhive-nestjs/src/modules/users/schemas/user.schema.ts
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class User extends Document {
  @Prop({ required: true, trim: true, minlength: 2, maxlength: 50 })
  firstName: string;

  @Prop({ required: true, trim: true, minlength: 2, maxlength: 50 })
  lastName: string;

  @Prop({ enum: ['male', 'female', 'other'] })
  gender: string;

  @Prop({ required: true, unique: true, lowercase: true })
  email: string;

  @Prop({ required: true })
  password: string;

  @Prop({ type: [String], default: [] })
  skills: string[];
}

export const UserSchema = SchemaFactory.createForClass(User);
```

#### 2. Authentication Routes ⏳

**Old (Express)**
```javascript
// NERDHIVE-backend/src/routes/auth.js
router.post("/signup", async (req, res) => {
    // Signup logic
});

router.post("/login", async (req, res) => {
    // Login logic
});
```

**New (NestJS)**
```typescript
// nerdhive-nestjs/src/modules/auth/auth.controller.ts
@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('signup')
  async signup(@Body() signupDto: SignupDto) {
    return this.authService.signup(signupDto);
  }

  @Post('login')
  async login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }
}
```

#### 3. Middleware to Guards ⏳

**Old (Express Middleware)**
```javascript
// NERDHIVE-backend/src/middleweres/auth.js
const userAuth = async (req, res, next) => {
    const { token } = req.cookies;
    // Auth logic
    next();
};
```

**New (NestJS Guard)**
```typescript
// nerdhive-nestjs/src/common/guards/jwt-auth.guard.ts
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  canActivate(context: ExecutionContext) {
    return super.canActivate(context);
  }
}

// Usage in controller
@UseGuards(JwtAuthGuard)
@Get('profile')
getProfile(@Request() req) {
  return req.user;
}
```

#### 4. Response Helper to Interceptor ⏳

**Old (Express Helper)**
```javascript
// NERDHIVE-backend/src/helper/response-helper.js
const successResponse = (res, data, message) => {
    return res.status(200).json({ success: true, data, message });
};
```

**New (NestJS - Already Implemented!)**
```typescript
// Already handled by TransformInterceptor
// All responses automatically formatted
```

#### 5. Socket.io Integration ⏳

**Old (Express)**
```javascript
// NERDHIVE-backend/src/utils/socket.js
const initilaizeSocket = (server) => {
    const io = socketIo(server, { /* config */ });
    // Socket logic
};
```

**New (NestJS)**
```typescript
// nerdhive-nestjs/src/modules/chat/chat.gateway.ts
@WebSocketGateway({ cors: true })
export class ChatGateway {
  @WebSocketServer()
  server: Server;

  @SubscribeMessage('message')
  handleMessage(client: Socket, payload: any) {
    return this.chatService.handleMessage(payload);
  }
}
```

## 🔄 Feature Mapping

### Routes Mapping

| Old Express Route | New NestJS Route | Status |
|-------------------|------------------|---------|
| POST /signup | POST /api/v1/auth/signup | ⏳ Todo |
| POST /login | POST /api/v1/auth/login | ⏳ Todo |
| POST /logout | POST /api/v1/auth/logout | ⏳ Todo |
| GET /profile/view | GET /api/v1/users/profile | ⏳ Todo |
| PATCH /profile/edit | PATCH /api/v1/users/profile | ⏳ Todo |
| GET /user/feed | GET /api/v1/users/feed | ⏳ Todo |
| POST /request/send/:status/:toUserId | POST /api/v1/connections/request/:userId | ⏳ Todo |
| POST /request/review/:status/:requestId | PATCH /api/v1/connections/requests/:id/:action | ⏳ Todo |
| GET /user/requests | GET /api/v1/connections/requests | ⏳ Todo |
| GET /user/connections | GET /api/v1/connections | ⏳ Todo |
| POST /project/create | POST /api/v1/projects | ⏳ Todo |
| GET /project/:id | GET /api/v1/projects/:id | ⏳ Todo |
| GET /messages/:userId | GET /api/v1/chat/conversations/:userId | ⏳ Todo |

### Models Mapping

| Old Model | New Schema | Status |
|-----------|------------|---------|
| user.js | user.schema.ts | ⏳ Todo |
| projectsModel.js | project.schema.ts | ⏳ Todo |
| connectionRequest.js | connection.schema.ts | ⏳ Todo |
| chatModel.js | message.schema.ts | ⏳ Todo |

## 🛠️ Migration Steps

### Step 1: Create Module Structure

```bash
# Generate modules using NestJS CLI
nest g module modules/auth
nest g module modules/users
nest g module modules/projects
nest g module modules/connections
nest g module modules/chat

# Generate controllers
nest g controller modules/auth
nest g controller modules/users
nest g controller modules/projects
nest g controller modules/connections

# Generate services
nest g service modules/auth
nest g service modules/users
nest g service modules/projects
nest g service modules/connections
nest g service modules/chat
```

### Step 2: Migrate Schemas

1. Copy field definitions from old models
2. Add TypeScript types
3. Use NestJS decorators (@Prop, @Schema)
4. Add validation decorators
5. Create indexes

### Step 3: Migrate Business Logic

1. Extract logic from route handlers
2. Move to service methods
3. Add proper typing
4. Implement error handling
5. Add validation

### Step 4: Create DTOs

1. Identify request payloads
2. Create DTO classes
3. Add validation decorators
4. Create response DTOs

### Step 5: Implement Controllers

1. Map routes to controller methods
2. Add authentication guards
3. Use DTOs for validation
4. Handle responses

### Step 6: Add Guards & Strategies

1. Implement JWT strategy
2. Create auth guards
3. Add role-based guards
4. Implement refresh token logic

### Step 7: Migrate WebSocket

1. Create gateway
2. Add authentication
3. Implement message handlers
4. Add room management

### Step 8: Testing

1. Write unit tests for services
2. Write integration tests for controllers
3. Write E2E tests for flows
4. Test with frontend

## 📝 Code Examples

### Example 1: User Service Migration

**Old**
```javascript
// Express route handler
router.post("/signup", async (req, res) => {
    const { firstName, lastName, emailId, password } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new User({ firstName, lastName, emailId, password: hashedPassword });
    await user.save();
    res.json({ success: true, data: user });
});
```

**New**
```typescript
// users.service.ts
@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private userModel: Model<User>) {}

  async create(createUserDto: CreateUserDto): Promise<User> {
    const hashedPassword = await bcrypt.hash(createUserDto.password, 10);
    const user = new this.userModel({
      ...createUserDto,
      password: hashedPassword,
    });
    return user.save();
  }
}

// auth.controller.ts
@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('signup')
  async signup(@Body() signupDto: SignupDto) {
    return this.authService.signup(signupDto);
  }
}
```

### Example 2: Auth Guard Migration

**Old**
```javascript
const userAuth = async (req, res, next) => {
    const { token } = req.cookies;
    if (!token) {
        return res.status(401).send("Unauthorized");
    }
    const decoded = jwt.verify(token, "SECRET");
    const user = await User.findById(decoded._id);
    req.user = user;
    next();
};
```

**New**
```typescript
// jwt.strategy.ts
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private configService: ConfigService,
    @InjectModel(User.name) private userModel: Model<User>,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        (req) => req?.cookies?.token,
      ]),
      secretOrKey: configService.get('jwt.secret'),
    });
  }

  async validate(payload: JwtPayload) {
    const user = await this.userModel.findById(payload.sub);
    if (!user) {
      throw new UnauthorizedException();
    }
    return user;
  }
}

// Usage
@UseGuards(JwtAuthGuard)
@Get('profile')
getProfile(@Request() req) {
  return req.user;
}
```

## 🎯 Priority Order

### High Priority (Week 1-4)
1. ✅ User Schema
2. ✅ Auth Module (JWT + Local)
3. ✅ User CRUD
4. ⏳ Profile Management

### Medium Priority (Week 5-8)
5. ⏳ Project Schema
6. ⏳ Project CRUD
7. ⏳ Connection Schema
8. ⏳ Connection System

### Low Priority (Week 9-12)
9. ⏳ Chat Schema
10. ⏳ WebSocket Gateway
11. ⏳ Message System
12. ⏳ Notifications

## 🔍 Testing Strategy

### Unit Tests
- Test each service method independently
- Mock database calls
- Test edge cases

### Integration Tests
- Test controller + service integration
- Use test database
- Test authentication flow

### E2E Tests
- Test complete user flows
- Test API endpoints
- Test WebSocket events

## 📚 Resources

- [NestJS Documentation](https://docs.nestjs.com)
- [Mongoose NestJS](https://docs.nestjs.com/techniques/mongodb)
- [Passport NestJS](https://docs.nestjs.com/security/authentication)
- [WebSockets NestJS](https://docs.nestjs.com/websockets/gateways)

## 🚨 Common Pitfalls

1. **Don't forget dependency injection**: Always inject services in constructors
2. **Use proper decorators**: @Injectable(), @Controller(), @Module()
3. **DTO validation**: Always create and use DTOs
4. **Async/Await**: Use proper async handling
5. **Error handling**: Let NestJS handle errors with exceptions
6. **Type safety**: Don't use `any` type
7. **Guards vs Middleware**: Use guards for authentication
8. **Interceptors vs Middleware**: Use interceptors for transformation

## 💡 Best Practices

1. **One responsibility per service**: Keep services focused
2. **Use DTOs**: For all request/response payloads
3. **Validation**: Use class-validator decorators
4. **Error handling**: Use built-in exceptions
5. **Logging**: Use Logger service
6. **Testing**: Write tests as you go
7. **Documentation**: Use Swagger decorators
8. **Type safety**: Define interfaces and types

---

**Remember**: Take it step by step. Don't rush. Test each feature before moving to the next!

Good luck with the migration! 🚀
