import { Repository } from 'typeorm';
import { Posts } from './post.entity';
import { Users } from '../user/user.entity';
import { Restaurants } from '../restaurants/restaurants.entity';
import { CreatePostDto } from '../dto/create-post.dto';
export declare class PostsService {
    private readonly postsRepository;
    private readonly usersRepository;
    private readonly restaurantsRepository;
    constructor(postsRepository: Repository<Posts>, usersRepository: Repository<Users>, restaurantsRepository: Repository<Restaurants>);
    createPost(createPostDto: CreatePostDto): Promise<Posts>;
    findAll(): Promise<Posts[]>;
    findOne(id: number): Promise<Posts>;
    updatePost(id: number, updateData: Partial<Posts>): Promise<Posts>;
    deletePost(id: number): Promise<void>;
}
