import { HttpService } from '@nestjs/axios';
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import * as dotenv from 'dotenv';
dotenv.config();

interface GenerateWebsiteInput {
  businessName: string;
  industry?: string;
  location?: string;
  tone?: string;
  description?: string;
  theme?: {
    primaryColor?: string;
    accentColor?: string;
    backgroundColor?: string;
    textColor?: string;
    fontFamily?: string;
  };
}

export interface GeneratedWebsiteCopy {
  about: string;
  services: string;
  mission: string;
  faqs: string;
  socialCaptions: string;
}

export interface WebsitePage {
  id: string;
  name: string;
  type: 'hero' | 'about' | 'services' | 'features' | 'testimonials' | 'contact' | 'footer' | 'custom';
  html: string;
  css: string;
  javascript?: string;
  theme: {
    primaryColor: string;
    accentColor: string;
    backgroundColor: string;
    textColor: string;
    fontFamily?: string;
  };
}

export interface GeneratedWebsite {
  pages: WebsitePage[];
  globalTheme: {
    primaryColor: string;
    accentColor: string;
    backgroundColor: string;
    textColor: string;
    fontFamily?: string;
  };
  description: string;
}

@Injectable()
export class GeminiService {
  private readonly logger = new Logger(GeminiService.name);
  private readonly apiKey: string | undefined;

  constructor(
    private readonly http: HttpService,
    private readonly config: ConfigService,
  ) {
    this.apiKey = this.config.get<string>('GEMINI_API_KEY');
  }

  async generateWebsiteCopy(
    input: GenerateWebsiteInput,
  ): Promise<GeneratedWebsiteCopy> {
    if (!this.apiKey) {
      this.logger.error('GEMINI_API_KEY is not set.');
      throw new Error('Gemini API key is not configured on the server.');
    }

    const model =
      this.config.get<string>('GEMINI_MODEL') ?? 'gemini-2.5-flash-lite';
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${this.apiKey}`;

    const tone = input.tone ?? 'professional';

    const prompt = [
      'You are an expert marketing copywriter and UX writer for small business websites.',
      'Generate full website page content (not just taglines) for a single business.',
      'Each field should read like the main body of a page on the site:',
      '- "about": a full About page with headings and paragraphs.',
      '- "services": a Services page with short section headings and descriptions for 3–5 services.',
      '- "mission": a focused Mission / values page.',
      '- "faqs": a FAQ page with multiple Q&A pairs separated by line breaks.',
      '- "socialCaptions": 2–3 short social captions, separated by blank lines.',
      '',
      `Business name: ${input.businessName}`,
      input.industry ? `Industry: ${input.industry}` : '',
      input.location ? `Location: ${input.location}` : '',
      `Tone: ${tone}`,
      '',
      'Respond ONLY with valid JSON, no markdown, using this exact shape:',
      '{',
      '  "about": string,',
      '  "services": string,',
      '  "mission": string,',
      '  "faqs": string,',
      '  "socialCaptions": string',
      '}',
    ]
      .filter(Boolean)
      .join('\n');

    try {
      const { data } = await firstValueFrom(
        this.http.post(endpoint, {
          contents: [
            {
              parts: [{ text: prompt }],
            },
          ],
          generationConfig: {
            temperature: 0.7,
          },
        }),
      );

      const text: string | undefined =
        data?.candidates?.[0]?.content?.parts?.[0]?.text;

      if (!text) {
        this.logger.error('Gemini response missing text.');
        throw new Error('Gemini did not return any content.');
      }

      // Gemini sometimes wraps JSON in markdown fences. Try to clean them.
      const cleaned = this.extractJsonFromText(text);

      let parsed: Partial<GeneratedWebsiteCopy> | null = null;
      try {
        parsed = JSON.parse(cleaned);
      } catch (error) {
        this.logger.error(
          `Failed to parse Gemini JSON response. Error: ${
            (error as Error).message
          }`,
        );
        throw new Error('Gemini response was not valid JSON.');
      }

      const safe = parsed ?? {};

      return {
        about: safe.about ?? '',
        services: safe.services ?? '',
        mission: safe.mission ?? '',
        faqs: safe.faqs ?? '',
        socialCaptions: safe.socialCaptions ?? '',
      };
    } catch (error) {
      this.logger.error(
        `Gemini API call failed.`,
        (error as Error).stack,
      );
      throw error;
    }
  }

  /**
   * Extract a JSON object from raw model text.
   * Handles common cases where the response is wrapped in ```json ``` fences
   * or prefixed/suffixed with explanatory text.
   */
  private extractJsonFromText(text: string): string {
    let trimmed = text.trim();

    // Strip markdown code fences like ```json ... ``` or ``` ...
    if (trimmed.startsWith('```')) {
      // Remove first line (``` or ```json)
      const firstNewline = trimmed.indexOf('\n');
      if (firstNewline !== -1) {
        trimmed = trimmed.slice(firstNewline + 1);
      }
      // Remove trailing fence
      const fenceIndex = trimmed.lastIndexOf('```');
      if (fenceIndex !== -1) {
        trimmed = trimmed.slice(0, fenceIndex);
      }
      trimmed = trimmed.trim();
    }

    // If there is surrounding prose, grab the first {...} block
    const firstBrace = trimmed.indexOf('{');
    const lastBrace = trimmed.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
      trimmed = trimmed.slice(firstBrace, lastBrace + 1);
    }

    return trimmed;
  }

  async generateWebsite(
    input: GenerateWebsiteInput,
  ): Promise<GeneratedWebsite> {
    if (!this.apiKey) {
      this.logger.error('GEMINI_API_KEY is not set.');
      throw new Error('Gemini API key is not configured on the server.');
    }

    const model =
      this.config.get<string>('GEMINI_MODEL') ?? 'gemini-2.5-flash-lite';
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${this.apiKey}`;

    const tone = input.tone ?? 'professional';
    const description = input.description || `A modern website for ${input.businessName}`;
    
    // Use user-provided theme colors or let AI choose appropriate colors
    const userTheme = input.theme;
    const hasUserTheme = userTheme && (
      userTheme.primaryColor || 
      userTheme.accentColor || 
      userTheme.backgroundColor || 
      userTheme.textColor
    );

    const themeInstructions = hasUserTheme
      ? [
          'Use the following color scheme:',
          userTheme.primaryColor ? `- Primary color: ${userTheme.primaryColor}` : '',
          userTheme.accentColor ? `- Accent color: ${userTheme.accentColor}` : '',
          userTheme.backgroundColor ? `- Background color: ${userTheme.backgroundColor}` : '',
          userTheme.textColor ? `- Text color: ${userTheme.textColor}` : '',
          userTheme.fontFamily ? `- Font family: ${userTheme.fontFamily}` : '',
          '- Choose complementary colors for any colors not specified',
          '- Ensure good contrast and readability',
        ].filter(Boolean).join('\n')
      : [
          '- Choose a professional, modern color scheme that fits the business',
          '- Ensure good contrast and readability',
          '- Use colors that match the industry and tone',
        ].join('\n');

    const prompt = [
      'You are an expert web designer and developer specializing in creating beautiful, modern single-page websites.',
      'Generate ONE complete single-page website with HTML, CSS, and optional JavaScript.',
      '',
      'Requirements:',
      '- Generate ONE cohesive single-page website (not multiple pages)',
      '- The page should include multiple sections: hero, about, services/features, and contact/footer',
      '- All sections should flow together as one continuous page',
      '- Include complete, production-ready HTML and CSS',
      '- Use modern, responsive design patterns (flexbox, grid)',
      '- Include semantic HTML5 elements',
      '- CSS should be complete and scoped properly',
      '- Create a cohesive, professional design',
      '- JavaScript is optional but can be included for interactivity (smooth scrolling, animations, etc.)',
      '- Make it mobile-responsive',
      '',
      'IMPORTANT - Images:',
      '- When images are needed, ALWAYS use actual placeholder image URLs in the HTML img src attributes',
      '- DO NOT use placeholder variables, placeholders, or image placeholders without URLs',
      '- DO NOT use variables like {{image}}, [IMAGE], or any placeholder text - use real URLs',
      '- Use online placeholder image services with full URLs:',
      '  * Unsplash Source (best for real photos): https://source.unsplash.com/1200x800/?coffee,restaurant (use relevant keywords)',
      '  * Picsum Photos (random photos): https://picsum.photos/800/600',
      '  * Placeholder.com (colored placeholders): https://via.placeholder.com/800x600/065F46/FFFFFF?text=Service',
      '- Choose appropriate image dimensions:',
      '  * Hero images: 1200x800 or 1920x1080',
      '  * Content images: 800x600 or 1000x750',
      '  * Thumbnails/icons: 400x400 or 300x300',
      '- Use relevant keywords in Unsplash URLs to match the business/industry',
      '  Examples: ?coffee, ?restaurant, ?technology, ?fitness, ?beauty, ?business',
      '- All img tags must have valid src URLs pointing to these services',
      '- Include descriptive alt text for accessibility (e.g., alt="Coffee shop interior")',
      '- Example: <img src="https://source.unsplash.com/1200x800/?coffee,cafe" alt="Coffee shop" />',
      '',
      'Color Scheme:',
      themeInstructions,
      '',
      `Business name: ${input.businessName}`,
      input.industry ? `Industry: ${input.industry}` : '',
      input.location ? `Location: ${input.location}` : '',
      `Tone: ${tone}`,
      `Description: ${description}`,
      '',
      'Respond ONLY with valid JSON, no markdown, using this exact shape:',
      '{',
      '  "pages": [',
      '    {',
      '      "id": "main-page",',
      '      "name": "Main Page",',
      '      "type": "custom",',
      '      "html": "complete HTML string for entire single-page website with all sections (include actual img src URLs, not placeholders)",',
      '      "css": "complete CSS string for the entire page (use the specified colors)",',
      '      "javascript": "optional JS string for interactivity",',
      '      "theme": {',
      '        "primaryColor": "hex color code",',
      '        "accentColor": "hex color code",',
      '        "backgroundColor": "hex color code",',
      '        "textColor": "hex color code",',
      '        "fontFamily": "font family name"',
      '      }',
      '    }',
      '  ],',
      '  "globalTheme": {',
      '    "primaryColor": "hex color code (same as page theme)",',
      '    "accentColor": "hex color code (same as page theme)",',
      '    "backgroundColor": "hex color code (same as page theme)",',
      '    "textColor": "hex color code (same as page theme)",',
      '    "fontFamily": "font family name"',
      '  },',
      '  "description": "Brief description of the website"',
      '}',
    ]
      .filter(Boolean)
      .join('\n');

    try {
      const { data } = await firstValueFrom(
        this.http.post(endpoint, {
          contents: [
            {
              parts: [{ text: prompt }],
            },
          ],
          generationConfig: {
            temperature: 0.8,
            maxOutputTokens: 8192,
          },
        }),
      );

      const text: string | undefined =
        data?.candidates?.[0]?.content?.parts?.[0]?.text;

      if (!text) {
        this.logger.error('Gemini response missing text.');
        throw new Error('Gemini did not return any content.');
      }

      const cleaned = this.extractJsonFromText(text);

      let parsed: Partial<GeneratedWebsite> | null = null;
      try {
        parsed = JSON.parse(cleaned);
      } catch (error) {
        this.logger.error(
          `Failed to parse Gemini JSON response. Error: ${
            (error as Error).message
          }`,
        );
        throw new Error('Gemini response was not valid JSON.');
      }

      const safe = parsed ?? {};

      // Ensure we have exactly one page (single-page website)
      const rawPages = safe.pages && safe.pages.length > 0 
        ? [safe.pages[0]] // Take only the first page
        : [];

      // Ensure each page has a complete theme object
      const defaultTheme = {
        primaryColor: '#065F46',
        accentColor: '#10B981',
        backgroundColor: '#FFFFFF',
        textColor: '#0F172A',
        fontFamily: 'system-ui, sans-serif',
      };

      const pages = rawPages.map(page => ({
        ...page,
        theme: {
          primaryColor: page.theme?.primaryColor || defaultTheme.primaryColor,
          accentColor: page.theme?.accentColor || defaultTheme.accentColor,
          backgroundColor: page.theme?.backgroundColor || defaultTheme.backgroundColor,
          textColor: page.theme?.textColor || defaultTheme.textColor,
          fontFamily: page.theme?.fontFamily || defaultTheme.fontFamily,
        },
      }));

      // Use theme from generated page if globalTheme is missing
      const globalTheme = safe.globalTheme || pages[0]?.theme || defaultTheme;

      // Ensure globalTheme is complete
      const completeGlobalTheme = {
        primaryColor: globalTheme.primaryColor || defaultTheme.primaryColor,
        accentColor: globalTheme.accentColor || defaultTheme.accentColor,
        backgroundColor: globalTheme.backgroundColor || defaultTheme.backgroundColor,
        textColor: globalTheme.textColor || defaultTheme.textColor,
        fontFamily: globalTheme.fontFamily || defaultTheme.fontFamily,
      };

      return {
        pages,
        globalTheme: completeGlobalTheme,
        description: safe.description ?? description,
      };
    } catch (error) {
      this.logger.error(
        `Gemini API call failed.`,
        (error as Error).stack,
      );
      throw error;
    }
  }
}

