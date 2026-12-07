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

/** The OpenAPI document of every route (served at /docs and /docs-json). */
export function createSwaggerDocument(app: INestApplication) {
  const config = new DocumentBuilder()
    .setTitle('#LOCAS API')
    .setDescription(
      'Discover cafes, see how crowded they are and where your friends are.\n\n' +
        'Sign in with `POST /auth/login` (or register), then click **Authorize** ' +
        'and paste the `accessToken`. Every route needs it unless marked otherwise.',
    )
    .setVersion('1.0')
    .addBearerAuth()
    .addGlobalResponse(
      {
        status: 400,
        description: 'Validation failed (`message` lists the problems)',
      },
      { status: 401, description: 'Missing, invalid or expired token' },
      { status: 429, description: 'Too many requests, try again later' },
    )
    .build();
  return SwaggerModule.createDocument(app, config);
}

export function setupSwagger(app: INestApplication): void {
  SwaggerModule.setup('docs', app, createSwaggerDocument(app));
}
