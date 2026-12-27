import { ConflictException, NotFoundException } from '@nestjs/common';
import { TaskStatus } from './enums/task-status.enum';
import { TaskService } from './task.service';

describe('TaskService', () => {
  let service: TaskService;

  beforeEach(() => {
    service = new TaskService();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('read', () => {
    it('starts with 40 seeded tasks', () => {
      const response = service.findAllTasks();

      expect(response.success).toBe(true);
      expect(response.statusCode).toBe(200);
      expect(response.data).toHaveLength(40);
      expect(response.data?.[0]).toMatchObject({ id: 1, name: 'task1' });
      expect(response.data?.[39]).toMatchObject({ id: 40, name: 'task40' });
    });

    it('does not share state between service instances', () => {
      service.create({ name: 'only in this instance', description: 'test' });

      const otherService = new TaskService();

      expect(service.findAllTasks().data).toHaveLength(41);
      expect(otherService.findAllTasks().data).toHaveLength(40);
    });

    it('paginates tasks and marks the last page', () => {
      const firstPage = service.getTasks(1, 10);
      const lastPage = service.getTasks(4, 10);

      expect(firstPage.data).toHaveLength(10);
      expect(firstPage).toMatchObject({
        success: true,
        page: 1,
        limit: 10,
        totalItems: 40,
        isLastPage: false,
      });
      expect(firstPage.data?.[0].id).toBe(1);
      expect(firstPage.data?.[9].id).toBe(10);

      expect(lastPage.data).toHaveLength(10);
      expect(lastPage.isLastPage).toBe(true);
      expect(lastPage.data?.[0].id).toBe(31);
      expect(lastPage.data?.[9].id).toBe(40);
    });

    it('returns an empty page when paging past the end', () => {
      const response = service.getTasks(5, 10);

      expect(response.data).toEqual([]);
      expect(response.page).toBe(5);
      expect(response.isLastPage).toBe(true);
      expect(response.totalItems).toBe(40);
    });

    it('falls back to sane defaults and caps the page size', () => {
      const defaults = service.getTasks(0, 0);
      const capped = service.getTasks(1, 1000);

      expect(defaults.page).toBe(1);
      expect(defaults.limit).toBe(10);
      expect(defaults.data).toHaveLength(10);

      expect(capped.limit).toBe(100);
      expect(capped.data).toHaveLength(40);
      expect(capped.isLastPage).toBe(true);
    });

    it('finds a task by id', () => {
      const response = service.findTaskById(1);

      expect(response.success).toBe(true);
      expect(response.data).toMatchObject({
        id: 1,
        name: 'task1',
        status: TaskStatus.PENDING,
      });
      expect(response.data?.createdAt).toBeInstanceOf(Date);
    });

    it('throws NotFoundException when the id does not exist', () => {
      expect(() => service.findTaskById(999)).toThrow(NotFoundException);
    });
  });

  describe('create', () => {
    it('creates a task with the next id and trims its fields', () => {
      const response = service.create({
        name: '  New task  ',
        description: '  Something new  ',
      });

      expect(response.success).toBe(true);
      expect(response.statusCode).toBe(201);
      expect(response.message).toContain('41');
      expect(response.data).toMatchObject({
        id: 41,
        name: 'New task',
        description: 'Something new',
        status: TaskStatus.PENDING,
      });
      expect(response.data?.createdAt).toBeInstanceOf(Date);

      const tasks = service.findAllTasks().data;
      expect(tasks).toHaveLength(41);
      expect(tasks?.[40].id).toBe(41);
    });

    it('rejects duplicate names case-insensitively', () => {
      expect(() =>
        service.create({ name: 'TASK1', description: 'duplicate' }),
      ).toThrow(ConflictException);

      expect(() =>
        service.create({ name: '  task1  ', description: 'duplicate' }),
      ).toThrow(ConflictException);
    });

    it('generates a fresh id even after earlier tasks are deleted', () => {
      service.deleteTaskById(39);

      const response = service.create({
        name: 'after delete',
        description: 'still gets a unique id',
      });

      expect(response.data?.id).toBe(41);
    });
  });

  describe('updateTaskByName', () => {
    it('updates the description in place without changing the order', () => {
      const response = service.updateTaskByName('task1', {
        description: 'Updated description',
      });

      expect(response.success).toBe(true);
      expect(response.statusCode).toBe(200);
      expect(response.data).toMatchObject({
        id: 1,
        name: 'task1',
        description: 'Updated description',
        status: TaskStatus.PENDING,
      });

      const tasks = service.findAllTasks().data;
      expect(tasks?.[0].id).toBe(1);
      expect(tasks?.[0].description).toBe('Updated description');
    });

    it('can rename a task and change its status', () => {
      const response = service.updateTaskByName('task2', {
        name: 'renamed task2',
        status: TaskStatus.COMPLETED,
      });

      expect(response.data).toMatchObject({
        id: 2,
        name: 'renamed task2',
        status: TaskStatus.COMPLETED,
      });

      const tasks = service.findAllTasks().data;
      expect(tasks?.[1].id).toBe(2);
      expect(tasks?.[1].name).toBe('renamed task2');
    });

    it('allows updating a task while keeping its own name', () => {
      const response = service.updateTaskByName('task3', {
        name: 'task3',
        description: 'same name, new description',
      });

      expect(response.data?.description).toBe('same name, new description');
    });

    it('rejects renaming to another task name', () => {
      expect(() =>
        service.updateTaskByName('task1', { name: 'TASK2' }),
      ).toThrow(ConflictException);
    });

    it('throws NotFoundException when the task name does not exist', () => {
      expect(() =>
        service.updateTaskByName('missing', { description: 'nope' }),
      ).toThrow(NotFoundException);
    });
  });

  describe('deleteTaskById', () => {
    it('deletes a task and returns it', () => {
      const response = service.deleteTaskById(40);

      expect(response.success).toBe(true);
      expect(response.statusCode).toBe(200);
      expect(response.message).toContain('40');
      expect(response.data).toMatchObject({ id: 40, name: 'task40' });

      expect(service.findAllTasks().data).toHaveLength(39);
      expect(() => service.findTaskById(40)).toThrow(NotFoundException);
    });

    it('throws NotFoundException when the id does not exist', () => {
      expect(() => service.deleteTaskById(999)).toThrow(NotFoundException);
    });
  });
});
