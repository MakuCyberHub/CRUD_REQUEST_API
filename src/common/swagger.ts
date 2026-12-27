import { INestApplication, ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, OpenAPIObject, SwaggerModule } from '@nestjs/swagger';

/**
 * Shared app configuration so main.ts and e2e tests use the same setup.
 */
export function configureApp(app: INestApplication): void {
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
}

/**
 * Builds the OpenAPI document and mounts Swagger UI at /docs.
 * The raw JSON document is available at /docs-json and YAML at /docs-yaml.
 */
export function setupSwagger(app: INestApplication): OpenAPIObject {
  const config = new DocumentBuilder()
    .setTitle('Task CRUD & Interactions API')
    .setDescription(
      'API for managing tasks and proxying Text-to-Speech / Speech-to-Text interactions. ' +
        'For the interaction endpoints, click **Authorize** and provide your API key; ' +
        'it is sent as the `x-api-key` header.',
    )
    .setVersion('1.0')
    .addTag('task', 'Create, read, update and delete tasks')
    .addTag(
      'interactions',
      'Text-to-Speech, Speech-to-Text and interaction history',
    )
    .addApiKey(
      {
        type: 'apiKey',
        name: 'x-api-key',
        in: 'header',
        description: 'API key forwarded to the models server',
      },
      'x-api-key',
    )
    .build();

  const document = SwaggerModule.createDocument(app, config);

  SwaggerModule.setup('docs', app, document, {
    swaggerOptions: { persistAuthorization: true },
  });

  return document;
}
