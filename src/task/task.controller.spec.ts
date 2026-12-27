import { Test, TestingModule } from '@nestjs/testing';
import { TaskService } from './task.service';
import { TaskController } from './task.controller';

describe('TaskController', () => {
  let controller: TaskController;
  let taskService: jest.Mocked<TaskService>;

  beforeEach(async () => {
    const mockTaskService = {
      getTasks: jest.fn(),
      findAllTasks: jest.fn(),
      findTaskById: jest.fn(),
      create: jest.fn(),
      updateTaskByName: jest.fn(),
      deleteTaskById: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [TaskController],
      providers: [{ provide: TaskService, useValue: mockTaskService }],
    }).compile();

    controller = module.get<TaskController>(TaskController);
    taskService = module.get(TaskService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('delegates getTask to TaskService.getTasks', () => {
    const expected = { success: true } as any;
    taskService.getTasks.mockReturnValue(expected);

    expect(controller.getTask(2, 5)).toBe(expected);
    expect(taskService.getTasks).toHaveBeenCalledWith(2, 5);
  });

  it('delegates getTasks to TaskService.findAllTasks', () => {
    const expected = { success: true } as any;
    taskService.findAllTasks.mockReturnValue(expected);

    expect(controller.getTasks()).toBe(expected);
    expect(taskService.findAllTasks).toHaveBeenCalled();
  });

  it('delegates getTaskById to TaskService.findTaskById', () => {
    const expected = { success: true } as any;
    taskService.findTaskById.mockReturnValue(expected);

    expect(controller.getTaskById(7)).toBe(expected);
    expect(taskService.findTaskById).toHaveBeenCalledWith(7);
  });

  it('delegates createTask to TaskService.create', () => {
    const body = { name: 'task', description: 'desc' };
    const expected = { success: true } as any;
    taskService.create.mockReturnValue(expected);

    expect(controller.createTask(body)).toBe(expected);
    expect(taskService.create).toHaveBeenCalledWith(body);
  });

  it('delegates updateTask to TaskService.updateTaskByName', () => {
    const body = { description: 'updated' };
    const expected = { success: true } as any;
    taskService.updateTaskByName.mockReturnValue(expected);

    expect(controller.updateTask('task1', body)).toBe(expected);
    expect(taskService.updateTaskByName).toHaveBeenCalledWith('task1', body);
  });

  it('delegates deleteTask to TaskService.deleteTaskById', () => {
    const expected = { success: true } as any;
    taskService.deleteTaskById.mockReturnValue(expected);

    expect(controller.deleteTask(3)).toBe(expected);
    expect(taskService.deleteTaskById).toHaveBeenCalledWith(3);
  });
});
