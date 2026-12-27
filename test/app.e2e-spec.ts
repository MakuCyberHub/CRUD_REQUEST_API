import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request = require('supertest');
import { AppModule } from './../src/app.module';
import { configureApp } from './../src/common/swagger';

describe('Task API (e2e)', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    configureApp(app);
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  describe('GET /task', () => {
    it('returns a paginated list of tasks', async () => {
      const response = await request(app.getHttpServer())
        .get('/task?page=1&limit=10')
        .expect(200);

      expect(response.body).toMatchObject({
        success: true,
        status: 'success',
        statusCode: 200,
        page: 1,
        limit: 10,
        totalItems: 40,
        isLastPage: false,
      });
      expect(response.body.data).toHaveLength(10);
      expect(response.body.data[0]).toMatchObject({ id: 1, name: 'task1' });
      expect(response.body.data[9]).toMatchObject({ id: 10, name: 'task10' });
    });

    it('marks the last page correctly', async () => {
      const response = await request(app.getHttpServer())
        .get('/task?page=4&limit=10')
        .expect(200);

      expect(response.body.isLastPage).toBe(true);
      expect(response.body.data).toHaveLength(10);
      expect(response.body.data[9]).toMatchObject({ id: 40, name: 'task40' });
    });

    it('rejects a non-numeric page', async () => {
      await request(app.getHttpServer()).get('/task?page=abc').expect(400);
    });
  });

  describe('GET /task/all', () => {
    it('returns all tasks instead of being captured as an id', async () => {
      const response = await request(app.getHttpServer())
        .get('/task/all')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(40);
    });
  });

  describe('GET /task/:taskId', () => {
    it('returns a single task', async () => {
      const response = await request(app.getHttpServer())
        .get('/task/1')
        .expect(200);

      expect(response.body.data).toMatchObject({
        id: 1,
        name: 'task1',
        status: 'PENDING',
      });
    });

    it('returns 404 for an unknown id', async () => {
      await request(app.getHttpServer()).get('/task/999').expect(404);
    });

    it('returns 400 for a non-numeric id', async () => {
      await request(app.getHttpServer()).get('/task/abc').expect(400);
    });
  });

  describe('POST /task', () => {
    it('creates a task and returns only the created task', async () => {
      const response = await request(app.getHttpServer())
        .post('/task')
        .send({ name: '  New task  ', description: '  Something new  ' })
        .expect(201);

      expect(response.body).toMatchObject({
        success: true,
        statusCode: 201,
        data: {
          id: 41,
          name: 'New task',
          description: 'Something new',
          status: 'PENDING',
        },
      });

      const list = await request(app.getHttpServer())
        .get('/task?page=5&limit=10')
        .expect(200);
      expect(list.body.totalItems).toBe(41);
      expect(list.body.data[0]).toMatchObject({ id: 41, name: 'New task' });
    });

    it('rejects duplicate names case-insensitively', async () => {
      const response = await request(app.getHttpServer())
        .post('/task')
        .send({ name: 'TASK1', description: 'duplicate' })
        .expect(409);

      expect(response.body.message).toContain('TASK1');
    });

    it('rejects missing fields', async () => {
      await request(app.getHttpServer())
        .post('/task')
        .send({ name: 'only a name' })
        .expect(400);
    });

    it('rejects unknown fields', async () => {
      await request(app.getHttpServer())
        .post('/task')
        .send({ name: 'task', description: 'desc', admin: true })
        .expect(400);
    });
  });

  describe('PUT /task/:taskName', () => {
    it('updates a task in place', async () => {
      const response = await request(app.getHttpServer())
        .put('/task/task1')
        .send({ description: 'Updated description' })
        .expect(200);

      expect(response.body.data).toMatchObject({
        id: 1,
        name: 'task1',
        description: 'Updated description',
      });

      const firstPage = await request(app.getHttpServer())
        .get('/task?page=1&limit=1')
        .expect(200);
      expect(firstPage.body.data[0].id).toBe(1);
    });

    it('can rename and complete a task', async () => {
      const response = await request(app.getHttpServer())
        .put('/task/task2')
        .send({ name: 'renamed task2', status: 'COMPLETED' })
        .expect(200);

      expect(response.body.data).toMatchObject({
        id: 2,
        name: 'renamed task2',
        status: 'COMPLETED',
      });

      await request(app.getHttpServer()).get('/task/2').expect(200);
    });

    it('rejects renaming to an existing name', async () => {
      await request(app.getHttpServer())
        .put('/task/task1')
        .send({ name: 'task2' })
        .expect(409);
    });

    it('returns 404 for an unknown task name', async () => {
      await request(app.getHttpServer())
        .put('/task/missing')
        .send({ description: 'nope' })
        .expect(404);
    });

    it('rejects an invalid status', async () => {
      await request(app.getHttpServer())
        .put('/task/task1')
        .send({ status: 'DONE' })
        .expect(400);
    });
  });

  describe('DELETE /task/:taskId', () => {
    it('deletes a task', async () => {
      const response = await request(app.getHttpServer())
        .delete('/task/40')
        .expect(200);

      expect(response.body.data).toMatchObject({ id: 40, name: 'task40' });

      await request(app.getHttpServer()).get('/task/40').expect(404);

      const list = await request(app.getHttpServer())
        .get('/task/all')
        .expect(200);
      expect(list.body.data).toHaveLength(39);
    });

    it('returns 404 for an unknown id', async () => {
      await request(app.getHttpServer()).delete('/task/999').expect(404);
    });
  });
});
