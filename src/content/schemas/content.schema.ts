import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type ContentDocument = HydratedDocument<Content>;

@Schema({ timestamps: true })
export class Content {
  @Prop({ required: true })
  businessName: string;

  @Prop({ default: '' })
  industry: string;

  @Prop({ default: '' })
  location: string;

  @Prop({ default: 'professional' })
  tone: string;

  @Prop({ required: true })
  about: string;

  @Prop({ required: true })
  services: string;

  @Prop({ required: true })
  mission: string;

  @Prop({ required: true })
  faqs: string;

  @Prop({ required: true })
  socialCaptions: string;
}

export const ContentSchema = SchemaFactory.createForClass(Content);
