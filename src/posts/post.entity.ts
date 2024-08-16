import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, OneToMany, JoinColumn } from 'typeorm';
import { Users } from '../user/user.entity';
import { Restaurants } from '../restaurants/restaurants.entity';
import { Comments } from '../comments/comment.entity';

@Entity('posts')
export class Posts{
    @PrimaryGeneratedColumn()
    postid:number

    @ManyToOne(() => Users, user => user.posts)
    @JoinColumn({name:"userId"})
    user: Users;

    @ManyToOne(() => Restaurants, restaurant => restaurant.posts)
    @JoinColumn({name:"restaurantId"})
    restaurant: Restaurants; 

    @Column({type:'text'})
    photoURL:string   

    @Column({type:'text'})
    caption:string   

    @Column({type:'text'})
    date:string
}