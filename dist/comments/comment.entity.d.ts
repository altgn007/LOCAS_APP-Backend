import { Posts } from '../posts/post.entity';
import { Users } from '../user/user.entity';
export declare class Comments {
    commentid: number;
    commentText: string;
    commentDate: Date;
    user: Users;
    post: Posts;
}
