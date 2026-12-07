import {
  Entity,
  Column,
  CreateDateColumn,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Posts } from '../posts/post.entity.js';
import { Users } from '../user/user.entity.js';
import { ApiProperty } from '@nestjs/swagger';

@Entity('comments')
export class Comments {
  @PrimaryGeneratedColumn()
  commentid: number;

  @Column({ type: 'text' })
  @ApiProperty({
    example: 'Great post!',
    description: 'The text of the comment',
  })
  commentText: string;

  @CreateDateColumn()
  @ApiProperty({
    description: 'The date the comment was created',
    readOnly: true,
  })
  commentDate: Date;

  @ManyToOne(() => Users, (user) => user.userid)
  @ApiProperty({ description: 'The user who made the comment' })
  user: Users;

  @ManyToOne(() => Posts, (post) => post.postid)
  @ApiProperty({ description: 'The post on which the comment was made' })
  post: Posts;
}
