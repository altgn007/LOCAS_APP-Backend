import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CommentsModule } from './comments/comments.module.js';
import { Comments } from './comments/comment.entity.js';
import { EnvironmentVariables, validateEnv } from './config/env.validation.js';
import { AuthMiddleware } from './middleware/auth.middleware.js';
import { Posts } from './posts/post.entity.js';
import { PostModule } from './posts/posts.module.js';
import { Restaurants } from './restaurants/restaurants.entity.js';
import { RestaurantModule } from './restaurants/restaurants.module.js';
import { Users } from './user/user.entity.js';
import { UserModule } from './user/users.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, validate: validateEnv }),
    JwtModule.registerAsync({
      global: true,
      inject: [ConfigService],
      useFactory: (config: ConfigService<EnvironmentVariables, true>) => ({
        secret: config.get('JWT_SECRET', { infer: true }),
        signOptions: {
          expiresIn: config.get('JWT_EXPIRES_IN', { infer: true }),
        },
      }),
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
        entities: [Users, Restaurants, Posts, Comments],
        synchronize: config.get('NODE_ENV', { infer: true }) !== 'production',
      }),
    }),
    UserModule,
    PostModule,
    RestaurantModule,
    CommentsModule,
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(AuthMiddleware).forRoutes('Locas');
  }
}
