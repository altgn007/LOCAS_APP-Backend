import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Posts } from './post.entity.js';
import { PostsService } from './posts.service.js';
import { PostsController } from './posts.controller.js';
import { Users } from '../user/user.entity.js';
import { Restaurants } from '../restaurants/restaurants.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([Posts, Users, Restaurants])],
  providers: [PostsService],
  controllers: [PostsController],
})
export class PostModule {}
