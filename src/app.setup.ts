import { INestApplication, ValidationPipe } from '@nestjs/common';
import { HttpAdapterHost } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';
import { QueryFailedFilter } from './common/filters/query-failed.filter.js';

/**
 * Global HTTP setup shared by main.ts and the e2e tests, so the tests
 * exercise exactly the validation and security settings production uses.
 */
export function configureApp(app: INestApplication): INestApplication {
  app.use(helmet());
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // strip properties the DTO does not declare
      forbidNonWhitelisted: true, // ...and reject the request if any were sent
      transform: true, // run @Transform/@Type and give handlers real DTO instances
    }),
  );
  app.useGlobalFilters(
    new QueryFailedFilter(app.get(HttpAdapterHost).httpAdapter),
  );
  app.enableShutdownHooks();
  return app;
}

export function setupSwagger(app: INestApplication): void {
  const config = new DocumentBuilder()
    .setTitle('#LOCAS API')
    .setDescription(
      'Discover cafes, see how crowded they are and where your friends are.',
    )
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  SwaggerModule.setup('docs', app, SwaggerModule.createDocument(app, config));
}
