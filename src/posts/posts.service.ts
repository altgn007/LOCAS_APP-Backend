import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, LessThan, Repository } from 'typeorm';
import { VenuesService } from '../venues/venues.service.js';
import type {
  CreatePostDto,
  ListPostsQuery,
  UpdatePostDto,
} from './dto/post.dto.js';
import { Post } from './post.entity.js';

const WITH_RELATIONS = { author: true, venue: true } as const;

@Injectable()
export class PostsService {
  constructor(
    @InjectRepository(Post) private readonly posts: Repository<Post>,
    private readonly venues: VenuesService,
  ) {}

  async create(authorId: number, dto: CreatePostDto): Promise<Post> {
    await this.venues.findById(dto.venueId); // 404 for an unknown venue
    const saved = await this.posts.save(
      this.posts.create({
        authorId,
        venueId: dto.venueId,
        caption: dto.caption,
        photoUrl: dto.photoUrl ?? null,
      }),
    );
    return this.findById(saved.id);
  }

  list(query: ListPostsQuery): Promise<Post[]> {
    const where: FindOptionsWhere<Post> = {};
    if (query.venueId) where.venueId = query.venueId;
    if (query.authorId) where.authorId = query.authorId;
    if (query.beforeId) where.id = LessThan(query.beforeId);
    return this.posts.find({
      where,
      relations: WITH_RELATIONS,
      order: { id: 'DESC' },
      take: query.limit,
    });
  }

  async findById(id: number): Promise<Post> {
    const post = await this.posts.findOne({
      where: { id },
      relations: WITH_RELATIONS,
    });
    if (!post) throw new NotFoundException('Post not found.');
    return post;
  }

  async update(id: number, userId: number, dto: UpdatePostDto): Promise<Post> {
    const post = await this.findOwned(id, userId);
    post.caption = dto.caption;
    await this.posts.save(post);
    return post;
  }

  async remove(id: number, userId: number): Promise<void> {
    await this.posts.remove(await this.findOwned(id, userId));
  }

  private async findOwned(id: number, userId: number): Promise<Post> {
    const post = await this.findById(id);
    if (post.authorId !== userId) {
      throw new ForbiddenException('You can only change your own posts.');
    }
    return post;
  }
}
