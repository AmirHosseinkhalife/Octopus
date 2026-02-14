import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type CrawlJobDocument = CrawlJob & Document;

interface ErrorLog {
  page: string;
  error: string;
  timestamp: string;
}

interface CrawlOptions {
  delay?: {
    min: number;
    max: number;
  };
  retry?: {
    maxAttempts: number;
    backoff: 'linear' | 'exponential';
    baseDelay?: number;
  };
  concurrency?: number;
  timeout?: number;
  userAgent?: string | 'random' | 'custom';
  customUserAgent?: string;
  proxy?: {
    type: 'http' | 'https' | 'socks4' | 'socks5';
    host: string;
    port: number;
    username?: string;
    password?: string;
  };
  proxyRotation?: boolean;
  proxyList?: Array<{
    type: 'http' | 'https' | 'socks4' | 'socks5';
    host: string;
    port: number;
    username?: string;
    password?: string;
  }>;
  headers?: Record<string, string>;
  cookies?: Array<{
    name: string;
    value: string;
    domain?: string;
    path?: string;
  }>;
  screenshot?: boolean;
  screenshotFormat?: 'png' | 'jpeg';
  maxPages?: number;
  stopOnError?: boolean;
  errorThreshold?: number;
}

@Schema({ timestamps: true })
export class CrawlJob {
  _id!: Types.ObjectId;

  @Prop({ required: true, type: Types.ObjectId, ref: 'Project' })
  projectId!: Types.ObjectId;

  @Prop({ required: true, type: Types.ObjectId, ref: 'User' })
  userId!: Types.ObjectId;

  @Prop({ default: 'pending', enum: ['pending', 'processing', 'completed', 'failed', 'cancelled'] })
  status!: 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled';

  @Prop()
  startedAt?: Date;

  @Prop()
  completedAt?: Date;

  @Prop({ default: 0 })
  totalPages!: number;

  @Prop({ default: 0 })
  crawledPages!: number;

  @Prop({ type: [Object], default: [] })
  errorLog!: ErrorLog[];

  @Prop({ type: Object })
  options?: CrawlOptions;

  createdAt!: Date;
  updatedAt!: Date;
}

export const CrawlJobSchema = SchemaFactory.createForClass(CrawlJob);
CrawlJobSchema.index({ projectId: 1 });
CrawlJobSchema.index({ userId: 1 });
CrawlJobSchema.index({ status: 1 });
CrawlJobSchema.index({ createdAt: -1 });

