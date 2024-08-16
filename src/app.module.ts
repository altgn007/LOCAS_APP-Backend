import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { UserModule } from './user/users.module';
import { PostModule } from './posts/posts.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Users } from './user/user.entity';
import { Posts } from './posts/post.entity';
import { Comments } from './comments/comment.entity';
import { CommentsModule } from './comments/comments.module';
import { RestaurantModule } from './restaurants/restaurants.module';
import { Restaurants } from './restaurants/restaurants.entity';
import { JwtModule } from '@nestjs/jwt'
import { AuthMiddleware } from './middleware/auth.middleware';

@Module({
  imports: [JwtModule,TypeOrmModule.forRoot({
    type:'postgres',
    host:'db',
    port:5432,
    username:"mali",
    password:"***",
    database:"locas-app-db",
    entities:[Users, Restaurants, Posts, Comments],
    synchronize:true,
    logging: true
    
  }),
  UserModule,
  PostModule,
  RestaurantModule,
  CommentsModule
],
  
  
  
})
export class AppModule implements NestModule{
  configure(consumer: MiddlewareConsumer){
    consumer.apply(AuthMiddleware).forRoutes('Locas')
  }
}
