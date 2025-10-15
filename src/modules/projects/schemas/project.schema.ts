import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';
import { ProjectStatus, ProjectVisibility } from '../../../common/enums';

export type ProjectDocument = Project & Document;

@Schema({ timestamps: true })
export class Project extends Document {
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true })
  userId: MongooseSchema.Types.ObjectId;

  @Prop({ required: true, trim: true, minlength: 3, maxlength: 100 })
  title: string;

  @Prop({ required: true, maxlength: 2000 })
  description: string;

  @Prop({ type: [String], default: [] })
  techStack: string[];

  @Prop({ type: String })
  githubUrl?: string;

  @Prop({ type: String })
  liveUrl?: string;

  @Prop({ type: String })
  thumbnailUrl?: string;

  @Prop({ type: String, enum: ProjectStatus, default: ProjectStatus.ACTIVE })
  status: ProjectStatus;

  @Prop({
    type: String,
    enum: ProjectVisibility,
    default: ProjectVisibility.PUBLIC,
  })
  visibility: ProjectVisibility;

  @Prop({ type: [MongooseSchema.Types.ObjectId], ref: 'User', default: [] })
  collaborators: MongooseSchema.Types.ObjectId[];

  @Prop({ type: [String], default: [] })
  tags: string[];

  @Prop({ type: Number, default: 0 })
  viewCount: number;

  @Prop({ type: Number, default: 0 })
  likeCount: number;

  @Prop({ type: Boolean, default: false })
  isFeatured: boolean;

  @Prop({ type: Boolean, default: true })
  isOpenForCollaboration: boolean;
}

export const ProjectSchema = SchemaFactory.createForClass(Project);

// Indexes for search and filtering
ProjectSchema.index({ userId: 1, createdAt: -1 });
ProjectSchema.index({ techStack: 1 });
ProjectSchema.index({ tags: 1 });
ProjectSchema.index({ status: 1, visibility: 1 });
ProjectSchema.index({ isFeatured: -1, createdAt: -1 });
ProjectSchema.index({ title: 'text', description: 'text' });
