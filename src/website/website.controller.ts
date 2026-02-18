import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Put,
  Delete,
  Query,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBody,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { WebsiteService } from './website.service';
import { CreateWebsiteDto } from './dto/create-website.dto';
import { UpdateWebsiteDto } from './dto/update-website.dto';
import {
  CreateWebsiteResponseDto,
  WebsiteResponseDto,
} from './dto/website-response.dto';

@ApiTags('website')
@Controller('website')
export class WebsiteController {
  constructor(private readonly websiteService: WebsiteService) {}

  @Post()
  @ApiOperation({
    summary: 'Create a website',
    description:
      'Generates a single-page website with AI, saves it to the backend. ' +
      'If userId is sent, deducts 1 credit (user must have at least 1). Returns the website and optional creditsRemaining.',
  })
  @ApiBody({ type: CreateWebsiteDto })
  @ApiCreatedResponse({ description: 'Created website and optional creditsRemaining', type: CreateWebsiteResponseDto })
  @ApiBadRequestResponse({ description: 'Validation error or insufficient credits' })
  async create(@Body() dto: CreateWebsiteDto) {
    const result = await this.websiteService.create(dto);
    const website = result.website.toObject ? result.website.toObject() : result.website;
    return { website, creditsRemaining: result.creditsRemaining };
  }

  @Get()
  @ApiOperation({ summary: 'List websites' })
  @ApiQuery({ name: 'userId', required: false, description: 'Filter by user id (returns only this user’s websites)' })
  @ApiOkResponse({ description: 'List of websites', type: [WebsiteResponseDto] })
  findAll(@Query('userId') userId?: string) {
    return this.websiteService.findAll(userId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a website by id' })
  @ApiParam({ name: 'id', description: 'MongoDB document id' })
  @ApiOkResponse({ description: 'Website', type: WebsiteResponseDto })
  @ApiNotFoundResponse({ description: 'Website not found' })
  findOne(@Param('id') id: string) {
    return this.websiteService.findOne(id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update a website' })
  @ApiParam({ name: 'id', description: 'MongoDB document id' })
  @ApiBody({ type: UpdateWebsiteDto })
  @ApiOkResponse({ description: 'Updated website', type: WebsiteResponseDto })
  @ApiNotFoundResponse({ description: 'Website not found' })
  update(@Param('id') id: string, @Body() dto: UpdateWebsiteDto) {
    return this.websiteService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a website' })
  @ApiParam({ name: 'id', description: 'MongoDB document id' })
  @ApiOkResponse({ description: 'Website deleted successfully' })
  @ApiNotFoundResponse({ description: 'Website not found' })
  remove(@Param('id') id: string) {
    return this.websiteService.remove(id);
  }
}
