import { TaskStatus } from '../enums/task-status.enum';

export class Task {
  id: number;
  name: string;
  description: string;
  status: TaskStatus;
  createdAt: Date;
  createdBy?: string;

}
