import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import {
  ApiBody,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { ContentService } from './content.service';
import { CreateContentDto } from './dto/create-content.dto';
import { Content } from './schemas/content.schema';

@ApiTags('content')
@Controller('content')
export class ContentController {
  constructor(private readonly contentService: ContentService) {}

  @Post()
  @ApiOperation({ summary: 'Create a generated content record' })
  @ApiCreatedResponse({
    type: Content,
    description: 'The created content record',
  })
  @ApiBody({ type: CreateContentDto })
  create(@Body() dto: CreateContentDto) {
    return this.contentService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'List generated content records' })
  @ApiOkResponse({
    type: Content,
    isArray: true,
    description: 'List of generated content records',
  })
  findAll() {
    return this.contentService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a generated content record by id' })
  @ApiParam({ name: 'id', description: 'Content document id' })
  @ApiOkResponse({ type: Content })
  findOne(@Param('id') id: string) {
    return this.contentService.findOne(id);
  }
}
