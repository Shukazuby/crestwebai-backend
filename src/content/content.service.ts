import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Content, ContentDocument } from './schemas/content.schema';
import { CreateContentDto } from './dto/create-content.dto';
import { GeminiService } from '../gemini/gemini.service';

@Injectable()
export class ContentService {
  constructor(
    @InjectModel(Content.name) private contentModel: Model<ContentDocument>,
    private readonly geminiService: GeminiService,
  ) {}

  async create(dto: CreateContentDto): Promise<ContentDocument> {
    const generated = await this.geminiService.generateWebsiteCopy({
      businessName: dto.businessName,
      industry: dto.industry,
      location: dto.location,
      tone: dto.tone,
    });

    const doc = new this.contentModel({
      businessName: dto.businessName,
      industry: dto.industry ?? '',
      location: dto.location ?? '',
      tone: dto.tone ?? 'professional',
      about: generated.about,
      services: generated.services,
      mission: generated.mission,
      faqs: generated.faqs,
      socialCaptions: generated.socialCaptions,
    });
    return doc.save();
  }

  async findAll(): Promise<ContentDocument[]> {
    return this.contentModel.find().sort({ createdAt: -1 }).exec();
  }

  async findOne(id: string): Promise<ContentDocument | null> {
    const doc = await this.contentModel.findById(id).exec();
    if (!doc) {
      throw new NotFoundException('Content not found');
    }
    return doc;
  }
}
