import { ConflictException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { randomUUID } from 'crypto';
import { User, UserDocument } from './schemas/user.schema';
import * as bcrypt from 'bcrypt';

const DEFAULT_CREDITS = 5;
const SALT_ROUNDS = 10;

@Injectable()
export class UserService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
  ) {}

  async ensureUser(id: string, data?: { email?: string; name?: string; company?: string }): Promise<UserDocument> {
    let user = await this.userModel.findOne({ id }).exec();
    if (!user) {
      user = new this.userModel({
        id,
        email: data?.email ?? '',
        name: data?.name ?? '',
        company: data?.company ?? '',
        credits: DEFAULT_CREDITS,
      });
      await user.save();
    }
    return user;
  }

  async findById(id: string): Promise<UserDocument | null> {
    return this.userModel.findOne({ id }).exec();
  }

  async findByEmail(email: string): Promise<UserDocument | null> {
    if (!email || !email.trim()) return null;
    return this.userModel.findOne({ email: email.trim().toLowerCase() }).exec();
  }

  async createUserWithPassword(
    email: string,
    password: string,
    data?: { name?: string; company?: string },
  ): Promise<UserDocument> {
    const normalizedEmail = email.trim().toLowerCase();
    const existing = await this.userModel.findOne({ email: normalizedEmail }).exec();
    if (existing) {
      throw new ConflictException('An account with this email already exists.');
    }
    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    const user = new this.userModel({
      id: randomUUID(),
      email: normalizedEmail,
      passwordHash,
      name: data?.name ?? '',
      company: data?.company ?? '',
      credits: DEFAULT_CREDITS,
    });
    await user.save();
    return user;
  }

  async validatePassword(user: UserDocument, password: string): Promise<boolean> {
    if (!user.passwordHash) return false;
    return bcrypt.compare(password, user.passwordHash);
  }

  async getOrCreate(id: string, data?: { email?: string; name?: string; company?: string }): Promise<UserDocument> {
    return this.ensureUser(id, data);
  }

  async decrementCredits(id: string): Promise<{ credits: number } | null> {
    const user = await this.userModel.findOneAndUpdate(
      { id, credits: { $gte: 1 } },
      { $inc: { credits: -1 } },
      { new: true },
    ).exec();
    return user ? { credits: user.credits } : null;
  }

  async getCredits(id: string): Promise<number> {
    const user = await this.userModel.findOne({ id }).exec();
    return user?.credits ?? DEFAULT_CREDITS;
  }
}
