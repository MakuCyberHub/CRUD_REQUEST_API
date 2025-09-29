import { ApiProperty } from '@nestjs/swagger';
import { TaskStatus } from '../enums/task-status.enum';

export class CreateTaskRequest {
  @ApiProperty({
    description: 'The name of the task',
    example: 'Go to the swagger docs page',
    required: true,
  })
  name: string;

  @ApiProperty({
    description: 'The descripton of the task',
    example: 'Swagegr page is super intiutive',
    required: true,
  })
  description: string;
 // status: TaskStatus;
  //createdAt: Date;
  
  constructor(partial: Partial<CreateTaskRequest>) {
    Object.entries(partial).forEach(([key, value]) => {
      if (value !== undefined && value !== null && key in this) {
        this[key] = value;
      }
    });
  }
}
