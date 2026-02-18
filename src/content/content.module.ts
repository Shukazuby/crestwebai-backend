import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Content, ContentSchema } from './schemas/content.schema';
import { ContentController } from './content.controller';
import { ContentService } from './content.service';
import { GeminiModule } from '../gemini/gemini.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Content.name, schema: ContentSchema }]),
    GeminiModule,
  ],
  controllers: [ContentController],
  providers: [ContentService],
})
export class ContentModule {}
