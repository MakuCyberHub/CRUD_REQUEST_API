import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Get,
  Put,
  Delete,
  Param,
  Query,
} from '@nestjs/common';
import { CreateTaskRequest } from './dto/create-task.request';
import { TaskService } from './task.service';
import { ApiQuery } from '@nestjs/swagger';
import { PagedApiResponse } from 'src/common/paged-response';
import { TaskDto } from './dto/task.dto';
import { Task } from './dto/task';
import { ApiResponse } from 'src/common/response';


@Controller('task')
export class TaskController {
  constructor(private readonly taskService: TaskService) {}
  @Get()
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    description: 'Page number for pagination',
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Number of items per page',
  })
  getTask(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
  ): PagedApiResponse<TaskDto> {
    return this.taskService.getTasks(+page, +limit);
  }
  @Get(':taskId')
  getTaskById(@Param('taskId') id: number): ApiResponse<TaskDto> {
    return this.taskService.findTaskById(id);
  }

  @Get('all')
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
  ) {
    return this.taskService.updateTaskByName(taskName, updateTaskRequest);
  }
  @Delete(':taskId')
  deleteTask(@Param('taskId') id: number): ApiResponse<TaskDto> {

    return this.taskService.deleteTaskById(id);
  }
}
