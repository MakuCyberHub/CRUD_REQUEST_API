import { Body, Controller, HttpCode, HttpStatus, Post,Get,Put, Delete, Param, Query } from '@nestjs/common';
import { CreateTaskRequest } from './dto/create-task.request';
import { Task, TaskService } from './task.service';

@Controller('task')
export class TaskController {
  constructor(private readonly taskService: TaskService) {}
  @Get()
  getTask(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
  ): { data: Task[]; total: number; page: number; limit: number } {
    return this.taskService.getTasks(+page, +limit);
  }
  @Get(":taskId")
  getTaskById(@Param('taskId') Id: number){
    return this.taskService.findTaskById(Id);
  }

  @Get("all")
    getTasks() {
        return this.taskService.findAllTasks();
  }
  @Post() // 201 Created (default HttpCode for @Post decorated request)
  // @HttpCode(HttpStatus.OK) // Overrides the default HttpCode for the decorated request
  createTask(@Body() createTaskRequest: CreateTaskRequest): Task[] {
    // NOTE: No logics in Controller
    return this.taskService.create(createTaskRequest);
  }
  @Put(':taskName')
  updateTask(
    @Param('taskName') taskName: string,
    @Body() updateTaskRequest: CreateTaskRequest,
  ){
    return this.taskService.updateTaskByName(taskName, updateTaskRequest);
  }
  @Delete(":taskId")
  deleteTask(@Param('taskId') id: number) {
    return this.taskService.deleteTaskById(id);
  }
}
