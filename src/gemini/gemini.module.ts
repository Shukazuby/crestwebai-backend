import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { ConfigModule } from '@nestjs/config';
import { GeminiService } from './gemini.service';

@Module({
  imports: [ConfigModule, HttpModule],
  providers: [GeminiService],
  exports: [GeminiService],
})
export class GeminiModule {}

