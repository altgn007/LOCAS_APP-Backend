import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Posts } from './post.entity';
import { PostsService } from './posts.service';
import { PostsController } from './posts.controller';
import { Users } from '../user/user.entity';
import { Restaurants } from '../restaurants/restaurants.entity';


@Module({
    imports: [TypeOrmModule.forFeature([Posts, Users, Restaurants])],
    providers: [PostsService],
    controllers: [PostsController],
})
export class PostModule {}
