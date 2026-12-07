import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToMany,
  OneToMany,
  JoinTable,
} from 'typeorm';
import { Posts } from '../posts/post.entity.js';
import { Comments } from '../comments/comment.entity.js';
import { ApiProperty } from '@nestjs/swagger';

@Entity('user')
export class Users {
  @PrimaryGeneratedColumn()
  userid: number;

  @Column({ type: 'text' })
  @ApiProperty()
  username: string;

  @Column({ type: 'text', unique: true })
  @ApiProperty()
  email: string;

  @Column({ type: 'text' })
  @ApiProperty()
  password: string;

  /*@Column({type:'text'})
    @ApiProperty()
    phoneNumber:string*/

  @OneToMany(() => Posts, (post) => post.user)
  posts: Posts[];

  @OneToMany(() => Comments, (comment) => comment.user)
  comments: Comments[];

  @ManyToMany(() => Users, (user) => user.friends)
  @JoinTable({
    name: 'user_friends',
    joinColumn: { name: 'friend_left' },
    inverseJoinColumn: { name: 'friend_right' },
  })
  friends: Users[] | number[];
}
