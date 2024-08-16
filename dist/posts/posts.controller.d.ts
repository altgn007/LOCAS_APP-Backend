import { PostsService } from './posts.service';
import { Posts } from './post.entity';
import { CreatePostDto } from '../dto/create-post.dto';
export declare class PostsController {
    private readonly postsService;
    constructor(postsService: PostsService);
    createPost(createPostDto: CreatePostDto): Promise<Posts>;
    findAll(): Promise<Posts[]>;
    findOne(id: number): Promise<Posts>;
    updatePost(id: number, updateData: Partial<Posts>): Promise<Posts>;
    deletePost(id: number): Promise<void>;
}
