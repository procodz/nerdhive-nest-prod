import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';
import { ConnectionStatus } from '../../../common/enums';

export type ConnectionDocument = Connection & Document;

@Schema({ timestamps: true })
export class Connection extends Document {
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true })
  fromUserId: MongooseSchema.Types.ObjectId;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true })
  toUserId: MongooseSchema.Types.ObjectId;

  @Prop({
    type: String,
    enum: ConnectionStatus,
    default: ConnectionStatus.PENDING,
  })
  status: ConnectionStatus;

  @Prop({ type: String, maxlength: 500 })
  message?: string;

  @Prop({ type: Date })
  respondedAt?: Date;
}

export const ConnectionSchema = SchemaFactory.createForClass(Connection);

// Indexes for queries
ConnectionSchema.index({ fromUserId: 1, toUserId: 1 }, { unique: true });
ConnectionSchema.index({ toUserId: 1, status: 1 });
ConnectionSchema.index({ fromUserId: 1, status: 1 });
ConnectionSchema.index({ createdAt: -1 });

// Ensure no self-connections
// Pre-save hook to prevent self-connections
ConnectionSchema.pre('save', function (next) {
  if (this.fromUserId.toString() === this.toUserId.toString()) {
    throw new Error('Cannot send connection request to yourself');
  }
  next();
});
