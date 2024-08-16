import { Repository } from 'typeorm';
import { Comments } from './comment.entity';
import { CreateCommentDto } from '../dto/create-comment.dto';
import { UpdateCommentDto } from '../dto/update-comment.dto';
import { Users } from '../user/user.entity';
import { Posts } from '../posts/post.entity';
export declare class CommentsService {
    private readonly commentsRepository;
    private readonly usersRepository;
    private readonly postsRepository;
    constructor(commentsRepository: Repository<Comments>, usersRepository: Repository<Users>, postsRepository: Repository<Posts>);
    createComment(createCommentDto: CreateCommentDto): Promise<Comments>;
    findAll(): Promise<Comments[]>;
    findOne(id: number): Promise<Comments>;
    updateComment(id: number, updateCommentDto: UpdateCommentDto): Promise<Comments>;
    deleteComment(id: number): Promise<void>;
}
