import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type UserSessionDocument = UserSession & Document;

@Schema({ timestamps: true })
export class UserSession {
  _id!: Types.ObjectId;

  @Prop({ required: true, type: Types.ObjectId, ref: 'User' })
  userId!: Types.ObjectId;

  @Prop({ required: true, unique: true, maxlength: 512 })
  token!: string;

  @Prop({ required: true })
  expiresAt!: Date;

  @Prop({ default: Date.now })
  lastUsedAt!: Date;

  createdAt!: Date;
}

export const UserSessionSchema = SchemaFactory.createForClass(UserSession);
UserSessionSchema.index({ userId: 1 });
UserSessionSchema.index({ token: 1 });
UserSessionSchema.index({ expiresAt: 1 });

