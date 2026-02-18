import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ConfigModule } from '@nestjs/config';
import { ContentModule } from './content/content.module';
import { WebsiteModule } from './website/website.module';
import { GeminiModule } from './gemini/gemini.module';
import { UserModule } from './user/user.module';
import { AuthModule } from './auth/auth.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    MongooseModule.forRoot(process.env.MONGODB_URI ?? ''),
    GeminiModule,
    UserModule,
    AuthModule,
    ContentModule,
    WebsiteModule,
  ],
})
export class AppModule {}
