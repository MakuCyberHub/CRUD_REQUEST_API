import './common/env';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { configureApp, setupSwagger } from './common/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  configureApp(app);

  // Swagger UI is available at /docs, JSON at /docs-json
  setupSwagger(app);

  await app.listen(process.env.PORT ?? 5000);
}
bootstrap();
