import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Comments } from './comment.entity.js';
import { CommentsService } from './comments.service.js';
import { CommentsController } from './comments.controller.js';
import { Users } from '../user/user.entity.js';
import { Posts } from '../posts/post.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([Comments, Users, Posts])],
  providers: [CommentsService],
  controllers: [CommentsController],
})
export class CommentsModule {}
