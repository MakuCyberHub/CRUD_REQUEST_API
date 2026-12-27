import { ApiProperty } from '@nestjs/swagger';
import { TaskDto } from './task.dto';

export class TaskResponseDto {
  @ApiProperty({ description: 'Whether the request succeeded', example: true })
  success: boolean;

  @ApiProperty({ description: 'Response status', example: 'success' })
  status: string;

  @ApiProperty({
    description: 'Human-readable result message',
    example: 'Task with id 1 fetched successfully',
  })
  message: string;

  @ApiProperty({ description: 'HTTP status code', example: 200 })
  statusCode: number;

  @ApiProperty({ description: 'The task', type: TaskDto })
  data: TaskDto;
}

export class TaskListResponseDto {
  @ApiProperty({ description: 'Whether the request succeeded', example: true })
  success: boolean;

  @ApiProperty({ description: 'Response status', example: 'success' })
  status: string;

  @ApiProperty({
    description: 'Human-readable result message',
    example: 'Tasks fetched successfully',
  })
  message: string;

  @ApiProperty({ description: 'HTTP status code', example: 200 })
  statusCode: number;

  @ApiProperty({ description: 'All tasks', type: [TaskDto] })
  data: TaskDto[];
}

export class PagedTaskResponseDto {
  @ApiProperty({ description: 'Whether the request succeeded', example: true })
  success: boolean;

  @ApiProperty({ description: 'Response status', example: 'success' })
  status: string;

  @ApiProperty({ description: 'HTTP status code', example: 200 })
  statusCode: number;

  @ApiProperty({ description: 'Tasks on the current page', type: [TaskDto] })
  data: TaskDto[];

  @ApiProperty({ description: 'Current page number (1-based)', example: 1 })
  page: number;

  @ApiProperty({
    description: 'Maximum number of items per page (capped at 100)',
    example: 10,
  })
  limit: number;

  @ApiProperty({ description: 'Total number of tasks', example: 40 })
  totalItems: number;

  @ApiProperty({
    description: 'Whether this is the last page of results',
    example: false,
  })
  isLastPage: boolean;
}
