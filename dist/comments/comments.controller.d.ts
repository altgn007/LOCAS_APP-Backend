import { CommentsService } from './comments.service';
import { Comments } from './comment.entity';
import { CreateCommentDto } from '../dto/create-comment.dto';
import { UpdateCommentDto } from '../dto/update-comment.dto';
export declare class CommentsController {
    private readonly commentsService;
    constructor(commentsService: CommentsService);
    createComment(createCommentDto: CreateCommentDto): Promise<Comments>;
    findAll(): Promise<Comments[]>;
    findOne(id: number): Promise<Comments>;
    updateComment(id: number, updateCommentDto: UpdateCommentDto): Promise<Comments>;
    deleteComment(id: number): Promise<void>;
}
