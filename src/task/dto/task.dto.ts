import { ApiProperty } from '@nestjs/swagger';
import { TaskStatus } from '../enums/task-status.enum';
import { Task } from './task';

export class TaskDto {
  @ApiProperty({
    description: 'Delete task response',
    example: 'Task with ID Number 1 is deleted successfully',
  })
  message: string;

  @ApiProperty({
    description: 'The ID of the task',
    example: 1
  })
  id: number;

  @ApiProperty({
    description: 'The name of the task',
    example: 'Go to the swagger docs page',
  })
  name: string;

  @ApiProperty({
    description: 'The descripton of the task',
    example: 'Swagegr page is super intiutive',
  })
  description: string;

  @ApiProperty({
    description: 'The status of the task',
    example: TaskStatus.PENDING,
  })
  status: TaskStatus;

  @ApiProperty({
    description: 'The creation date of the task',
    example: new Date(),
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
