import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ThemeResponseDto {
  @ApiProperty({ example: '#065F46' })
  primaryColor: string;

  @ApiProperty({ example: '#10B981' })
  accentColor: string;

  @ApiProperty({ example: '#FFFFFF' })
  backgroundColor: string;

  @ApiProperty({ example: '#0F172A' })
  textColor: string;

  @ApiPropertyOptional({ example: 'system-ui, sans-serif' })
  fontFamily?: string;
}

export class WebsitePageResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  name: string;

  @ApiProperty({ enum: ['hero', 'about', 'services', 'features', 'testimonials', 'contact', 'footer', 'custom'] })
  type: string;

  @ApiProperty({ description: 'HTML content' })
  html: string;

  @ApiProperty({ description: 'CSS content' })
  css: string;

  @ApiPropertyOptional({ description: 'Optional JavaScript' })
  javascript?: string;

  @ApiProperty({ type: ThemeResponseDto })
  theme: ThemeResponseDto;
}

export class WebsiteResponseDto {
  @ApiProperty()
  _id: string;

  @ApiProperty()
  businessName: string;

  @ApiPropertyOptional()
  industry?: string;

  @ApiPropertyOptional()
  location?: string;

  @ApiPropertyOptional()
  tone?: string;

  @ApiProperty({ type: [WebsitePageResponseDto] })
  pages: WebsitePageResponseDto[];

  @ApiPropertyOptional({ type: ThemeResponseDto })
  globalTheme?: ThemeResponseDto;

  @ApiPropertyOptional()
  description?: string;

  @ApiPropertyOptional()
  userId?: string | null;

  @ApiPropertyOptional()
  createdAt?: string;

  @ApiPropertyOptional()
  updatedAt?: string;
}

export class CreateWebsiteResponseDto {
  @ApiProperty({ type: WebsiteResponseDto, description: 'The generated website' })
  website: WebsiteResponseDto;

  @ApiPropertyOptional({
    description: 'Credits remaining for the user (only when userId was sent)',
    example: 4,
  })
  creditsRemaining?: number;
}
