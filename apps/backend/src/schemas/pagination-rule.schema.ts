import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type PaginationRuleDocument = PaginationRule & Document;

@Schema({ timestamps: true })
export class PaginationRule {
  _id!: Types.ObjectId;

  @Prop({ required: true, type: Types.ObjectId, ref: 'Project' })
  projectId!: Types.ObjectId;

  @Prop({ required: true, enum: ['next-button', 'page-number', 'infinite-scroll'] })
  type!: 'next-button' | 'page-number' | 'infinite-scroll';

  @Prop({ required: true })
  selector!: string;

  @Prop()
  maxPages?: number;

  @Prop({ default: 1 })
  currentPage!: number;

  @Prop()
  pageParameter?: string;

  @Prop({ default: 1000 })
  delayMs!: number;

  @Prop()
  waitSelector?: string;

  @Prop({ default: 2000 })
  scrollDelayMs!: number;

  createdAt!: Date;
  updatedAt!: Date;
}

export const PaginationRuleSchema = SchemaFactory.createForClass(PaginationRule);
PaginationRuleSchema.index({ projectId: 1 }, { unique: true });

