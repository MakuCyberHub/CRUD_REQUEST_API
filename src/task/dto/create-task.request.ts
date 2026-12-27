import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class CreateTaskRequest {
  @ApiProperty({
    description: 'The name of the task',
    example: 'Go to the swagger docs page',
    required: true,
  })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString({ message: 'name must be a string' })
  @IsNotEmpty({ message: 'name cannot be empty' })
  @MaxLength(100, { message: 'name must be 100 characters or fewer' })
  name: string;

  @ApiProperty({
    description: 'The description of the task',
    example: 'Swagger page is super intuitive',
    required: true,
  })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString({ message: 'description must be a string' })
  @IsNotEmpty({ message: 'description cannot be empty' })
  @MaxLength(500, {
    message: 'description must be 500 characters or fewer',
  })
  description: string;
}
