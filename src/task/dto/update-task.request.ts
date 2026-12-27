import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { TaskStatus } from '../enums/task-status.enum';

export class UpdateTaskRequest {
  @ApiPropertyOptional({
    description: 'The new name of the task',
    example: 'Go to the swagger docs page',
  })
  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString({ message: 'name must be a string' })
  @IsNotEmpty({ message: 'name cannot be empty' })
  @MaxLength(100, { message: 'name must be 100 characters or fewer' })
  name?: string;

  @ApiPropertyOptional({
    description: 'The new description of the task',
    example: 'Swagger page is super intuitive',
  })
  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString({ message: 'description must be a string' })
  @IsNotEmpty({ message: 'description cannot be empty' })
  @MaxLength(500, {
    message: 'description must be 500 characters or fewer',
  })
  description?: string;

  @ApiPropertyOptional({
    description: 'The new status of the task',
    enum: TaskStatus,
    example: TaskStatus.COMPLETED,
  })
  @IsOptional()
  @IsEnum(TaskStatus, {
    message: `status must be one of: ${Object.values(TaskStatus).join(', ')}`,
  })
  status?: TaskStatus;
}
