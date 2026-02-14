import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type DetailRuleDocument = DetailRule & Document;

interface DetailField {
  fieldName: string;
  selector: string;
  dataType?: 'text' | 'image' | 'link' | 'attribute';
  attributeName?: string;
  isRequired?: boolean;
  extractionMethod?: 'text' | 'html' | 'outerHTML' | 'innerHTML';
}

interface WaitCondition {
  type: 'selector' | 'network-idle' | 'timeout' | 'xpath';
  selector?: string;
  timeout?: number;
  networkIdleTime?: number;
}

@Schema({ timestamps: true })
export class DetailRule {
  _id!: Types.ObjectId;

  @Prop({ required: true, type: Types.ObjectId, ref: 'Project' })
  projectId!: Types.ObjectId;

  @Prop({ required: true })
  linkSelector!: string;

  @Prop({ required: true, type: [Object] })
  fields!: DetailField[];

  @Prop({ default: 'merge', enum: ['merge', 'replace', 'append'] })
  mergeStrategy!: 'merge' | 'replace' | 'append';

  @Prop({ type: [Object] })
  waitConditions?: WaitCondition[];

  @Prop({ default: 1 })
  concurrency!: number;

  createdAt!: Date;
  updatedAt!: Date;
}

export const DetailRuleSchema = SchemaFactory.createForClass(DetailRule);
DetailRuleSchema.index({ projectId: 1 }, { unique: true });

