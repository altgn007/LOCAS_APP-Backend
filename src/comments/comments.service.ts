import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NotificationType } from '../notifications/notification.entity.js';
import { NotificationsService } from '../notifications/notifications.service.js';
import { PostsService } from '../posts/posts.service.js';
import { Comment } from './comment.entity.js';
import type { CreateCommentDto, UpdateCommentDto } from './dto/comment.dto.js';

@Injectable()
export class CommentsService {
  constructor(
    @InjectRepository(Comment) private readonly comments: Repository<Comment>,
    private readonly posts: PostsService,
    private readonly notifications: NotificationsService,
  ) {}

  async listForPost(postId: number): Promise<Comment[]> {
    await this.posts.findById(postId); // 404 for an unknown post
    return this.comments.find({
      where: { postId },
      relations: { author: true },
      order: { id: 'ASC' },
    });
  }

  async create(
    postId: number,
    authorId: number,
    dto: CreateCommentDto,
  ): Promise<Comment> {
    const post = await this.posts.findById(postId);
    const saved = await this.comments.save(
      this.comments.create({ postId, authorId, text: dto.text }),
    );
    await this.notifications.notify([post.authorId], {
      type: NotificationType.Comment,
      actorId: authorId,
      postId,
      venueId: post.venueId,
    });
    return this.findById(saved.id);
  }

  async update(
    id: number,
    userId: number,
    dto: UpdateCommentDto,
  ): Promise<Comment> {
    const comment = await this.findById(id);
    if (comment.authorId !== userId) {
      throw new ForbiddenException('You can only edit your own comments.');
    }
    comment.text = dto.text;
    return this.comments.save(comment);
  }

  /** The comment's author or the post's author may delete it. */
  async remove(id: number, userId: number): Promise<void> {
    const comment = await this.comments.findOne({
      where: { id },
      relations: { post: true },
    });
    if (!comment) throw new NotFoundException('Comment not found.');
    if (comment.authorId !== userId && comment.post.authorId !== userId) {
      throw new ForbiddenException('You cannot delete this comment.');
    }
    await this.comments.remove(comment);
  }

  private async findById(id: number): Promise<Comment> {
    const comment = await this.comments.findOne({
      where: { id },
      relations: { author: true },
    });
    if (!comment) throw new NotFoundException('Comment not found.');
    return comment;
  }
}
