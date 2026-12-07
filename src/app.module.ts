import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module.js';
import { CheckInsModule } from './checkins/checkins.module.js';
import { CommentsModule } from './comments/comments.module.js';
import {
  type EnvironmentVariables,
  NodeEnv,
  validateEnv,
} from './config/env.validation.js';
import { HealthController } from './health/health.controller.js';
import { FriendsModule } from './friends/friends.module.js';
import { NotificationsModule } from './notifications/notifications.module.js';
import { PostsModule } from './posts/posts.module.js';
import { SeedService } from './seed/seed.service.js';
import { UploadsModule } from './uploads/uploads.module.js';
import { UsersModule } from './users/users.module.js';
import { VenuesModule } from './venues/venues.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, validate: validateEnv }),
    // Default limit for every route: 120 requests per minute per client.
    // Off in automated tests, which send many requests from one address.
    ThrottlerModule.forRoot({
      throttlers: [{ name: 'default', ttl: 60_000, limit: 120 }],
      skipIf: () => process.env.NODE_ENV === NodeEnv.Test,
    }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService<EnvironmentVariables, true>) => ({
        type: 'postgres',
        host: config.get('DB_HOST', { infer: true }),
        port: config.get('DB_PORT', { infer: true }),
        username: config.get('DB_USER', { infer: true }),
        password: config.get('DB_PASSWORD', { infer: true }),
        database: config.get('DB_NAME', { infer: true }),
        autoLoadEntities: true,
        // Convenient while the schema is evolving; production would use migrations.
        synchronize:
          config.get('NODE_ENV', { infer: true }) !== NodeEnv.Production,
      }),
    }),
    AuthModule,
    UsersModule,
    VenuesModule,
    PostsModule,
    CommentsModule,
    FriendsModule,
    CheckInsModule,
    NotificationsModule,
    UploadsModule,
  ],
  controllers: [HealthController],
  // Runs before the JWT guard (registered in AuthModule), so floods are cut early.
  providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }, SeedService],
})
export class AppModule {}
