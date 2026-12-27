import { ApiProperty } from '@nestjs/swagger';
import { TaskStatus } from '../enums/task-status.enum';
import { Task } from './task';

export class TaskDto {
  @ApiProperty({
    description: 'The unique ID of the task',
    example: 1,
  })
  id: number;

  @ApiProperty({
    description: 'The name of the task',
    example: 'Go to the swagger docs page',
  })
  name: string;

  @ApiProperty({
    description: 'The description of the task',
    example: 'Swagger page is super intuitive',
  })
  description: string;

  @ApiProperty({
    description: 'The status of the task',
    enum: TaskStatus,
    example: TaskStatus.PENDING,
  })
  status: TaskStatus;

  @ApiProperty({
    description: 'The creation date of the task',
    example: '2026-01-20T10:00:00.000Z',
    type: String,
    format: 'date-time',
  })
  createdAt: Date;

  constructor(partial: Partial<Task>) {
    Object.entries(partial).forEach(([key, value]) => {
      if (value !== undefined && value !== null && key in this) {
        this[key] = value;
      }
    });
  }
}
