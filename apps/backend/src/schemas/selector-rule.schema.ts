import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type SelectorRuleDocument = SelectorRule & Document;

interface ValidationRule {
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  pattern?: string;
}

@Schema({ timestamps: true })
export class SelectorRule {
  _id!: Types.ObjectId;

  @Prop({ required: true, type: Types.ObjectId, ref: 'Project' })
  projectId!: Types.ObjectId;

  @Prop({ required: true })
  fieldName!: string;

  @Prop({ required: true })
  selector!: string;

  @Prop({ default: 'css', enum: ['css', 'xpath'] })
  selectorType!: 'css' | 'xpath';

  @Prop({ default: false })
  isRepeating!: boolean;

  @Prop({ default: false })
  isDetailPage!: boolean;

  @Prop()
  parentSelector?: string;

  @Prop({ default: 'text', enum: ['text', 'image', 'link', 'attribute'] })
  dataType!: 'text' | 'image' | 'link' | 'attribute';

  @Prop()
  attributeName?: string;

  @Prop({ default: 'text', enum: ['text', 'html', 'outerHTML', 'innerHTML'] })
  extractionMethod!: 'text' | 'html' | 'outerHTML' | 'innerHTML';

  @Prop({ default: 0 })
  orderIndex!: number;

  @Prop({ type: Object })
  validation?: ValidationRule;

  createdAt!: Date;
  updatedAt!: Date;
}

export const SelectorRuleSchema = SchemaFactory.createForClass(SelectorRule);
SelectorRuleSchema.index({ projectId: 1, orderIndex: 1 });

