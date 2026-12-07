import { ConfigService } from '@nestjs/config';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { DataSource } from 'typeorm';
import { AppModule } from '../src/app.module.js';
import { configureApp } from '../src/app.setup.js';
import type { EnvironmentVariables } from '../src/config/env.validation.js';
import { MailService } from '../src/mail/mail.service.js';

export interface SentMail {
  to: string;
  subject: string;
  text: string;
}

export interface TestApp {
  app: NestExpressApplication;
  http: ReturnType<typeof request>;
  /** Every mail the API tried to send, newest last. */
  mails: SentMail[];
  close: () => Promise<void>;
}

/**
 * Boots the whole API (real Postgres, same global pipes and filters as
 * main.ts) with an empty database: venues are re-seeded, everything else
 * starts from scratch.
 */
export async function createTestApp(): Promise<TestApp> {
  const mails: SentMail[] = [];
  const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
    .overrideProvider(MailService)
    .useValue({
      send: (to: string, subject: string, text: string) => {
        mails.push({ to, subject, text });
        return Promise.resolve();
      },
    })
    .compile();

  const app = moduleRef.createNestApplication<NestExpressApplication>({
    logger: false,
  });
  configureApp(app);
  const config = app.get(ConfigService<EnvironmentVariables, true>);
  app.useStaticAssets(config.get('UPLOAD_DIR', { infer: true }), {
    prefix: '/uploads/',
    index: false,
    dotfiles: 'deny',
  });
  await app.init();

  // Users cascade to friendships, check-ins, posts, comments, notifications.
  await app
    .get(DataSource)
    .query('TRUNCATE users, password_resets RESTART IDENTITY CASCADE');

  return {
    app,
    http: request(app.getHttpServer()),
    mails,
    close: () => app.close(),
  };
}

let counter = 0;

/** Registers a fresh user and returns its token and id. */
export async function registerUser(t: TestApp, name?: string) {
  counter += 1;
  const username = name ?? `user${counter}_${Date.now() % 100000}`;
  const res = await t.http
    .post('/auth/register')
    .send({
      email: `${username}@example.com`,
      username,
      password: 'Secret-123',
    })
    .expect(201);
  const body = res.body as { accessToken: string; user: { id: number } };
  return {
    id: body.user.id,
    username,
    email: `${username}@example.com`,
    token: body.accessToken,
    auth: { Authorization: `Bearer ${body.accessToken}` },
  };
}
