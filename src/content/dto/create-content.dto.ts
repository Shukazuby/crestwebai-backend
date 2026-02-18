import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateContentDto {
  @ApiProperty({ description: 'Business name the content is generated for' })
  @IsNotEmpty()
  @IsString()
  businessName: string;

  @ApiPropertyOptional({ description: 'Business industry or niche' })
  @IsOptional()
  @IsString()
  industry?: string;

  @ApiPropertyOptional({ description: 'Business location (city, country, etc.)' })
  @IsOptional()
  @IsString()
  location?: string;

  @ApiPropertyOptional({
    description: 'Tone of voice (e.g. professional, friendly, casual)',
  })
  @IsOptional()
  @IsString()
  tone?: string;

  @ApiPropertyOptional({ description: 'Generated about section (optional override)' })
  @IsOptional()
  @IsString()
  about?: string;

  @ApiPropertyOptional({ description: 'Generated services section (optional override)' })
  @IsOptional()
  @IsString()
  services?: string;

  @ApiPropertyOptional({ description: 'Generated mission statement (optional override)' })
  @IsOptional()
  @IsString()
  mission?: string;

  @ApiPropertyOptional({ description: 'Generated FAQs content (optional override)' })
  @IsOptional()
  @IsString()
  faqs?: string;

  @ApiPropertyOptional({ description: 'Generated social media captions (optional override)' })
  @IsOptional()
  @IsString()
  socialCaptions?: string;
}

