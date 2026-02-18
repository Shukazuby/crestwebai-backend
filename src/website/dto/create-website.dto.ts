import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString, IsArray, ValidateNested } from 'class-validator';
import { Type, Transform } from 'class-transformer';

export class ThemeDto {
  @ApiPropertyOptional({ description: 'Primary color (hex code)' })
  @IsOptional()
  @IsString()
  @Transform(({ value }) => (value && value.trim() ? value.trim() : undefined))
  primaryColor?: string;

  @ApiPropertyOptional({ description: 'Accent color (hex code)' })
  @IsOptional()
  @IsString()
  @Transform(({ value }) => (value && value.trim() ? value.trim() : undefined))
  accentColor?: string;

  @ApiPropertyOptional({ description: 'Background color (hex code)' })
  @IsOptional()
  @IsString()
  @Transform(({ value }) => (value && value.trim() ? value.trim() : undefined))
  backgroundColor?: string;

  @ApiPropertyOptional({ description: 'Text color (hex code)' })
  @IsOptional()
  @IsString()
  @Transform(({ value }) => (value && value.trim() ? value.trim() : undefined))
  textColor?: string;

  @ApiPropertyOptional({ description: 'Font family' })
  @IsOptional()
  @IsString()
  @Transform(({ value }) => (value && value.trim() ? value.trim() : undefined))
  fontFamily?: string;
}

export class WebsitePageDto {
  @ApiProperty({ description: 'Unique identifier for the page' })
  @IsString()
  id: string;

  @ApiProperty({ description: 'Page name/title' })
  @IsString()
  name: string;

  @ApiProperty({ 
    description: 'Page type',
    enum: ['hero', 'about', 'services', 'features', 'testimonials', 'contact', 'footer', 'custom']
  })
  @IsString()
  type: string;

  @ApiProperty({ description: 'HTML content for the page' })
  @IsString()
  html: string;

  @ApiProperty({ description: 'CSS styles for the page' })
  @IsString()
  css: string;

  @ApiPropertyOptional({ description: 'JavaScript code for the page' })
  @IsOptional()
  @IsString()
  javascript?: string;

  @ApiProperty({ description: 'Theme for this page', type: ThemeDto })
  @ValidateNested()
  @Type(() => ThemeDto)
  theme: ThemeDto;
}

export class CreateWebsiteDto {
  @ApiProperty({ description: 'Business name the website is generated for' })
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

  @ApiPropertyOptional({ description: 'Description or prompt for website generation' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ 
    description: 'Website pages/sections',
    type: [WebsitePageDto]
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => WebsitePageDto)
  pages?: WebsitePageDto[];

  @ApiPropertyOptional({ description: 'Global theme', type: ThemeDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => ThemeDto)
  globalTheme?: ThemeDto;

  @ApiPropertyOptional({ description: 'User id (for credits and ownership)' })
  @IsOptional()
  @IsString()
  userId?: string;
}
