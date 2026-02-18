import { ApiProperty } from '@nestjs/swagger';

export class UserResponseDto {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000' })
  id: string;

  @ApiProperty({ example: 'user@example.com' })
  email: string;

  @ApiProperty({ example: 'Jane Doe' })
  name: string;

  @ApiProperty({ example: 'Acme Inc' })
  company: string;

  @ApiProperty({ example: 5, description: 'Credits remaining for website generation' })
  credits: number;
}

export class AuthResponseDto {
  @ApiProperty({ description: 'JWT access token; use in Authorization: Bearer <token>' })
  access_token: string;

  @ApiProperty({ type: UserResponseDto })
  user: UserResponseDto;
}
