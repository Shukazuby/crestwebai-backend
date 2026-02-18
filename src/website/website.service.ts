import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Website, WebsiteDocument } from './schemas/website.schema';
import { CreateWebsiteDto } from './dto/create-website.dto';
import { GeminiService } from '../gemini/gemini.service';
import { UserService } from '../user/user.service';

export interface CreateWebsiteResult {
  website: WebsiteDocument;
  creditsRemaining?: number;
}

@Injectable()
export class WebsiteService {
  constructor(
    @InjectModel(Website.name) private websiteModel: Model<WebsiteDocument>,
    private readonly geminiService: GeminiService,
    private readonly userService: UserService,
  ) {}

  async create(dto: CreateWebsiteDto): Promise<CreateWebsiteResult> {
    if (dto.userId) {
      await this.userService.ensureUser(dto.userId);
      const result = await this.userService.decrementCredits(dto.userId);
      if (!result) {
        throw new BadRequestException('Insufficient credits. You need at least 1 credit to generate a website.');
      }
    }

    const userId = dto.userId ?? null;

    // If pages are provided, use them; otherwise generate
    if (dto.pages && dto.pages.length > 0) {
      const globalTheme = dto.globalTheme || (dto.pages[0]?.theme);
      const doc = new this.websiteModel({
        businessName: dto.businessName,
        industry: dto.industry ?? '',
        location: dto.location ?? '',
        tone: dto.tone ?? 'professional',
        pages: dto.pages,
        globalTheme: globalTheme,
        description: dto.description ?? '',
        userId,
      });
      const website = await doc.save();
      const creditsRemaining = dto.userId ? (await this.userService.getCredits(dto.userId)) : undefined;
      return { website, creditsRemaining };
    }

    const theme = dto.globalTheme ? {
      ...(dto.globalTheme.primaryColor && { primaryColor: dto.globalTheme.primaryColor }),
      ...(dto.globalTheme.accentColor && { accentColor: dto.globalTheme.accentColor }),
      ...(dto.globalTheme.backgroundColor && { backgroundColor: dto.globalTheme.backgroundColor }),
      ...(dto.globalTheme.textColor && { textColor: dto.globalTheme.textColor }),
      ...(dto.globalTheme.fontFamily && { fontFamily: dto.globalTheme.fontFamily }),
    } : undefined;
    const themeToUse = theme && Object.keys(theme).length > 0 ? theme : undefined;

    const generated = await this.geminiService.generateWebsite({
      businessName: dto.businessName,
      industry: dto.industry,
      location: dto.location,
      tone: dto.tone,
      description: dto.description,
      theme: themeToUse,
    });

    const pages = generated.pages && generated.pages.length > 0 ? [generated.pages[0]] : [];

    const doc = new this.websiteModel({
      businessName: dto.businessName,
      industry: dto.industry ?? '',
      location: dto.location ?? '',
      tone: dto.tone ?? 'professional',
      pages,
      globalTheme: generated.globalTheme,
      description: generated.description,
      userId,
    });
    const website = await doc.save();
    const creditsRemaining = dto.userId ? (await this.userService.getCredits(dto.userId)) : undefined;
    return { website, creditsRemaining };
  }

  async findAll(userId?: string): Promise<WebsiteDocument[]> {
    const filter = userId ? { userId } : {};
    return this.websiteModel.find(filter).sort({ createdAt: -1 }).exec();
  }

  async findOne(id: string): Promise<WebsiteDocument | null> {
    const doc = await this.websiteModel.findById(id).exec();
    if (!doc) {
      throw new NotFoundException('Website not found');
    }
    return doc;
  }

  async update(id: string, dto: Partial<CreateWebsiteDto>): Promise<WebsiteDocument> {
    const doc = await this.websiteModel.findByIdAndUpdate(id, dto, { new: true }).exec();
    if (!doc) {
      throw new NotFoundException('Website not found');
    }
    return doc;
  }

  async remove(id: string): Promise<void> {
    const result = await this.websiteModel.findByIdAndDelete(id).exec();
    if (!result) {
      throw new NotFoundException('Website not found');
    }
  }
}
