import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { UserGender, UserRole } from '../../../common/enums';

export type UserDocument = User & Document;

@Schema({ timestamps: true })
export class User extends Document {
  @Prop({
    required: true,
    trim: true,
    lowercase: true,
    minlength: 2,
    maxlength: 50,
  })
  firstName: string;

  @Prop({
    required: true,
    trim: true,
    lowercase: true,
    minlength: 2,
    maxlength: 50,
  })
  lastName: string;

  @Prop({ required: true, unique: true, lowercase: true, trim: true })
  email: string;

  @Prop({ required: true, select: false })
  password: string;

  @Prop({ enum: UserGender })
  gender?: UserGender;

  @Prop({ type: Number, min: 18, max: 120 })
  age?: number;

  @Prop({ type: String, maxlength: 500 })
  bio?: string;

  @Prop({ type: [String], default: [] })
  skills: string[];

  @Prop({ type: String })
  photoUrl?: string;

  @Prop({ type: String })
  githubUrl?: string;

  @Prop({ type: String })
  linkedinUrl?: string;

  @Prop({ type: String })
  portfolioUrl?: string;

  @Prop({ type: String })
  location?: string;

  @Prop({ type: String, enum: UserRole, default: UserRole.USER })
  role: UserRole;

  @Prop({ type: Boolean, default: true })
  isActive: boolean;

  @Prop({ type: String })
  refreshToken?: string;

  @Prop({ type: String })
  clerkId?: string;

  @Prop({ type: Date })
  lastLogin?: Date;

  // Virtual for full name
  get fullName(): string {
    return `${this.firstName} ${this.lastName}`;
  }

  // Method to check if user can collaborate
  canCollaborate(): boolean {
    return this.isActive && this.skills.length > 0;
  }
}

export const UserSchema = SchemaFactory.createForClass(User);

// Indexes for performance
UserSchema.index({ email: 1 });
UserSchema.index({ skills: 1 });
UserSchema.index({ location: 1 });
UserSchema.index({ createdAt: -1 });

// Virtual populate for user's projects
UserSchema.virtual('projects', {
  ref: 'Project',
  localField: '_id',
  foreignField: 'userId',
});

// Virtual populate for user's connections
UserSchema.virtual('connections', {
  ref: 'Connection',
  localField: '_id',
  foreignField: 'userId1',
});
