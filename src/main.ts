import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module.js';
import { configureApp, setupSwagger } from './app.setup.js';
import type { EnvironmentVariables } from './config/env.validation.js';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  configureApp(app);
  setupSwagger(app);
  const config = app.get(ConfigService<EnvironmentVariables, true>);
  // Uploaded photos are public by URL (random, unguessable names).
  app.useStaticAssets(config.get('UPLOAD_DIR', { infer: true }), {
    prefix: '/uploads/',
    index: false,
    dotfiles: 'deny',
  });
  await app.listen(config.get('PORT', { infer: true }));
}

await bootstrap();
