import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module.js';
import { EnvironmentVariables } from './config/env.validation.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const config = app.get(ConfigService<EnvironmentVariables, true>);

  const document = SwaggerModule.createDocument(
    app,
    new DocumentBuilder()
      .setTitle('LOCAS')
      .setDescription('Where Are Your Friends')
      .addBearerAuth()
      .setVersion('1.0')
      .build(),
  );
  SwaggerModule.setup('/', app, document);

  await app.listen(config.get('PORT', { infer: true }));
}

await bootstrap();
