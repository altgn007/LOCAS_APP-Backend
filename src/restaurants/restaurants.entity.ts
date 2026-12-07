import { Entity, Column, PrimaryGeneratedColumn, OneToMany } from 'typeorm';
import { Posts } from '../posts/post.entity.js';
import { ApiProperty } from '@nestjs/swagger';

@Entity('restaurants')
export class Restaurants {
  @PrimaryGeneratedColumn()
  restaurantid: number;

  @Column({ type: 'text' })
  @ApiProperty({
    example: 'Restaurant Name',
    description: 'The name of the restaurant',
  })
  name: string;

  @Column({ type: 'text' })
  @ApiProperty({
    example: '123 Main St',
    description: 'The address of the restaurant',
  })
  address: string;

  @Column({ type: 'text' })
  @ApiProperty({
    example: '555-555-5555',
    description: 'The phone number of the restaurant',
  })
  phoneNumber: string;

  @Column({ type: 'int' })
  @ApiProperty({ example: 50, description: 'The capacity of the restaurant' })
  capacity: number;

  @OneToMany(() => Posts, (post) => post.restaurant)
  posts: Posts[];
}
