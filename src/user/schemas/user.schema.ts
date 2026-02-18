import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type UserDocument = HydratedDocument<User>;

@Schema({ timestamps: true })
export class User {
  @Prop({ required: true, unique: true })
  id: string;

  @Prop({ required: false, unique: true, sparse: true })
  email: string;

  @Prop({ default: '' })
  passwordHash: string;

  @Prop({ default: '' })
  name: string;

  @Prop({ default: '' })
  company: string;

  @Prop({ default: 5 })
  credits: number;
}

export const UserSchema = SchemaFactory.createForClass(User);
