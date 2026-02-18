import { Controller, Get, Param } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';
import { UserService } from './user.service';
import { UserResponseDto } from '../auth/dto/auth-response.dto';

@ApiTags('user')
@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get(':id')
  @ApiOperation({ summary: 'Get user by id (creates with default credits if not found)' })
  @ApiParam({ name: 'id', description: 'User id (from client auth)' })
  @ApiOkResponse({ description: 'User with credits', type: UserResponseDto })
  async getOrCreate(@Param('id') id: string) {
    const user = await this.userService.getOrCreate(id);
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      company: user.company,
      credits: user.credits,
    };
  }
}
