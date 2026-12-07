import { NotFoundException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Comments } from './comment.entity.js';
import { CreateCommentDto } from '../dto/create-comment.dto.js';
import { UpdateCommentDto } from '../dto/update-comment.dto.js';
import { Users } from '../user/user.entity.js';
import { Posts } from '../posts/post.entity.js';

@Injectable()
export class CommentsService {
  constructor(
    @InjectRepository(Comments)
    private readonly commentsRepository: Repository<Comments>,
    @InjectRepository(Users)
    private readonly usersRepository: Repository<Users>,
    @InjectRepository(Posts)
    private readonly postsRepository: Repository<Posts>,
  ) {}
  async createComment(createCommentDto: CreateCommentDto): Promise<Comments> {
    const { commentText, userid, postid } = createCommentDto;
    const comment = this.commentsRepository.create({
      commentText,
      commentDate: new Date(),
      user: { userid },
      post: { postid },
    });
    return await this.commentsRepository.save(comment);
  }

  async findAll(): Promise<Comments[]> {
    return await this.commentsRepository.find({
      relations: { user: true, post: true },
    });
  }

  async findOne(id: number): Promise<Comments> {
    const comment = await this.commentsRepository.findOne({
      where: { commentid: id },
      relations: { user: true, post: true },
    });
    if (!comment) throw new NotFoundException('Comment not found');
    return comment;
  }

  async updateComment(
    id: number,
    updateCommentDto: UpdateCommentDto,
  ): Promise<Comments> {
    await this.commentsRepository.update(id, updateCommentDto);
    return this.findOne(id);
  }

  async deleteComment(id: number): Promise<void> {
    await this.commentsRepository.delete(id);
  }
}
