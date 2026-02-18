import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type WebsiteDocument = HydratedDocument<Website>;

export interface WebsitePage {
  id: string;
  name: string;
  type: 'hero' | 'about' | 'services' | 'features' | 'testimonials' | 'contact' | 'footer' | 'custom';
  html: string;
  css: string;
  javascript?: string;
  theme: {
    primaryColor: string;
    accentColor: string;
    backgroundColor: string;
    textColor: string;
    fontFamily?: string;
  };
}

@Schema({ timestamps: true })
export class Website {
  @Prop({ required: true })
  businessName: string;

  @Prop({ default: '' })
  industry: string;

  @Prop({ default: '' })
  location: string;

  @Prop({ default: 'professional' })
  tone: string;

  @Prop({ required: true, type: [Object] })
  pages: WebsitePage[];

  @Prop({ type: Object })
  globalTheme: {
    primaryColor: string;
    accentColor: string;
    backgroundColor: string;
    textColor: string;
    fontFamily?: string;
  };

  @Prop({ default: '' })
  description: string;

  @Prop({ type: String, default: null })
  userId: string | null;
}

export const WebsiteSchema = SchemaFactory.createForClass(Website);
