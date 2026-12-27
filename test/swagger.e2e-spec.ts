import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request = require('supertest');
import { AppModule } from './../src/app.module';
import { configureApp, setupSwagger } from './../src/common/swagger';

describe('Swagger documentation (e2e)', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    configureApp(app);
    setupSwagger(app);
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('serves Swagger UI at /docs', async () => {
    const response = await request(app.getHttpServer())
      .get('/docs')
      .expect(200);

    expect(response.headers['content-type']).toMatch(/text\/html/);
  });

  it('serves the OpenAPI document with all endpoints', async () => {
    const response = await request(app.getHttpServer())
      .get('/docs-json')
      .expect(200);

    const doc = response.body;

    expect(doc.openapi).toMatch(/^3\./);
    expect(doc.info.title).toBe('Task CRUD & Interactions API');

    expect(Object.keys(doc.paths)).toEqual(
      expect.arrayContaining([
        '/task',
        '/task/all',
        '/task/{taskId}',
        '/task/{taskName}',
        '/api/v1/interactions/tts',
        '/api/v1/interactions/stt',
        '/api/v1/interactions',
        '/api/v1/interactions/{interactionId}',
      ]),
    );
  });

  it('documents task request bodies, query params and response codes', async () => {
    const response = await request(app.getHttpServer())
      .get('/docs-json')
      .expect(200);

    const doc = response.body;

    // GET /task
    expect(doc.paths['/task'].get.parameters).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ name: 'page', in: 'query' }),
        expect.objectContaining({ name: 'limit', in: 'query' }),
      ]),
    );
    expect(doc.paths['/task'].get.responses['200']).toBeDefined();
    expect(doc.paths['/task'].get.responses['400']).toBeDefined();

    // POST /task
    expect(
      doc.paths['/task'].post.requestBody.content['application/json'].schema,
    ).toEqual({ $ref: '#/components/schemas/CreateTaskRequest' });
    expect(doc.paths['/task'].post.responses['201']).toBeDefined();
    expect(doc.paths['/task'].post.responses['400']).toBeDefined();
    expect(doc.paths['/task'].post.responses['409']).toBeDefined();

    // PUT /task/{taskName}
    expect(
      doc.paths['/task/{taskName}'].put.requestBody.content['application/json']
        .schema,
    ).toEqual({ $ref: '#/components/schemas/UpdateTaskRequest' });
    expect(doc.paths['/task/{taskName}'].put.responses['404']).toBeDefined();
    expect(doc.paths['/task/{taskName}'].put.responses['409']).toBeDefined();

    // GET /task/all and DELETE /task/{taskId}
    expect(doc.paths['/task/all'].get.responses['200']).toBeDefined();
    expect(doc.paths['/task/{taskId}'].get.responses['404']).toBeDefined();
    expect(doc.paths['/task/{taskId}'].delete.responses['200']).toBeDefined();
  });

  it('documents interaction endpoints, multipart upload and API key security', async () => {
    const response = await request(app.getHttpServer())
      .get('/docs-json')
      .expect(200);

    const doc = response.body;

    // x-api-key security scheme used by @ApiSecurity('x-api-key')
    expect(doc.components.securitySchemes['x-api-key']).toMatchObject({
      type: 'apiKey',
      in: 'header',
      name: 'x-api-key',
    });

    // POST /api/v1/interactions/tts
    expect(
      doc.paths['/api/v1/interactions/tts'].post.requestBody.content[
        'application/json'
      ].schema,
    ).toEqual({ $ref: '#/components/schemas/TtsRequestDto' });
    const tts = doc.paths['/api/v1/interactions/tts'].post;
    expect(tts.responses['201']).toBeDefined();
    expect(tts.responses['400']).toBeDefined();
    expect(tts.responses['401']).toBeDefined();
    expect(tts.responses['502']).toBeDefined();

    // POST /api/v1/interactions/stt
    const stt = doc.paths['/api/v1/interactions/stt'].post;
    expect(stt.requestBody.content['multipart/form-data']).toBeDefined();
    expect(
      stt.requestBody.content['multipart/form-data'].schema.properties.file,
    ).toMatchObject({ type: 'string', format: 'binary' });
    expect(stt.responses['201']).toBeDefined();
    expect(stt.responses['400']).toBeDefined();
    expect(stt.responses['401']).toBeDefined();
    expect(stt.responses['502']).toBeDefined();

    // GET /api/v1/interactions
    const list = doc.paths['/api/v1/interactions'].get;
    expect(list.parameters).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ name: 'page', in: 'query' }),
        expect.objectContaining({ name: 'limit', in: 'query' }),
        expect.objectContaining({ name: 'sortBy', in: 'query' }),
        expect.objectContaining({ name: 'sortOrder', in: 'query' }),
      ]),
    );
    expect(list.responses['200']).toBeDefined();
    expect(list.responses['400']).toBeDefined();
    expect(list.responses['401']).toBeDefined();
    expect(list.responses['502']).toBeDefined();

    // GET /api/v1/interactions/{interactionId}
    const detail = doc.paths['/api/v1/interactions/{interactionId}'].get;
    expect(detail.parameters).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ name: 'interactionId', in: 'path' }),
      ]),
    );
    expect(detail.responses['200']).toBeDefined();
    expect(detail.responses['401']).toBeDefined();
    expect(detail.responses['403']).toBeDefined();
    expect(detail.responses['404']).toBeDefined();
    expect(detail.responses['502']).toBeDefined();
    expect(detail.responses['500']).toBeDefined();

    // Security is required on every interaction operation
    for (const operation of [
      doc.paths['/api/v1/interactions/tts'].post,
      doc.paths['/api/v1/interactions/stt'].post,
      doc.paths['/api/v1/interactions'].get,
      doc.paths['/api/v1/interactions/{interactionId}'].get,
    ]) {
      expect(operation.security).toEqual([{ 'x-api-key': [] }]);
    }
  });

  it('includes the task and interaction tags', async () => {
    const response = await request(app.getHttpServer())
      .get('/docs-json')
      .expect(200);

    expect(response.body.tags.map((tag: { name: string }) => tag.name)).toEqual(
      expect.arrayContaining(['task', 'interactions']),
    );
  });
});
