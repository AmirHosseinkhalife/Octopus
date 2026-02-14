import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type CrawlResultDocument = CrawlResult & Document;

@Schema({ timestamps: true })
export class CrawlResult {
  _id!: Types.ObjectId;

  @Prop({ required: true, type: Types.ObjectId, ref: 'CrawlJob' })
  jobId!: Types.ObjectId;

  @Prop({ required: true, maxlength: 2048 })
  pageUrl!: string;

  @Prop({ required: true, type: Object })
  data!: Record<string, any>;

  @Prop({ default: Date.now })
  crawledAt!: Date;

  @Prop()
  pageIndex?: number;

  @Prop({ maxlength: 2048 })
  screenshotUrl?: string;

  @Prop()
  errorMessage?: string;

  createdAt!: Date;
}

export const CrawlResultSchema = SchemaFactory.createForClass(CrawlResult);
CrawlResultSchema.index({ jobId: 1 });
CrawlResultSchema.index({ pageUrl: 1 });
CrawlResultSchema.index({ crawledAt: -1 });
CrawlResultSchema.index({ jobId: 1, pageIndex: 1 });

