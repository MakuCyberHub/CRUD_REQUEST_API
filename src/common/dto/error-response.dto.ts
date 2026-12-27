import { ApiProperty } from '@nestjs/swagger';

/**
 * Shape of errors returned by NestJS's default exception filter.
 */
export class ErrorResponseDto {
  @ApiProperty({
    description: 'HTTP status code',
    example: 404,
  })
  statusCode: number;

  @ApiProperty({
    description: 'Error message, or a list of validation error messages',
    oneOf: [
      { type: 'string', example: 'Task with id 999 does not exist' },
      {
        type: 'array',
        items: { type: 'string' },
        example: ['description should not be empty'],
      },
    ],
  })
  message: string | string[];

  @ApiProperty({
    description: 'HTTP status description',
    example: 'Not Found',
  })
  error: string;
}
