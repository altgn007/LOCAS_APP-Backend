import { Posts } from '../posts/post.entity';
import { Comments } from '../comments/comment.entity';
export declare class Users {
    userid: number;
    username: string;
    email: string;
    password: string;
    phoneNumber: string;
    posts: Posts[];
    comments: Comments[];
    friends: Users[] | number[];
}
