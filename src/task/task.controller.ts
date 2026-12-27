import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { ErrorResponseDto } from 'src/common/dto/error-response.dto';
import { PagedApiResponse } from 'src/common/paged-response';
import { ApiResponse } from 'src/common/response';
import { CreateTaskRequest } from './dto/create-task.request';
import { TaskDto } from './dto/task.dto';
import {
  PagedTaskResponseDto,
  TaskListResponseDto,
  TaskResponseDto,
} from './dto/task-response.dto';
import { UpdateTaskRequest } from './dto/update-task.request';
import { TaskService } from './task.service';

@ApiTags('task')
@Controller('task')
export class TaskController {
  constructor(private readonly taskService: TaskService) {}

  @Get()
  @ApiOperation({
    summary: 'Get a paginated list of tasks',
    description:
      'Returns tasks page by page. Page numbers start at 1; page size defaults to 10 and is capped at 100.',
  })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    example: 1,
    description: 'Page number for pagination (default 1)',
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    example: 10,
    description: 'Number of items per page (default 10, max 100)',
  })
  @ApiOkResponse({
    description: 'Paginated list of tasks',
    type: PagedTaskResponseDto,
  })
  @ApiBadRequestResponse({
    description: 'page or limit is not a number',
    type: ErrorResponseDto,
  })
  getTask(
    @Query('page', new ParseIntPipe({ optional: true })) page: number = 1,
    @Query('limit', new ParseIntPipe({ optional: true })) limit: number = 10,
  ): PagedApiResponse<TaskDto> {
    return this.taskService.getTasks(page, limit);
  }

  // NOTE: must be declared before ':taskId' so "all" is not treated as an id
  @Get('all')
  @ApiOperation({
    summary: 'Get all tasks',
    description: 'Returns every task without pagination.',
  })
  @ApiOkResponse({
    description: 'All tasks',
    type: TaskListResponseDto,
  })
  getTasks(): ApiResponse<TaskDto[]> {
    return this.taskService.findAllTasks();
  }

  @Get(':taskId')
  @ApiOperation({
    summary: 'Get a task by id',
    description: 'Returns a single task by its numeric id.',
  })
  @ApiParam({
    name: 'taskId',
    description: 'Numeric id of the task',
    example: 1,
    type: Number,
  })
  @ApiOkResponse({
    description: 'Task found',
    type: TaskResponseDto,
  })
  @ApiBadRequestResponse({
    description: 'taskId is not a number',
    type: ErrorResponseDto,
  })
  @ApiNotFoundResponse({
    description: 'Task with this id does not exist',
    type: ErrorResponseDto,
  })
  getTaskById(
    @Param('taskId', ParseIntPipe) id: number,
  ): ApiResponse<TaskDto> {
    return this.taskService.findTaskById(id);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Create a new task',
    description:
      'Creates a task in PENDING status. Task names are unique (case-insensitive) and trimmed.',
  })
  @ApiCreatedResponse({
    description: 'Task created successfully',
    type: TaskResponseDto,
  })
  @ApiBadRequestResponse({
    description: 'Invalid or missing body fields, or unknown fields supplied',
    type: ErrorResponseDto,
  })
  @ApiConflictResponse({
    description: 'A task with this name already exists',
    type: ErrorResponseDto,
  })
  createTask(
    @Body() createTaskRequest: CreateTaskRequest,
  ): ApiResponse<TaskDto> {
    return this.taskService.create(createTaskRequest);
  }

  @Put(':taskName')
  @ApiOperation({
    summary: 'Update a task by name',
    description:
      'Updates the name, description and/or status of a task. The task keeps its id, creation date and position in the list.',
  })
  @ApiParam({
    name: 'taskName',
    description: 'Current name of the task',
    example: 'task1',
  })
  @ApiOkResponse({
    description: 'Task updated successfully',
    type: TaskResponseDto,
  })
  @ApiBadRequestResponse({
    description: 'Invalid body fields or unknown fields supplied',
    type: ErrorResponseDto,
  })
  @ApiNotFoundResponse({
    description: 'Task with this name does not exist',
    type: ErrorResponseDto,
  })
  @ApiConflictResponse({
    description: 'Another task already uses the new name',
    type: ErrorResponseDto,
  })
  updateTask(
    @Param('taskName') taskName: string,
    @Body() updateTaskRequest: UpdateTaskRequest,
  ): ApiResponse<TaskDto> {
    return this.taskService.updateTaskByName(taskName, updateTaskRequest);
  }

  @Delete(':taskId')
  @ApiOperation({
    summary: 'Delete a task by id',
    description: 'Deletes a task and returns the task that was removed.',
  })
  @ApiParam({
    name: 'taskId',
    description: 'Numeric id of the task',
    example: 1,
    type: Number,
  })
  @ApiOkResponse({
    description: 'Task deleted successfully',
    type: TaskResponseDto,
  })
  @ApiBadRequestResponse({
    description: 'taskId is not a number',
    type: ErrorResponseDto,
  })
  @ApiNotFoundResponse({
    description: 'Task with this id does not exist',
    type: ErrorResponseDto,
  })
  deleteTask(
    @Param('taskId', ParseIntPipe) id: number,
  ): ApiResponse<TaskDto> {
    return this.taskService.deleteTaskById(id);
  }
}
