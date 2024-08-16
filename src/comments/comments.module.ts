import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Comments } from './comment.entity';
import { CommentsService } from './comments.service';
import { CommentsController } from './comments.controller';
import { Users } from '../user/user.entity';
import { Posts } from '../posts/post.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Comments, Users, Posts])],
  providers: [CommentsService],
  controllers: [CommentsController],
})
export class CommentsModule {}
